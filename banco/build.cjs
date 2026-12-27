const fs=require('fs'),path=require('path');const R=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r/g,'');
const err=[],av=[];const E=m=>err.push(m);
const SEC={'1':['Introducción al Derecho de Empresa',{1:'Concepto de Derecho',2:'Derecho público y Derecho privado',3:'Las fuentes del Derecho',4:'Eficacia de las normas jurídicas'}],
'2':['El empresario y su estatuto jurídico',{1:'El Derecho mercantil',2:'Concepto de empresario',3:'Capacidad jurídica y de obrar',4:'Medidas de apoyo',5:'Individual frente a social',6:'Responsabilidad del empresario',7:'Prohibiciones e incompatibilidades',8:'Colaboradores del empresario','b.0':'Estatuto jurídico','b.1':'La contabilidad'}],
'3':['El Registro Mercantil',{1:'Por qué existe',2:'Funciones',3:'Sujetos inscribibles',4:'Actos inscribibles',5:'Organización',6:'Principios registrales'}],
'4':['La sociedad anónima: constitución',{1:'Origen y normativa',2:'Notas caracterizadoras',3:'Requisitos comunes de constitución',4:'Sociedad en formación e irregular',5:'Fundación simultánea',6:'Fundación sucesiva',7:'Causas de nulidad',8:'Anatomía de unos estatutos'}],
'5':['Capital social y aportaciones',{1:'Capital frente a patrimonio',2:'Principios del capital',3:'Régimen de las aportaciones',4:'Aportaciones dinerarias',5:'Aportaciones no dinerarias',6:'Adquisiciones onerosas',7:'Dividendos pasivos'}],
'6':['Las acciones',{1:'Concepto y funciones',2:'La acción como parte del capital',3:'La acción como conjunto de derechos',4:'La acción como valor mobiliario',5:'Transmisión de las acciones',6:'Autocartera'}],
'7':['La junta general',{1:'Los órganos de la SA',2:'Concepto y competencias',3:'Clases de junta',4:'La convocatoria',5:'Requisitos de la reunión',6:'Asistencia y representación',7:'Quórum y mayorías',8:'El acta',9:'Impugnación de acuerdos'}],
'8':['El órgano de administración',{1:'Concepto y funciones',2:'Organización y representación',3:'Deberes de los administradores',4:'Quién puede ser administrador',5:'Nombramiento, cese y retribución',6:'El consejo de administración',7:'Responsabilidad'}],
'9':['Estatutos, aumento y reducción',{1:'Modificación de estatutos',2:'Supuestos especiales y separación',3:'Aumento de capital',4:'Suscripción preferente',5:'Reducción de capital'}],
'10':['Disolución, liquidación y extinción',{1:'Las fases',2:'Causas de disolución',3:'Deber de los administradores',4:'La liquidación',5:'Operaciones de liquidación',6:'Extinción y reactivación'}],
'11':['La sociedad limitada',{1:'Origen y carácter',2:'Capital y participaciones',3:'Fundación y sociedad unipersonal',4:'Sociedad en formación e irregular',5:'Aportaciones y prestaciones accesorias',6:'Derechos del socio',7:'Transmisión de participaciones',8:'Órganos sociales',9:'SA y SL comparadas'}],
'12':['El concurso de acreedores',{1:'Regulación y finalidad',2:'Presupuestos',3:'Declaración de concurso',4:'Administración concursal',5:'Efectos de la declaración',6:'Masa activa',7:'Masa pasiva y créditos',8:'El convenio',9:'Calificación'}]};
const QU={
ordsa:['Quórum ordinario',['SA, 1.ª convocatoria: {≥ 25 %} del capital suscrito con voto [193 LSC]','SA, 2.ª convocatoria: {cualquiera} [193 LSC]','Mayoría: simple, más votos a favor que en contra [201 LSC]']],
refsa:['Quórum reforzado',['SA, 1.ª convocatoria: {≥ 50 %} del capital suscrito con voto [194 LSC]','SA, 2.ª convocatoria: {≥ 25 %} [194 LSC]','Mayoría: absoluta si concurre más del 50 %; {2/3} del capital presente si en 2.ª concurre entre el 25 % y el 50 % [201 LSC]']],
cons:['Quórum del consejo',['Para constituirse en la SA: {mayoría de los vocales}, presentes o representados [247 LSC]','Para constituirse en la SL: el que digan los estatutos, como mínimo la mayoría de los vocales [247 LSC]','Acuerdos: {mayoría absoluta} de los consejeros concurrentes [248 LSC]']],
const:['Quórum de la junta constituyente',['Para constituirse: suscriptores con {≥ 1/2} del capital suscrito [48 LSC]','Acuerdos: {1/4} de los suscriptores concurrentes que reúnan {1/4} del capital suscrito [49 LSC]','Modificar el programa: unanimidad de los concurrentes [49 LSC]']],
uni:['Quórum de la junta universal',['Presente o representado el {100 %} del capital [178 LSC]','Aceptación unánime de celebrarla [178 LSC]','Después, cada acuerdo va con su mayoría normal [201 LSC]']],
sl:['Mayorías de la SL, sin quórum',['Ordinaria: más votos válidos a favor que en contra, que sean {≥ 1/3} de los votos del capital [198 LSC]','Aumento, reducción y modificación de estatutos: {más de la mitad} de los votos del capital [199 LSC]','Competir, limitar la preferencia, transformación, fusión, escisión, cesión global y excluir socios: {≥ 2/3} [199 LSC]']],
mix:['Quórum según el asunto',['Acuerdos ordinarios: {≥ 25 %} en 1.ª convocatoria y {cualquiera} en 2.ª [193 LSC]; mayoría simple [201 LSC]','Acuerdos especiales: {≥ 50 %} en 1.ª y {≥ 25 %} en 2.ª [194 LSC]; mayoría absoluta o 2/3 [201 LSC]','SL: sin quórum, solo mayorías [198 LSC] [199 LSC]']]};
const SLO='SL: sin quórum; más votos válidos a favor que en contra, que sean {≥ 1/3} de los votos del capital [198 LSC]';
QU.ord=[QU.ordsa[0],[...QU.ordsa[1].slice(0,2),'Mayoría en la SA: simple, más votos a favor que en contra [201 LSC]',SLO]];
const refl=x=>[QU.refsa[0],[...QU.refsa[1].slice(0,2),QU.refsa[1][2].replace('Mayoría:','Mayoría en la SA:'),x]];
QU.ref=refl('SL: sin quórum; {más de la mitad} de los votos del capital [199 LSC]');QU.ref23=refl('SL: sin quórum; {≥ 2/3} de los votos del capital [199 LSC]');
const SOLOSA=new Set(['5.6','6.5','6.6','7.7']);
const quo=(c,s,txt,x)=>{if(!c)return;let q=QU[c];if(q){if((c=='ord'||c=='ref')&&(SOLOSA.has(s)||(/\bSA\b/.test(txt)&&!/\bSL\b/.test(txt))))q=QU[c+'sa'];return [q[0],x?[...q[1],x]:q[1]]}
  if(c=='libre')return['Quórum',[x]];if(/^[a-z0-9]{2,6}$/.test(c))E('quórum desconocido '+c);return['Quórum',[c]]};
