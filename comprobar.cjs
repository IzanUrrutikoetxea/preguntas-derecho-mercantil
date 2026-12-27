// Antes de publicar: el banco está completo y no desaparece ningún id, porque los exámenes ya hechos los usan.
const fs=require('fs'),path=require('path');const L=f=>JSON.parse(fs.readFileSync(path.join(__dirname,'web',f),'utf8'));
const P=L('preguntas.json'),A=L('articulos.json'),T=L('temas.json'),err=[];const F=path.join(__dirname,'banco/ids.txt');
const ids=P.map(i=>i.id),S=new Set(ids),K=new Set(A.map(a=>a.k));
if(S.size!==ids.length)err.push('hay ids repetidos');
for(const id of fs.existsSync(F)?fs.readFileSync(F,'utf8').split(/\r?\n/).filter(Boolean):[])if(!S.has(id))err.push('ha desaparecido '+id+': los exámenes que la incluyen dejarían de mostrarla');
for(const i of P){if(!i.t?.length||i.t.some(t=>!T[t-1]))err.push(i.id+': tema');const o=i.c==='a'?i.h:i.o;if(new Set(o).size!==4)err.push(i.id+': no tiene 4 opciones distintas');
  for(const m of JSON.stringify(i).matchAll(/\[(\w+) (LSC|CC|CCom|CE|TRLC)\]/g))if(!K.has(m[2]+'-'+m[1]))err.push(i.id+': cita un artículo que no está, '+m[0])}
for(const k of K)if(!S.has('a-'+k))err.push('artículo sin pregunta: '+k);
if(err.length){console.error('NO SE PUBLICA\n'+err.join('\n'));process.exit(1)}
if(!process.env.CI)fs.writeFileSync(F,ids.sort().join('\n')+'\n');
console.log(`Bien: ${P.length} contenidos, ${P.length*2} preguntas, ${A.length} artículos.`);
