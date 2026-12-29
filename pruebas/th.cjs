// Vincular dispositivos: dos navegadores y el servidor de verdad, detrás de un intermediario que hace de Tailscale
(async()=>{const T=require('./t.cjs'),t=await T.start(),http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');const S=ms=>new Promise(r=>setTimeout(r,ms));let mal=0;const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);c||mal++};
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sinc-'));let puerto,hijo,cuenta='yo@prueba',corte=false;
const arranca=()=>new Promise(r=>{hijo=spawn(process.execPath,['--disable-warning=ExperimentalWarning',path.join(__dirname,'../servidor/servidor.cjs')],{env:{...process.env,PORT:'0',LISTEN_HOST:'127.0.0.1',DATA_DIR:dir,WEB_URL:t.url}});hijo.stderr.on('data',d=>console.log('servidor: '+d));hijo.stdout.on('data',d=>{const m=/en (\d+)/.exec(d);if(m){puerto=+m[1];r()}})});
process.env.PORT='';await arranca();
const px=http.createServer((q,r)=>{if(corte)return q.socket.destroy();const h={...q.headers};delete h['tailscale-user-login'];if(cuenta)h['tailscale-user-login']=cuenta;const s=http.request({port:puerto,host:'127.0.0.1',path:q.url,method:q.method,headers:h},x=>{r.writeHead(x.statusCode,x.headers);x.pipe(r)});s.on('error',()=>r.destroy());q.pipe(s)});await new Promise(r=>px.listen(0,r));const host='localhost:'+px.address().port;
const exs=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>/^mercantil-(examen|estudio)-/.test(k)).sort().map(k=>[k,JSON.parse(localStorage[k])])));
const n=async p=>Object.keys(await exs(p)).length,tx=(p,s='#zona')=>p.$eval(s,e=>e.innerText),igual=require('util').isDeepStrictEqual;
const hasta=async(f,ms=6000)=>{for(const f0=Date.now();Date.now()-f0<ms;await S(80))if(await f().catch(()=>false))return true;return false};
const empieza=async(p,k)=>{await p.bringToFront();await p.click('[data-ir="examen"]');await p.click('[data-tipo="t"]');await p.$eval('#n',(e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}))},k);await p.click('#empezar')};
const resp=async(p,k)=>{for(let i=0;i<k;i++){await p.waitForSelector('[data-op="0"]');await p.click('[data-op="0"]');await p.waitForSelector('[data-sigue]');await p.click('[data-sigue]')}};
const hace=async(p,k)=>{await empieza(p,k);await resp(p,k);await p.waitForSelector('.mosaico')};
const vincula=async p=>{await p.bringToFront();await p.evaluate(h=>{location.hash='vincular='+h},host);await p.waitForSelector('#vinc-si');const t0=Date.now();await p.click('#vinc-si');const v=await hasta(()=>p.$('#sinc-ya'),15000);console.log(`  vincular: ${Date.now()-t0} ms${v?'':' · '+await tx(p)}`);return v};
const ya=async p=>{await p.bringToFront();await p.evaluate(()=>{location.hash='realizados'});await p.waitForSelector('#sinc-ya');await p.click('#sinc-ya');await S(350)};
const parte=process.argv[2]||'';let paginas=[];
if(parte!=='b'){
// 1. Lo que ya había en cada dispositivo antes de vincular se une
const a=await t.pag(1200,850,'sin'),b=await t.pag(390,844,'sin',true);await hace(a,3);await hace(a,2);await hace(b,4);const antes=await exs(a);
await a.evaluate(()=>{const d={v:1,inicio:Date.now()-5000,fin:Date.now(),mod:Date.now(),estado:'hecho',modo:'todo',p:['d-mediador','a-CCom-5'],vis:2,i:0,b:0,fase:'r',cola:[],rep:[],r:'aa',h:[Date.now(),Date.now()]};localStorage['mercantil-estudio-sprueba1']=JSON.stringify(d)});await a.reload();await a.waitForSelector('#nav button[aria-current]');
ok(await vincula(a),'el PC se vincula');ok(Object.entries(antes).every(([k,v])=>1)&&igual(antes,Object.fromEntries(Object.entries(await exs(a)).filter(([k])=>k in antes))),'vincular no toca los exámenes que ya había');
await b.evaluate(h=>{location.hash='vincular='+h},host);await b.waitForSelector('#vinc-si');await b.screenshot({path:path.join(__dirname,'capturas/v_movil.png'),fullPage:true});ok(/1 examen/.test(await tx(b)),'dice lo que hay antes de unir');
ok(await vincula(b),'el móvil se vincula');ok(await n(b)===4,'el móvil recibe exámenes y estudio del PC: '+await n(b));await ya(a);ok(await n(a)===4&&igual(await exs(a),await exs(b)),'los dos tienen exactamente lo mismo');
await a.screenshot({path:path.join(__dirname,'capturas/v_pc.png'),fullPage:true});
const kpi=async p=>{await p.bringToFront();return p.$$eval('.kpi b',l=>l.map(x=>x.innerText).join('|'))};await ya(b);ok(await kpi(a)===await kpi(b),'las mismas estadísticas: '+await kpi(a));
// 2. Lo nuevo llega solo
await hace(b,2);ok(await hasta(async()=>{await a.evaluate(()=>window.dispatchEvent(new Event('online')));return await n(a)===5}),'un examen hecho en el móvil llega al PC');
// 3. Un examen a medias seguido en los dos sin conexión conserva las respuestas de ambos
await empieza(a,6);await resp(a,1);await S(1700);await ya(b);const id=Object.entries(await exs(b)).find(([k,v])=>v.estado==='curso')?.[0];ok(!!id,'el examen a medias se ve en el otro dispositivo');
corte=true;const marca=(p,i)=>p.evaluate((id,i)=>{const x=JSON.parse(localStorage[id]);x.r=x.r.slice(0,i)+'a'+x.r.slice(i+1);x.mod=Date.now();localStorage[id]=JSON.stringify(x);const q=JSON.parse(localStorage['mercantil-pendiente']||'{}');q[id.slice(17)]=x.mod;localStorage['mercantil-pendiente']=JSON.stringify(q)},id,i);
for(const[p,i]of[[a,2],[b,4]]){await marca(p,i);await p.reload();await p.waitForSelector('#nav button[aria-current]');await S(300)}
ok(/Sin conexión con tu servidor/.test(await tx(a,'#guardado'))&&await n(a)===6,'sin conexión lo dice y no se pierde nada');await a.bringToFront();
corte=false;await ya(a);await ya(b);await ya(a);const ra=(await exs(a))[id],rb=(await exs(b))[id];ok(ra.r==='a.a.a.'&&igual(ra,rb),'se unen las respuestas de los dos: '+ra.r);
// 4. Borrar en uno borra en el otro, y cargar una copia lo devuelve
const viejo=Object.keys(await exs(a)).find(k=>/examen/.test(k)&&k!==id),doc=(await exs(a))[viejo],vid=viejo.slice(17);await a.bringToFront();await a.click(`[data-ver="${vid}"]`);await a.waitForSelector('[data-conf]');await a.click('[data-conf="1"]');await a.click('[data-borra]');await S(500);await ya(b);ok(!(viejo in await exs(b))&&await n(b)===5,'el borrado llega al otro y solo quita ese');
const f=path.join(dir,'copia.json');fs.writeFileSync(f,JSON.stringify({app:'preguntas-derecho-mercantil',v:1,examenes:{[vid]:doc}}));await ya(b);await(await b.$('#copia-f')).uploadFile(f);await S(1800);await ya(a);ok(viejo in await exs(a)&&viejo in await exs(b)&&(await exs(a))[viejo].r===doc.r,'cargar una copia recupera lo borrado en los dos');
// 5. El servidor se reinicia o pierde la base: los navegadores lo rellenan
hijo.kill();await S(200);fs.rmSync(path.join(dir,'sinc.db'));await arranca();await ya(a);ok(await n(a)===6,'con la base vacía el navegador no pierde nada');const c=await t.pag(1200,850,'sin');ok(await vincula(c)&&await n(c)===6,'y la vuelve a llenar: un tercer dispositivo lo recibe todo');
paginas=[a,b,c];
// 7. Desvincular deja los datos
await c.bringToFront();await c.evaluate(()=>{location.hash='realizados'});await c.waitForSelector('#desvincula');await c.click('#desvincula');ok(await n(c)===6&&/solo en este navegador/.test(await tx(c,'#guardado')),'desvincular conserva el historial');
}
if(parte!=='a'){
// 6. Seguridad
const pri=await t.pag(1200,850,'sin');await hace(pri,1);ok(await vincula(pri),'primera cuenta vinculada');
cuenta='otra@prueba';const o=await t.pag(1200,850,'sin');ok(await vincula(o)&&await n(o)===0,'otra cuenta de Tailscale no ve nada');
cuenta='';const s=await t.pag(1200,850,'sin');await hace(s,1);await s.evaluate(h=>{location.hash='vincular='+h},host);await s.waitForSelector('#vinc-si');await s.click('#vinc-si');ok(await hasta(async()=>/no se ha podido conectar/.test(await tx(s)))&&await n(s)===1&&await s.evaluate(()=>!localStorage['mercantil-vinculo']),'sin cuenta se rechaza y el navegador sigue igual');
cuenta='yo@prueba';const pide=(h,b='{}')=>fetch('http://'+host+'/sinc',{method:'POST',headers:h,body:b});ok((await pide({'content-type':'application/json',origin:'https://mala.example'})).status===403&&(await pide({'content-type':'application/json'})).status===403,'otra web no puede leer el historial');
ok((await pide({'content-type':'application/json',origin:new URL(t.url).origin},'{mal')).status===400,'un mensaje roto se rechaza');
const h2=await t.pag(1200,850,'sin');for(const x of['mala.example','mala.example/x.ts.net','jarvis.ts.net.mala.example','a@b.c.ts.net'])await h2.evaluate(h=>{location.hash='vincular='+encodeURIComponent(h)},x),await S(80),ok(!await h2.$('#vinc-si'),'no ofrece vincular con '+x);
// 8. Sin vincular no se conecta a nada
let red=0;h2.on('request',q=>q.url().includes('/sinc')&&red++);await hace(h2,1);await S(1500);ok(red===0,'quien no vincula no se conecta a ningún servidor');
const pg=await(await fetch('http://'+host+'/')).text();ok(pg.includes('#vincular='),'la página del servidor lleva a vincular');
paginas.push(pri,o,s,h2)}
const errs=paginas.flatMap(p=>p.errs).filter(e=>!/^403 |ERR_|Access to fetch/.test(e));ok(!errs.length,'sin errores de consola '+errs.slice(0,3));
console.log('fallos: '+mal);hijo.kill();px.close();px.closeAllConnections();await t.fin();await S(200);fs.rmSync(dir,{recursive:true,force:true});process.exit(mal?1:0)})().catch(e=>{console.log('✗ '+e.stack);process.exit(1)});