const J=JSON.parse(fs.readFileSync(path.join(__dirname,'arts.json'),'utf8'));const K=new Map(J.ARTS.map(a=>[a.law+'-'+a.num,a]));
const res={};let law;for(let i=1;i<=5;i++){for(const l of fs.readFileSync(path.join(__dirname,`art${i}.txt`),'utf8').replace(/\r/g,'').split('\n')){if(!l.trim())continue;if(l[0]=='#'){law=l.slice(2).split('|')[0].trim();continue}
  const [n,t,...r]=l.split('|');res[law+'-'+n.split(/[ –-]/)[0].replace(' ','')]=[t,r.join('|')]}}
const ref=(s,w)=>{for(const m of (s||'').matchAll(/\[(\w+) (\w+)\]/g))if(!K.has(m[2]+'-'+m[1]))E(`ref inexistente ${m[0]} en ${w}`)};
const limpio=s=>s.replace(/\s*\[\w+ \w+\]/g,'').replace(/[{}]/g,'').replace(/\s+([.,;:])/g,'$1').trim();
const cap=s=>s[0].toUpperCase()+s.slice(1);
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48);
const sec=x=>{const m=x.match(/^(\d+)(b?)\.(\d+)$/);if(!m){E('sección '+x);return}const k=m[2]?'b.'+m[3]:m[3];if(!SEC[m[1]]||!SEC[m[1]][1][k])E('sección sin título '+x);return +m[1]};
const items=[];const ids=new Set();const add=o=>{if(ids.has(o.id))E('id repetido '+o.id);ids.add(o.id);for(const k in o)if(o[k]===undefined||o[k]==='')delete o[k];items.push(o)};
const cuatro=(o,w)=>{if(o.length!=4||new Set(o.map(x=>x.toLowerCase())).size!=4)E('opciones '+w+': '+o.join(' / '))};

