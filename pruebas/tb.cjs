// Lista de preguntas con historial sembrado; compara con un cálculo independiente
(async()=>{const t=await require('./t.cjs').start();const S=ms=>new Promise(r=>setTimeout(r,ms));let mal=0;const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);c||mal++};
const B=JSON.parse(require('fs').readFileSync(__dirname+'/../web/preguntas.json'));const todas=B.flatMap(i=>[i.id+'.c',i.id+'.t']);const I=new Map(B.map(i=>[i.id,i]));
let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;const docs={},st={};for(let k=0;k<9;k++){const p=[];while(p.length<40){const q=todas[Math.floor(rnd()*rnd()*600)];p.includes(q)||p.push(q)}let r='',o='';for(const q of p){const a=rnd()<.6;r+=a?'a':'f';o+=q.endsWith('.t')?(a?'0':'1'):'.';const z=st[q]??={n:0,a:0,f:0};z.n++;z[a?'a':'f']++}docs['data/users/u_123/mercantil/examenes/e'+k]={v:1,inicio:1766e9+k*864e5,fin:1766e9+k*864e5+9e5,estado:'hecho',mod:1766e9+k*864e5,p,r,o,filtros:{max:40,temas:k%2?[]:[1,2],prio:['azar','menos','fallo'][k%3],tipo:'todo'}}}
docs['data/users/u_123/mercantil/examenes/eraro']={v:1,inicio:1.7e12,estado:'<img src=x onerror=alert(1)>',mod:1,p:['no-existe.c','<b>x</b>','a-CC-1.c'],r:'zaf',o:7,filtros:{temas:'x',prio:'<i>',tipo:null,max:'<b>'}};st['a-CC-1.c']??={n:0,a:0,f:0};st['a-CC-1.c'].n++;st['a-CC-1.c'].f++;
const p=await t.pag();await p.evaluate(d=>sessionStorage.setItem('MOCKDB',JSON.stringify(d)),docs);await p.abre('#preguntas');await S(300);const tx=q=>p.$eval(q,e=>e.innerText);
const cu=async()=>+(await tx('#l-n')).replace(/\D/g,'');const Z=q=>st[q]||{n:0,a:0,f:0};
ok(await cu()===1984,'todas: 1984');ok(await p.$eval('#l-lim',e=>!e.getClientRects().length),'sin filtros no sale Quitar filtros');ok((await p.$$('tr[data-fila]')).length===50,'pagina de 50 en 50');await p.click('#l-mas');ok((await p.$$('tr[data-fila]')).length===100,'mostrar 50 más');
const f=async(id,v)=>{await p.select(id,v);};const lim=()=>p.click('#l-lim');
await f('#f-clase','d');ok(await cu()===494,'definiciones 494');await f('#f-tipo','c');ok(await cu()===247,'y solo tarjetas 247');await lim();
await f('#f-tema','12');ok(await cu()===2*B.filter(i=>i.t.includes(12)).length,'tema 12');await lim();
await f('#f-veces','3');ok(await cu()===todas.filter(q=>Z(q).n>=3).length,'hechas 3 o más: '+await cu());await lim();
await f('#f-veces','0');ok(await cu()===todas.filter(q=>!Z(q).n).length,'sin hacer: '+await cu());await lim();
await f('#f-ac','b');ok(await cu()===todas.filter(q=>{const z=Z(q);return z.n&&z.a/z.n>=.5&&z.a/z.n<.8}).length,'acierto 50-79: '+await cu());await lim();
await f('#f-fa','b');ok(await cu()===todas.filter(q=>Z(q).f).length,'fallada alguna vez: '+await cu());await lim();
const filas=()=>p.$$eval('tr[data-fila]',a=>a.map(x=>x.dataset.fila));
for(const[o,k,d]of[['n1','n',-1],['f1','f',-1],['a1','a',-1],['n0','n',1]]){await f('#f-ord',o);const l=(await filas()).map(q=>Z(q)[k]);const e=todas.map(q=>Z(q)[k]).sort((a,b)=>d*(a-b)).slice(0,l.length);ok(JSON.stringify(l)===JSON.stringify(e),'orden '+o+': '+l.slice(0,8))}
await p.click('th [data-ord="f"]');ok(await p.$eval('#f-ord',e=>e.value)==='f1'&&await p.$eval('th[aria-sort]',e=>e.innerText.includes('↓')),'ordenar desde la cabecera');
await p.evaluate(()=>document.fonts.ready);await p.click('tr[data-fila] button');await S(100);await p.screenshot({path:'pruebas/capturas/s_lista.png'});
const fila=(await filas())[0];const td=await p.$$eval('tr[data-fila]:first-child td',a=>a.map(x=>x.innerText));const z=Z(fila);ok(td[4].startsWith(z.n+' ve')&&td[5]===`${Math.round(100*z.a/z.n)} % · ${z.a}`&&td[6].endsWith('· '+z.f),'cifras de la fila: '+td.slice(1).join(' | '));
ok(await p.$eval('.par',e=>{const[a,b]=[...e.children].map(x=>x.getBoundingClientRect());return b.left>=a.right-1&&Math.abs(a.top-b.top)<2}),'respuesta al lado de la pregunta');
await f('#f-ord','tema');await p.type('#f-b','193');const n193=await cu();ok(n193>0&&(await filas()).includes('a-LSC-193.c'),'buscar 193: '+n193);await lim();await p.type('#f-b','cooptacion');ok((await filas()).some(q=>q.startsWith('d-cooptacion')),'buscar sin tilde: '+await cu());ok(await p.evaluate(()=>document.activeElement.id==='f-b'),'el buscador no pierde el foco');
await p.click('tr[data-fila] button');await p.waitForSelector('.par .ref');await p.click('.par .ref');ok(await p.$eval('#ficha',d=>d.open&&/Artículo/.test(d.innerText)),'la referencia abre el artículo: '+(await tx('#ficha-t')));await p.screenshot({path:'pruebas/capturas/s_ficha.png'});await p.click('[data-cierra]');
await p.abre('#realizados');await S(300);ok((await p.$$('.ex')).length===10,'10 exámenes');ok(!await p.$('img')&&!await p.$('.ex i i'),'datos raros tratados como texto');
await p.evaluate(()=>[...document.querySelectorAll('.ex')].at(-1).click());await p.waitForSelector('#pregs');ok(/retirada/.test(await tx('#pregs')),'pregunta retirada: se dice');
console.log('errores de consola:',p.errs,'· fallos:',mal);await t.fin()})()
