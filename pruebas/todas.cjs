// Lanza todas las pruebas, cada una en su proceso y cuatro a la vez: más saturan el equipo y dan fallos falsos
const{spawn}=require('child_process'),path=require('path');require('fs').mkdirSync(path.join(__dirname,'capturas'),{recursive:true});
const cola=[['tc','r'],['te'],['ta'],['tb'],['tf'],['tg'],['tc','m1'],['tc','m2'],['td'],['th','a'],['th','b']];let mal=0;
const una=([f,...a])=>new Promise(r=>{let s='';const t0=Date.now(),p=spawn(process.execPath,[path.join(__dirname,f+'.cjs'),...a],{cwd:path.join(__dirname,'..')});p.stdout.on('data',d=>s+=d);p.stderr.on('data',d=>s+=d);
  const lim=setTimeout(()=>{s+='\n✗ sin terminar en 75 s\n';p.kill()},75000);
  p.on('close',c=>{clearTimeout(lim);const m=c!==0||/^✗/m.test(s)||!/fallos: 0|rotas: 0 /.test(s);if(m)mal++;console.log(`== ${[f,...a].join(' ')}: ${(s.match(/^✓/gm)||[]).length} bien en ${Math.round((Date.now()-t0)/1000)} s${m?' · CON FALLOS':''}`);console.log(s.split('\n').filter(l=>l&&!/^✓|^ERROR: el proceso|^no se pudo terminar|^Motivo:/.test(l)).join('\n'));r()})});
const obrero=async()=>{while(cola.length)await una(cola.shift())};
Promise.all([1,2,3,4].map(obrero)).then(()=>{console.log(mal?'HAY FALLOS':'TODO BIEN');process.exit(mal?1:0)});
