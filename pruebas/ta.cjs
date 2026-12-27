// Flujo del examen, prioridades, guardado y borrado
(async()=>{const t=await require('./t.cjs').start();const S=ms=>new Promise(r=>setTimeout(r,ms));let mal=0;const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);c||mal++};
const B=JSON.parse(require('fs').readFileSync(__dirname+'/../web/preguntas.json'));const I=new Map(B.map(i=>[i.id,i]));const it=id=>I.get(id.slice(0,-2));
const p=await t.pag();await S(200);const tx=s=>p.$eval(s,e=>e.innerText);const db=()=>p.evaluate(()=>Object.fromEntries(Object.entries(JSON.parse(sessionStorage.getItem('MOCKDB')||'{}'))));
const ult=async()=>{const o=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('mercantil-examen-')).map(k=>JSON.parse(localStorage[k])).filter(x=>x.estado==='curso').sort((a,b)=>b.mod-a.mod)[0]);return o};
const fija=async n=>{await p.$eval('#n',(e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}))},n)};
await fija(0);ok(await p.$eval('#empezar',b=>b.getAttribute('aria-disabled')==='true'),'0 preguntas: no deja empezar');await p.click('#empezar');ok(!!await p.$('#empezar'),'0: sigue en la configuración');
await fija(99999);ok(/1984 preguntas/.test(await tx('#empezar')),'más del máximo se limita a 1984');
await p.click('[data-tipo="c"]');ok(/de 992 disponibles/.test(await tx('#n-de')),'tarjetas: 992');
await p.click('[data-tipo="t"]');await p.click('[data-tema="7"]');await p.click('[data-tema="8"]');
const esp=B.filter(i=>i.t.some(x=>x===7||x===8)).length;ok((await tx('#n-de')).includes(`de ${esp} `),`test de los temas 7 y 8: ${esp}`);
await fija(12);await p.click('#empezar');await p.waitForSelector('#carta');let x=await ult();
ok(x.p.length===12&&x.p.every(id=>id.endsWith('.t')&&it(id).t.some(n=>n===7||n===8))&&new Set(x.p).size===12,'examen de 12 test, solo de los temas 7 y 8, sin repetir');
// contesta: aciertos en pares, fallos en impares
const responde=async bien=>{await p.click(bien?'[data-op="0"]':'[data-op="2"]');await p.waitForSelector('[data-sigue]')};
for(let i=0;i<12;i++){await responde(i%2===0);if(i===0)ok(/Correcta/.test(await tx('.verd')),'marca correcta');if(i===1)ok(/Incorrecta/.test(await tx('.verd')),'marca incorrecta');await p.keyboard.press('Enter')}
await p.waitForSelector('.mosaico');ok(/50 %/.test(await tx('.kpis')),'resultado 50 %: '+(await tx('.kpis')).replace(/\n/g,' '));ok((await p.$$('.mosaico i.f')).length===6,'mosaico con 6 falladas');
await p.click('[data-det="f"]');ok((await p.$$('.preg')).length===6,'filtro Falladas: 6');await p.evaluate(()=>{window.__fila=document.querySelector('.preg')});await S(400);ok(await p.evaluate(()=>window.__fila.isConnected),'al confirmar el guardado no se repinta la lista');await p.click('.preg button');ok(!!await p.$('.par .op.mal')&&!!await p.$('.par .op.bien'),'al abrir se ve lo marcado y lo correcto');
await S(400);let d=await db();let ks=Object.keys(d);ok(ks.length===1&&/^data\/users\/u_123\/mercantil\/examenes\/e\w+$/.test(ks[0]),'un documento por examen en la ruta privada: '+ks[0]);
const doc=d[ks[0]];ok(doc.estado==='hecho'&&doc.r==='afafafafafaf'&&doc.fin>0,'documento guardado: '+doc.r);ok(await p.evaluate(()=>!Object.keys(localStorage).some(k=>k.startsWith('mercantil-examen-'))),'sin copias pendientes tras guardar');
ok(await p.evaluate(()=>window.__maxsim===1),'nunca dos escrituras a la vez en un documento; escrituras: '+await p.evaluate(()=>window.__esc));
// prioridad: más falladas
await p.click('[data-ir="examen"]');await p.select('#prio','fallo');await fija(8);await p.click('#empezar');await p.waitForSelector('#carta');x=await ult();const fall=doc.p.filter((_,i)=>i%2);
ok(fall.every(f=>x.p.slice(0,6).includes(f)),'más falladas: las 6 falladas salen primero');await p.click('[data-terminar]');await p.waitForSelector('#empezar');await S(100);ok(!await p.$('#medio:not([hidden])'),'terminar sin responder descarta el examen');
await p.select('#prio','menos');await fija(esp);await p.click('#empezar');await p.waitForSelector('#carta');x=await ult();ok(doc.p.every(f=>x.p.slice(-12).includes(f)),'menos hechas: las ya hechas quedan al final');
await p.click('[data-terminar]');await p.waitForSelector('#empezar');
// tarjetas: girar, marcar, corregir la anterior, dejar a medias y continuar tras recargar
await p.click('[data-tipo="c"]');await p.select('#prio','azar');await fija(4);await p.click('#empezar');await p.waitForSelector('.frente');await p.click('.frente');await p.waitForSelector('[data-marca="1"]');await S(250);await p.click('[data-marca="1"]');await p.waitForSelector('[data-cambia]');
ok(/acertada\. Cambiar/.test(await tx('[data-cambia]')),'ofrece corregir la anterior');await p.click('[data-cambia]');x=await ult();ok(x.r==='f...','corregida a fallada: '+x.r);
await S(1600);d=await db();const cu=Object.values(d).find(z=>z.estado==='curso');ok(cu&&cu.r==='f...','a medias guardado en la cuenta');
await p.abre();await S(300);ok(/1 de 4/.test(await tx('#medio')),'tras recargar avisa: '+(await tx('#medio')).replace(/\n/g,' '));await p.click('[data-seguir]');await p.waitForSelector('.frente');ok(/2 de 4/.test(await tx('.avance')),'continúa en la segunda');
await p.click('[data-terminar]');await p.waitForSelector('.mosaico');ok((await p.$$('.mosaico i.s')).length===3,'terminar antes: 3 sin responder');await p.screenshot({path:'pruebas/capturas/s_res.png',fullPage:true});
await p.click('[data-ir="realizados"]');await p.waitForSelector('.ex');ok((await p.$$('.ex')).length===2,'dos exámenes en la lista');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'pruebas/capturas/s_real.png',fullPage:true});
await p.click('.ex');await p.waitForSelector('[data-conf]');await p.click('[data-conf="1"]');ok(/dejarán de contar/.test(await tx('.mod-h')),'pide confirmar el borrado');await p.click('[data-borra]');await p.waitForSelector('.ex');await S(200);ok((await p.$$('.ex')).length===1&&Object.keys(await db()).length===1,'borrado en la lista y en la cuenta');
await p.goBack();await S(100);ok(!/undefined|NaN/.test(await p.$eval('body',b=>b.innerText)),'volver atrás no rompe');
console.log('errores de consola:',p.errs,'· fallos:',mal);await t.fin()})()
