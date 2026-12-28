// Elegir artículos, definiciones y temas concretos al preparar el examen
(async()=>{const t=await require('./t.cjs').start();const S=ms=>new Promise(r=>setTimeout(r,ms));let mal=0;const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);c||mal++};
const B=JSON.parse(require('fs').readFileSync(__dirname+'/../web/preguntas.json')),I=new Map(B.map(i=>[i.id,i])),g=i=>i.c==='x'?'m':i.c,de=id=>g(I.get(id.slice(0,-2)));
const p=await t.pag(1360,900);await S(200);const tx=s=>p.$eval(s,e=>e.innerText);const cl=k=>p.click(`[data-clase="${k}"]`);
const on=()=>p.$$eval('#clases [aria-pressed=true]',l=>l.map(b=>b.dataset.clase).join());const disp=async()=>+(await tx('#n-de')).replace(/\D/g,'');
const nu=(ks,tm)=>2*B.filter(i=>ks.includes(g(i))&&(!tm||i.t.includes(tm))).length;
const fija=n=>p.$eval('#n',(e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}))},n);
const ult=()=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('mercantil-examen-')).map(k=>JSON.parse(localStorage[k])).filter(x=>x.estado==='curso').sort((a,b)=>b.mod-a.mod)[0]);
ok(await on()==='todas'&&await disp()===1984,'de entrada, todos los tipos');
for(const k of['a','d','m']){await cl(k);ok(await on()===k&&await disp()===nu([k]),`solo ${k}: ${nu([k])}`);
  await fija(99999);await p.click('#empezar');await p.waitForSelector('#carta');const x=await ult();ok(x.p.length===nu([k])&&x.p.every(id=>de(id)===k)&&x.filtros.clases.join()===k,`examen con todas las de ${k}: ninguna de otro tipo`);
  await p.click('[data-terminar]');await p.waitForSelector('#empezar');await cl(k);ok(await on()==='todas','al quitar la única vuelven todos')}
await cl('d');await cl('a');ok(await on()==='a,d'&&await disp()===nu(['a','d']),'artículos y definiciones a la vez');
await p.click('[data-tema="7"]');ok(await disp()===nu(['a','d'],7),'se combina con el tema 7: '+nu(['a','d'],7));
ok(+(await tx('[data-clase="m"] small'))===nu(['m'],7),'cada tipo dice cuántas hay en el tema elegido');ok(+(await tx('[data-tema="9"] small'))===nu(['a','d'],9),'cada tema dice cuántas hay de los tipos elegidos');
await p.click('[data-tipo="t"]');ok(await disp()===nu(['a','d'],7)/2,'y con el formato test');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'pruebas/capturas/f_conf.png',fullPage:true});
await p.abre();await S(300);ok(await on()==='a,d','se recuerda al volver a abrir');
await fija(3);await p.click('#empezar');for(let i=0;i<2;i++){await p.waitForSelector('[data-op="0"]:not([disabled])');await p.click('[data-op="0"]');await p.waitForSelector('[data-sigue]');await p.keyboard.press('Enter');await S(80)}
await p.click('[data-ir="examen"]');await p.waitForSelector('#medio:not([hidden])');ok(/Artículos y definiciones/.test(await tx('#medio')),'el examen a medias dice los tipos');
await p.click('#medio [data-terminar]');await p.waitForSelector('.mosaico');ok(/Tema 7 · Artículos y definiciones · Test/.test(await tx('#zona,main')),'el resultado dice los tipos');
await p.click('[data-ir="realizados"]');await p.waitForSelector('.ex');ok(/Artículos y definiciones/.test(await tx('.ex .det')),'la lista de realizados también');
await p.click('[data-ir="examen"]');await cl('m');ok(await on()==='todas','marcar los tres es todos los tipos');
// Un examen anterior a este cambio no tiene tipos guardados
await p.evaluate(()=>{const k='data/users/u_123/mercantil/examenes/eviejo',d=JSON.parse(sessionStorage.getItem('MOCKDB'));d[k]={v:1,inicio:1.7e12,fin:1.7e12+6e5,estado:'hecho',mod:1,filtros:{max:2,temas:[],prio:'azar',tipo:'todo'},p:['a-CC-1.c','a-CC-2.t'],r:'af',o:'.2'};sessionStorage.setItem('MOCKDB',JSON.stringify(d))});
await p.abre();await S(400);await p.click('[data-ir="realizados"]');await p.waitForSelector('.ex');const v=await p.$$eval('.ex',l=>l.map(e=>e.innerText));ok(v.length===2&&v.some(s=>/Todos los temas · Todos los tipos · Tarjetas y test/.test(s)&&/50 %/.test(s)),'un examen antiguo se conserva y se lee como todos los tipos');
const m=await t.pag(390,844);await S(200);await m.click('[data-clase="a"]');ok(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'móvil sin desbordar');await m.evaluate(()=>document.fonts.ready);await m.screenshot({path:'pruebas/capturas/f_movil.png',fullPage:true});
await m.click('[data-ir="preguntas"]');await m.setViewport({width:1360,height:900});await S(200);await m.screenshot({path:'pruebas/capturas/f_lista.png'});
console.log('errores de consola:',p.errs,m.errs,'· fallos:',mal);await t.fin()})()
