// Lanza todas las pruebas a la vez, cada una en su proceso
const{spawn}=require('child_process'),path=require('path');require('fs').mkdirSync(path.join(__dirname,'capturas'),{recursive:true});
const T=[['ta'],['tb'],['tc','m1'],['tc','m2'],['tc','r'],['td'],['te']];let mal=0;
Promise.all(T.map(([f,...a])=>new Promise(r=>{let s='';const p=spawn(process.execPath,[path.join(__dirname,f+'.cjs'),...a],{cwd:path.join(__dirname,'..')});p.stdout.on('data',d=>s+=d);p.stderr.on('data',d=>s+=d);const lim=setTimeout(()=>{s+='\n✗ sin terminar en 45 s\n';p.kill()},45000);
  p.on('close',c=>{clearTimeout(lim);const m=c!==0||/^✗/m.test(s)||!/fallos: 0|rotas: 0 /.test(s);if(m)mal++;console.log(`== ${[f,...a].join(' ')}: ${(s.match(/^✓/gm)||[]).length} bien${m?' · CON FALLOS':''}`);console.log(s.split('\n').filter(l=>l&&!/^✓|^ERROR: el proceso|^no se pudo terminar|^Motivo:/.test(l)).join('\n'));r()})}))).then(()=>{console.log(mal?'HAY FALLOS':'TODO BIEN');process.exit(mal?1:0)});
