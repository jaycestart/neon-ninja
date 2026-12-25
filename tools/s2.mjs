import fs from 'fs';export default async({ev,shot})=>{await ev(fs.readFileSync('tools/bot.js','utf8'));await ev(`localStorage.clear();NN.hold=true;NN.ui.close();NN.g.start(0);NN.ui.bt&&0;document.querySelector('#ban').style.display='none'`);
const at=async(z,n,extra='')=>{await ev(`BOT(1,60,${z});${extra};NN.g.P.hp=100;NN.draw()`);await shot(n)};
await at(143,'a1',`(()=>{for(let i=0;i<200;i++){NN.step(1/60);if(NN.g.P.st=='dash'){NN.step(1/60);NN.step(1/60);NN.step(1/60);NN.step(1/60);break}if(i%14==0)NN.g.press('z')}})()`);await at(196,'a2');await at(395,'a3');
await ev(`BOT(1,60,480);(()=>{const f=NN.g;for(let i=0;i<90;i++)NN.step(1/60);f.P.en=100;f.press('s');for(let i=0;i<14;i++)NN.step(1/60);NN.draw()})()`);await shot('a4');
await at(690,'a5');await at(800,'a6');await at(1215,'a7');
await ev(`BOT(1,40,1322);(()=>{const g=NN.g;g.keys={};for(let i=0;i<200;i++)NN.step(1/60);let n=0;while(n++<900){NN.step(1/60);g.P.hp=100;if(g.boss.st=='combo'&&g.boss.n==2)break}NN.draw()})()`);await shot('a8')}
