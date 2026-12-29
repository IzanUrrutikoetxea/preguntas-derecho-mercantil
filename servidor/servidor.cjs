/* Sincroniza el historial de una persona entre sus dispositivos. Va detrás de «tailscale serve», que añade la cuenta
   de Tailscale en cada petición: no hay contraseñas y cada cuenta tiene su propio historial. Por eso solo debe
   escuchar en 127.0.0.1. Nunca borra de verdad: un borrado es una marca y el examen se conserva en la base. */
const http=require('http'),path=require('path'),{DatabaseSync}=require('node:sqlite');
const WEB=process.env.WEB_URL||'https://izanurrutikoetxea.github.io/preguntas-derecho-mercantil/', ORIGEN=new URL(WEB).origin;
const db=new DatabaseSync(path.join(process.env.DATA_DIR||'.','sinc.db'));
db.exec(`CREATE TABLE IF NOT EXISTS docs(quien TEXT NOT NULL,id TEXT NOT NULL,mod INTEGER NOT NULL,borrado INTEGER NOT NULL DEFAULT 0,doc TEXT,PRIMARY KEY(quien,id)) WITHOUT ROWID`);
const todos=db.prepare('SELECT id,mod,borrado,doc FROM docs WHERE quien=?');
const pone=db.prepare('INSERT INTO docs(quien,id,mod,borrado,doc) VALUES(?,?,?,?,?) ON CONFLICT(quien,id) DO UPDATE SET mod=excluded.mod,borrado=excluded.borrado,doc=excluded.doc');
const ID=/^[es]\w{1,40}$/, obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}, hora=t=>Number.isSafeInteger(t)&&t>0;

/* Manda el más reciente. Si es el mismo examen seguido en dos dispositivos, no se pierde lo respondido en el otro */
function une(id,a,b){if(!b)return a;const[n,v]=a.mod>=b.mod?[a,b]:[b,a];
  if(id[0]!=='e'||JSON.stringify(n.p)!==JSON.stringify(v.p))return n;
  let r='',o='',algo=false;for(let i=0;i<n.p.length;i++){const falta=(n.r?.[i]??'.')==='.'&&(v.r?.[i]??'.')!=='.';algo||=falta;const x=falta?v:n;r+=x.r?.[i]??'.';o+=x.o?.[i]??'.'}
  const fin=n.estado!=='hecho'&&v.estado==='hecho';
  return algo||fin?{...n,r,o,...(fin?{estado:'hecho',fin:v.fin}:{}),mod:n.mod+1}:n}

function sinc(quien,q){const hay=obj(q.hay),env=obj(q.docs),bor=obj(q.borrados),out={docs:{},borrados:{},quiere:[]};
  db.exec('BEGIN IMMEDIATE');
  try{const m=new Map(todos.all(quien).map(f=>[f.id,{mod:f.mod,borrado:f.borrado,doc:f.doc?JSON.parse(f.doc):null}])),toca=new Set(),tengo={};
    for(const[id,t]of Object.entries(hay))if(ID.test(id)&&hora(t))tengo[id]=t;
    for(const[id,t]of Object.entries(bor))if(ID.test(id)&&hora(t)){const f=m.get(id)||{mod:0,borrado:0,doc:null};if(t>f.borrado){f.borrado=t;m.set(id,f);toca.add(id)}}
    for(const[id,d]of Object.entries(env)){if(!ID.test(id)||!hora(d?.mod)||!Array.isArray(d.p)||!d.p.length||d.p.length>5000)continue;tengo[id]=d.mod;
      const f=m.get(id)||{mod:0,borrado:0,doc:null};if(f.borrado>=d.mod)continue;const vivo=f.doc&&f.borrado<f.mod,x=une(id,d,vivo?f.doc:null);if(!f.doc||!vivo||x.mod>f.mod){f.doc=x;f.mod=x.mod;m.set(id,f);toca.add(id)}}
    for(const id of toca){const f=m.get(id);pone.run(quien,id,f.mod,f.borrado,f.doc?JSON.stringify(f.doc):null)}
    db.exec('COMMIT');
    for(const[id,f]of m)if(f.borrado>=f.mod)out.borrados[id]=f.borrado;else if(f.mod>(tengo[id]||0))out.docs[id]=f.doc;
    for(const[id,t]of Object.entries(tengo)){const f=m.get(id);if((!f||f.mod<t)&&!(f?.borrado>=t))out.quiere.push(id)}
    return out}
  catch(e){try{db.exec('ROLLBACK')}catch{}throw e}}

const E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pagina=host=>`<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vincular dispositivo</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0c0c0d;color:#f4f4f5;font:16px/1.5 system-ui,sans-serif}main{max-width:420px;padding:28px;margin:16px;border-radius:20px;background:#161618}h1{font-size:22px;margin:0 0 10px}p{color:#a6a6ad;margin:0 0 20px}a{display:block;padding:14px;border-radius:12px;background:#f4f4f5;color:#0c0c0d;text-align:center;text-decoration:none;font-weight:600}</style>
<main><h1>Preguntas de Derecho Mercantil</h1><p>Abre esta página en cada dispositivo, con el mismo navegador en el que haces los exámenes, y vincúlalo. Sus historiales se unen y no se pierde ninguno.</p><a href="${E(WEB)}#vincular=${E(host)}">Vincular este navegador</a></main></html>`;

const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],di=(c,b,t='application/json')=>{r.writeHead(c,{'content-type':t+'; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});r.end(b)};
  if(u==='/salud')return di(200,'{"ok":true}');
  if(q.headers.origin===ORIGEN){r.setHeader('access-control-allow-origin',ORIGEN);r.setHeader('vary','origin')}
  if(q.method==='OPTIONS'){if(q.headers.origin===ORIGEN){r.setHeader('access-control-allow-methods','POST');r.setHeader('access-control-allow-headers','content-type');r.setHeader('access-control-allow-private-network','true');r.setHeader('access-control-max-age','600')}r.writeHead(204);return r.end()}
  const quien=q.headers['tailscale-user-login'];if(!quien)return di(403,'{"error":"sin cuenta de Tailscale"}');
  if(u==='/'&&q.method==='GET')return di(200,pagina(q.headers['x-forwarded-host']||q.headers.host||''),'text/html');
  if(u!=='/sinc'||q.method!=='POST')return di(404,'{"error":"no existe"}');
  if(q.headers.origin!==ORIGEN||!/^application\/json/.test(q.headers['content-type']||''))return di(403,'{"error":"origen"}');
  const l=[];let n=0;q.on('data',c=>{n+=c.length;if(n<=16e6)l.push(c)});
  q.on('end',()=>{if(n>16e6)return di(413,'{"error":"demasiado grande"}');let b;try{b=JSON.parse(Buffer.concat(l).toString('utf8'))}catch{return di(400,'{"error":"formato"}')}
    try{di(200,JSON.stringify(sinc(quien,obj(b))))}catch(e){console.error(e);di(500,'{"error":"interno"}')}})});
srv.listen(+(process.env.PORT??8010),process.env.LISTEN_HOST||'127.0.0.1',()=>console.log('escuchando en '+srv.address().port));
for(const s of['SIGTERM','SIGINT'])process.on(s,()=>{srv.close();db.close();process.exit(0)});
