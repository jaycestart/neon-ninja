import fs from 'fs';
export function load(p){const b=fs.readFileSync(p);if(p.endsWith('.gltf'))return JSON.parse(b);return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))}
let base;
for(const p of process.argv.slice(2)){const g=load(p);console.log('##',p.split('/').pop());
 console.log('mesh',g.meshes.map(m=>m.name+':'+m.primitives.map(q=>g.accessors[q.indices].count/3+'t/'+(g.materials?.[q.material]?.name))).join(' '));
 const j=(g.skins?.[0]?.joints||[]).map(i=>g.nodes[i].name);if(!base){base=j;console.log('joints',j.join(' '))}else console.log('joints',j.length,'missing vs first:',base.filter(x=>!j.includes(x)).join(),'extra:',j.filter(x=>!base.includes(x)).join());
 const at=n=>{const q=g.nodes.find(x=>x.name==n);return q&&JSON.stringify([q.translation,q.rotation].map(a=>a?.map(v=>+v.toFixed(3))))};
 console.log('rest',['root','pelvis','spine_01','upperarm_l','thigh_l','hand_r','Head'].map(n=>n+at(n)).join(' '));
 if(g.animations)console.log('anims',g.animations.map(a=>a.name+'='+Math.max(...a.samplers.map(s=>g.accessors[s.input].max[0])).toFixed(2)).join(', '))}
