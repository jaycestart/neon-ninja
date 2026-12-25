// 시험용 봇: 화면의 키만 눌러서 코스를 달린다 (브라우저 안에서 실행). skill 0 서툼 ~ 1 잘함
window.BOT=(skill=1,max=420,stopZ=1e9)=>{const g=NN.g,P=g.P,K=g.keys,dt=1/60,log=[];let t=0,think=0,last=P.pos.z,stuck=0,falls=0,zT=0,hold=0,mode=g.mode,safeT=0,deaths=0;const rnd=Math.random;
 const plats=g.c.B.filter(b=>b.kind=='plat'),walls=g.c.B.filter(b=>b.run);
 while(t<max&&P.pos.z<stopZ){t+=dt;if(g.mode=='dead'){deaths++;log.push('죽음 z'+(P.pos.z|0));if(deaths>12)break;g.retry();NN.ui.close();continue}if(g.mode=='win'||g.ended){log.push('보스 처치');break}
  const h0=P.hp,p=P.pos;hold-=dt;K.jump=hold>0;const jump=()=>{g.press('jump');hold=.32};
  think-=dt;if(think<=0){think=skill>.6?.03:.14;const cur=plats.find(b=>p.z>=b.z0-1&&p.z<=b.z1+.5),nx=plats.find(b=>b.z0>p.z);K.up=true;K.left=K.right=K.down=K.duck=false;let tx=cur&&!(nx&&cur.z1-p.z<9&&nx.x1-nx.x0<12)?(cur.x0+cur.x1)/2:nx?(nx.x0+nx.x1)/2:0;if(cur&&P.gr&&g.c.PADS.some(q=>q.j&&q.z>p.z-1&&q.z<cur.z1))tx=g.c.PADS.find(q=>q.j&&q.z>p.z-1).x;if(!P.gr&&!cur&&nx)tx=(nx.x0+nx.x1)/2;const T=g.targets();
   const wl=walls.filter(b=>p.z>b.z0-12&&p.z<b.z1-4).sort((a,b)=>b.z0-a.z0)[0],rail=g.c.R.find(r=>p.z>r[0].z-6&&p.z<r[r.length-1].z-8);
   const las=g.c.L.find(l=>l.z>p.z&&l.z-p.z<Math.max(4,P.vel.z*.3)&&Math.abs(l.y-p.y)<4);
   const ce=g.c.B.find(b=>b.kind=='ceil'&&p.z>b.z0-7&&p.z<b.z1+.5);if(ce)K.duck=true;if(P.gr&&las){if(las.hi)K.duck=true;else if(!ce)jump()}
   if(rail)tx=0;else if(wl&&!P.gr)tx=wl.x0>0?wl.x0:wl.x1;
   if(!g.free3){if(p.x<tx-.7)K.left=true;else if(p.x>tx+.7)K.right=true}
   if(P.gr&&cur&&nx&&cur.z1-p.z<Math.max(1.2,P.vel.z*.09))jump();
   if(!P.gr&&!P.wall&&!P.rail&&P.vel.y<-3&&P.jumps<1&&!wl){const n=nx||cur;if(n&&!(cur&&p.y>cur.y0+70&&p.y<cur.y1+9&&p.z<cur.z1-2))jump()}
   if(P.wall){const o=walls.find(b=>b.x0>0!=P.wall.b.x0>0&&p.z>b.z0+2&&p.z<b.z1-8);if(o&&o.z0>P.wall.b.z0)jump()}
   const near=T.map(f=>[f.pos.distanceTo(p),f]).sort((a,b)=>a[0]-b[0])[0];if(near){const f=near[1],hit=T.some(f=>(f.st=='wind'&&f.tm<.2&&f.pos.distanceTo(p)<4)||(f.boss&&((f.st=='combo'&&f.n<4&&[.54,1.26,2,2.78][f.n]-f.t0<.18&&near[0]<6)||(f.st=='slash'&&f.t0>.5&&f.n<2))))||g.bolts.some(b=>!b.back&&b.p.distanceTo(p)<7);
    if(hit&&rnd()<skill*.5){if(g.bolts.length&&rnd()<.6)K.duck=true;else g.press('c')}else if(near[0]<15&&g.T>zT){zT=g.T+(skill>.6?.2:.42);g.press('z')}
    for(const w of g.waves)if(w.hi){if(Math.abs(Math.hypot(p.x-w.p.x,p.z-w.p.z)-w.r)<3.5&&rnd()<skill)K.duck=true}else if(P.gr&&Math.abs(Math.hypot(p.x-w.p.x,p.z-w.p.z)-w.r)<3&&rnd()<skill)jump();
    for(const m of g.marks)if(Math.hypot(p.x-m.x,p.z-m.z)<m.r&&rnd()<skill*.4){K.up=true;if(m.t<.35)g.press('c')}if(near[0]<20&&rnd()<.05)g.press(rnd()<.5?'s':'a');if(g.free3&&near[0]<9){K.up=near[0]>4}}
  }
  NN.step(dt);if(P.hp<h0-.01)log.push((g.st=0,'피해'+Math.round(h0-P.hp)+' z'+(p.z|0)+' y'+(p.y|0)+' t'+t.toFixed(0)));
  if(Math.abs(p.z-last)>2){last=p.z;stuck=0}else stuck+=dt;if(stuck>25&&!g.boss){log.push('막힘 z'+(p.z|0)+' y'+(p.y|0)+' x'+(p.x|0)+' gr'+P.gr+' fight'+g.fight+' 남은 '+g.foes.filter(f=>f.g==g.fight&&f.st!='dead').map(f=>f.t+f.st+(f.pos?.z|0)));break}}
 return JSON.stringify({mode:g.mode,sec:+g.time.toFixed(0),z:P.pos.z|0,len:g.c.len|0,deaths,kills:g.kills,combo:g.maxCombo,lv:NN.SV.lv,gold:NN.SV.gold,boss:g.boss&&[g.boss.hp|0,g.boss.st],log:log.slice(0,60).join(' | ')})};