// artículos
const qa={};for(const l of R('qart.txt').split('\n')){if(!l.trim())continue;const[k,c,x]=l.split('|');if(!K.has(k))E('qart sin artículo '+k);if(c!='-')qa[k]=quo(c,'','',x)}
for(const k in J.QUO)if(!qa[k])E('falta quórum de '+k);
const ojo={};for(const l of R('ojo.txt').split('\n')){if(!l.trim())continue;const i=l.indexOf('|');const k=l.slice(0,i);if(!K.has(k))E('ojo sin artículo '+k);ojo[k]=l.slice(i+1);ref(ojo[k],k)}
const AB={ECPN:'estado de cambios en el patrimonio neto',EFE:'estado de flujos de efectivo',JG:'junta general',RM:'Registro Mercantil',PN:'patrimonio neto',LAJ:'letrado de la Administración de Justicia',TS:'Tribunal Supremo',RDL:'Real Decreto-ley',SS:'Seguridad Social',UE:'Unión Europea',SGR:'sociedades de garantía recíproca'};
const ab=s=>s&&s.replace(/(^|[.:] \{?|\d\. \{?)?\b(ECPN|EFE|JG|RM|PN|LAJ|TS|RDL|SS|UE|SGR)\b/g,(m,p,k)=>(p??'')+(p!==undefined&&(p===''||/[.]/.test(p))?cap(AB[k]):AB[k])).replace(/\b(del|al|el|en el) T(\d+)\b/g,'$1 tema $2').replace(/\bT(\d+)\b/g,'tema $1').replace(/(\d)%/g,'$1 %');
const arts=[];const en={},dis={};{let law;for(const l of R('art.txt').split('\n')){if(!l.trim())continue;if(l[0]=='#'){law=l.slice(2).trim();continue}const[n,e,d]=l.split('|');en[law+'-'+n]=e;dis[law+'-'+n]=d.split(',').map(x=>x.includes('-')?x.trim():law+'-'+x.trim())}}
for(const [k,a] of K){const r=res[k];if(!r)E('sin resumen '+k);if(!en[k])E('sin enunciado '+k);
  const t=[...new Set(a.temas.split(',').map(x=>+x.replace('t2b','t2').slice(1)))].sort((x,y)=>x-y);
  for(const x of t)if(!SEC[x])E('tema '+k);
  arts.push({k,l:a.law,n:a.num,t:a.title,s:t,r:ab(r?.[1]),x:ab(a.expl),b:a.text,c:a.src=='r'?1:undefined,e:ab(en[k]),m:a.alias?.length?a.num+' a '+a.alias.at(-1):undefined,q:qa[k],w:ojo[k]});
  const ds=dis[k]||[];cuatro([k,...ds],k);for(const d of ds)if(!K.has(d))E('distractor '+d);
  add({id:'a-'+k,c:'a',t,h:[k,...ds]})}

// definiciones
const defs=[];for(const f of ['def1.txt','def2.txt','def3.txt'])for(const l of R(f).split('\n'))if(l.trim())defs.push(l.split('|'));
const ts=new Set();for(const[s,t,d,rf,ds,...m]of defs){const T=sec(s);if(ts.has(t))E('término repetido '+t);ts.add(t);
  const rr=rf.split(',').filter(Boolean).map(x=>`[${x.trim()}]`).join(' ');ref(rr,t);
  const o=[t,...ds.split(';')].map(x=>cap(x.trim()));cuatro(o,t);
  let q,n;for(const x of m){if(x.startsWith('q:'))q=quo(x.slice(2),s,t+' '+d);else if(x.startsWith('n:'))n=x.slice(2);else E('campo '+t)}ref(JSON.stringify(q||''),t);ref(n,t);
  const base=slug(t).split('-').filter(w=>w.length>5);const dd=slug(limpio(d)+' ');const D=limpio(d).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  for(const w of base)if(D.includes(w))av.push(`definición de «${t}» contiene «${w}»`);
  add({id:'d-'+slug(t),c:'d',t:[T],s,p:t,b:d+(rr?' '+rr:''),q,n,o})}

// temas: tarjetas por apartados + test emparejado
const tem=[];let cur;for(const f of ['tem1.txt','tem2.txt','tem3.txt'])for(const l of R(f).split('\n')){if(!l.trim())continue;
  if(l[0]=='@'){const i=l.indexOf('|');cur={s:l.slice(1,i),p:l.slice(i+1),i:[]};tem.push(cur)}else if(l.startsWith('- '))cur.i.push(l.slice(2));else if(l.startsWith('q: '))cur.q=l.slice(3);else if(l.startsWith('n: '))cur.n=l.slice(3);else E('línea tem '+l)}
const par=[];for(const l of R('pares.txt').split('\n')){if(!l.trim())continue;const m=l.match(/^(\d+) ([FP]) (.*)$/);if(m){cur={n:+m[1],k:m[2],o:[]};if(m[2]=='F'){const[a,b]=[m[3].indexOf(' '),0];cur.f=m[3]}else cur.p=m[3];par.push(cur)}
  else if(l[0]=='+')cur.o.unshift(l.slice(2));else if(l[0]=='-')cur.o.push(l.slice(2));else if(l[0]=='=')cur.j=l.slice(2);else if(l.startsWith('q: '))cur.q=l.slice(3);else E('línea pares '+l)}
if(par.length!=tem.length)E(`pares ${par.length} ≠ temas ${tem.length}`);
const cnt={};const listado=[];tem.forEach((x,ix)=>{const T=sec(x.s),p=par[ix];if(!p||p.n!=ix+1)return E('par '+(ix+1));
  x.i.forEach(i=>ref(i,x.p));const n=cnt['m'+x.s]=(cnt['m'+x.s]||0)+1;let o,pt,p2,j;
  if(p.k=='F'){const[a,f,tr,pp,jj]=p.f.split('|');const alt=+a;const tt=tr.split(',').map(Number);
    if(tt.length!=3||tt.includes(alt)&&!jj)E('par F '+p.n);for(const i of [alt,...tt])if(!x.i[i-1])E('índice par '+p.n+' '+i);
    o=[f,...tt.map(i=>limpio(x.i[i-1]))];pt=pp||x.p;p2=pp?undefined:'¿Cuál de estas afirmaciones es falsa?';j=jj||('Lo correcto: '+(x.i[alt-1]||''))}
  else{o=p.o;pt=p.p;j=p.j}
  cuatro(o,'par '+p.n);ref(j,'par '+p.n);if(!j)E('par sin justificación '+p.n);
  const q=quo(x.q,x.s,x.p);const qt=p.k=='P'?quo(p.q,x.s,pt+' '+p.j):undefined;ref(JSON.stringify([q,qt,x.n]),x.p);
  listado.push(`${p.n} [T${x.s}] ${pt}${p2?' — '+p2:''}\n   + ${o.join('\n   - ')}\n   = ${j}`);
  add({id:`m-${x.s}-${n}`,c:'m',t:[T],s:x.s,p:x.p,i:x.i,q,n:x.n,tp:pt==x.p?undefined:pt,p2,o,j,tq:p.k=='P'?(qt||0):undefined})});

// temas: test + tarjeta emparejada
const alt=new Map(R('alt.txt').split('\n').filter(l=>l.trim()).map(l=>{const a=l.split('|');if(a.length!=3)E('alt '+l);return[a[0],a]}));
const tst=[];for(const f of ['test1.txt','test2.txt','test3.txt'])for(const l of R(f).split('\n')){if(!l.trim())continue;const m=l.match(/^(\d+b?\.\d+)\|(.*)$/);
  if(m){cur={s:m[1],p:m[2],o:[]};tst.push(cur)}else if(l[0]=='+')cur.o.unshift(l.slice(2));else if(l[0]=='-')cur.o.push(l.slice(2));else if(l[0]=='=')cur.j=l.slice(2);else if(l.startsWith('q: '))cur.q=l.slice(3);else E('línea test '+l)}
const pr=new Set();let larga=0;for(const x of tst){const T=sec(x.s);if(pr.has(x.p))E('pregunta repetida '+x.p);pr.add(x.p);cuatro(x.o,x.p);if(!x.j)E('sin justificación '+x.p);ref(x.j,x.p);
  if(x.o.slice(1).every(z=>z.length<x.o[0].length))larga++;const n=cnt['x'+x.s]=(cnt['x'+x.s]||0)+1;const a=alt.get(x.p);alt.delete(x.p);
  if(!a&&/\bNO\b|de estos|de estas/.test(x.p))av.push('test sin tarjeta alternativa: '+x.p);
  const q=quo(x.q,x.s,x.p+' '+x.j);ref(JSON.stringify(q||''),x.p);
  add({id:`x-${x.s}-${n}`,c:'x',t:[T],s:x.s,p:x.p,f:a?.[1],b:a?.[2],o:x.o,j:x.j,q})}
for(const k of alt.keys())E('alt sin test '+k);

// cobertura
for(const T in SEC)for(const k in SEC[T][1]){const s=T+(k.startsWith('b')?k:'.'+k);const c=items.filter(i=>i.s==s);if(!c.length)av.push('sección sin preguntas T'+s)}
const usadas=new Set();for(const m of JSON.stringify(items.filter(i=>i.c!='a')).matchAll(/\[(\w+) (LSC|CC|CCom|TRLC|CE)\]/g))usadas.add(m[2]+'-'+m[1]);
console.log('artículos citados además en definiciones y temas:',usadas.size,'de',K.size);
const por=c=>items.filter(i=>i.c==c).length;console.log({art:por('a'),def:por('d'),apartados:por('m'),test:por('x'),contenidos:items.length,preguntas:items.length*2,'correcta más larga (test)':larga+'/'+tst.length});
let dl=0;for(const i of items.filter(i=>i.c=='d'))if(i.o.slice(1).every(z=>z.length<i.o[0].length))dl++;let ml=0;for(const i of items.filter(i=>i.c=='m'))if(i.o.slice(1).every(z=>z.length<i.o[0].length))ml++;console.log('más larga def',dl,'pares',ml);
const pt={};items.forEach(i=>i.t.forEach(t=>pt[t]=(pt[t]||0)+2));console.log('preguntas por tema',pt);
console.log('AVISOS',av.length);av.forEach(a=>console.log(' ·',a));console.log('ERRORES',err.length);err.forEach(a=>console.log(' ✗',a));
fs.writeFileSync(path.join(__dirname,'listado-pares.txt'),listado.join('\n'));
if(!err.length){const out=path.join(__dirname,'../web');fs.mkdirSync(out,{recursive:true});const w=(f,a)=>fs.writeFileSync(path.join(out,f),'[\n'+a.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
  w('preguntas.json',items);w('articulos.json',arts);fs.writeFileSync(path.join(out,'temas.json'),JSON.stringify(Object.keys(SEC).map(t=>({n:+t,t:SEC[t][0],s:SEC[t][1]}))));for(const f of fs.readdirSync(out))console.log(f,fs.statSync(path.join(out,f)).size)}
