// 시험용 봇: 화면의 키만 눌러서 코스를 달린다 (브라우저 안에서 실행). skill 0 서툼 ~ 1 잘함
window.BOT=(skill=1,max=420,stopZ=1e9)=>{window.__bt=0;const g=NN.g,P=g.P,K=g.keys,dt=1/60,log=[];let t=0,think=0,last=P.pos.z,stuck=0,falls=0,zT=0,hold=0,mode=g.mode,safeT=0,deaths=0;const rnd=Math.random;
 const plats=g.c.B.filter(b=>b.kind=='plat'),walls=g.c.B.filter(b=>b.run);
 while(t<max&&P.pos.z<stopZ){t+=dt;if(g.mode=='dead'){deaths++;log.push('죽음 z'+(P.pos.z|0));if(deaths>12)break;g.retry();NN.ui.close();continue}if(g.mode=='win'||g.ended){log.push('보스 처치');break}
  const h0=P.hp,p=P.pos;hold-=dt;K.jump=hold>0;const lands=()=>{let y=p.y,v=P.vel.y,z=p.z;for(let i=0;i<50;i++){v-=34*.04;y+=v*.04;z+=P.vel.z*.04;const b=plats.find(b=>z>b.z0+.8&&z<b.z1-.8&&y<b.y1+.1&&y>b.y1-1.6&&!b.off);if(b)return true}return false};const jump=()=>{g.press('jump');hold=.32};
  think-=dt;if(think<=0){think=skill>.6?.03:.14;const cur=plats.filter(b=>p.z>=b.z0-(b.z0?.0:1)&&p.z<=b.z1+.5&&!b.off).pop(),nx=plats.find(b=>b.z0>p.z&&b!==cur);K.up=true;K.left=K.right=K.down=K.duck=false;let tx=cur&&!(nx&&cur.z1-p.z<9&&nx.x1-nx.x0<12)?(cur.x0+cur.x1)/2:nx?(nx.x0+nx.x1)/2:0;if(cur&&P.gr&&g.c.PADS.some(q=>q.j&&q.z>p.z-1&&q.z<cur.z1))tx=g.c.PADS.find(q=>q.j&&q.z>p.z-1).x;if(!P.gr&&!cur&&nx)tx=(nx.x0+nx.x1)/2;const T=g.targets();
   const wl=walls.filter(b=>p.z>b.z0-12&&p.z<b.z1-4).sort((a,b)=>b.z0-a.z0)[0],rail=g.c.R.find(r=>p.z>r[0].z-6&&p.z<r[r.length-1].z-8);
   const las=g.c.L.find(l=>l.z>p.z&&l.z-p.z<Math.max(4,P.vel.z*.3)&&Math.abs(l.y-p.y)<4);
   const ce=g.c.B.find(b=>b.kind=='ceil'&&p.z>b.z0-7&&p.z<b.z1+.5);if(ce)K.duck=true;if(P.gr&&las){if(las.hi)K.duck=true;else if(!ce)jump()}
   if(rail)tx=0;else if(wl&&!P.gr)tx=wl.x0>0?wl.x0:wl.x1;
   
   const Hz=g.haz.H,ah=(k,a,b)=>Hz.filter(h=>h.k==k&&!(h.dead>0)&&(h.k=='car'?h.cz:h.z)-p.z>a&&(h.k=='car'?h.cz:h.z)-p.z<b);
   if(!g.free3&&cur){const bl=[...ah('car',-2,46).map(h=>[h.x,2.1,h.cz-p.z]),...ah('rock',-1,30).map(h=>[h.x,2.1,h.z-p.z]),...(g.Z.grav?ah('mine',-1,22).filter(h=>Math.abs(h.cy-p.y-.9)<2.6).map(h=>[h.x,2.3,h.z-p.z]):[]),...ah('fire',-1,17).filter(h=>h.live||h.soon<.8).map(h=>[h.x,2.1,h.z-p.z]),...g.marks.filter(m=>m.z-p.z>-2&&m.z-p.z<14).map(m=>[m.x,m.r+.4,m.z-p.z])];
    if(bl.length){let bs=1e9,bx=tx;const L=cur.x0+1,R=cur.x1-1;for(let x=L;x<=R;x+=.6){let s=Math.abs(x-p.x)*.5+Math.abs(x-tx)*.12;for(const[a,r,d]of bl)if(Math.abs(a-x)<r)s+=60/(4+Math.max(0,d));if(s<bs){bs=s;bx=x}}tx=bx;for(const h of ah('car',0,9))if(Math.abs(h.x-p.x)<1.7&&P.gr)jump()}
    for(const h of ah('fire',.5,5))if(Math.abs(h.x-p.x)<1.9&&(h.live||h.soon<.5))K.up=false;
    for(const h of ah('press',1.4,7)){const t=(g.wt+h.ph)%3;if(t>.95){K.up=false;if(h.z-p.z<4&&P.vel.z>5)K.down=true}}
    for(const h of ah('spin',-9,9)){const dx=p.x-h.x,dz=p.z-h.z,a=h.a+h.w*.16,s=Math.sin(a),c=Math.cos(a),z2=dz+P.vel.z*.16;if(Math.abs(dx*s+z2*c)<h.len+.5&&Math.abs(dx*c-z2*s)<1.7){if(h.hi)K.duck=true;else if(P.gr)jump()}}
    if(nx?.ph&&cur.z1-p.z<Math.max(4,P.vel.z*.3)&&P.gr){const q=nx.ph,a=(g.wt+q.o+.45)%q.p;if(a>q.on-.35&&!(cur.ph&&cur.left<.5)){K.up=false;if(P.vel.z>3)K.down=true}}
   }
   if(P.gr)for(const h of Hz){if(h.k=='roll'){const d=h.cz-p.z;if(h.skin!='candy'&&d>0&&d<Math.max(4.2,(P.vel.z+h.sp)*.2)&&Math.abs(h.x-p.x)<h.w/2+.6)jump()}
    if(h.k=='dart'&&h.z-p.z>-.5&&h.z-p.z<P.vel.z*.24+1){const q=(g.wt+h.ph+.12)%h.p;if(q<.62){if(h.h>1)K.duck=true;else jump()}}
    if(h.k=='pend'&&h.z-p.z>1.2&&h.z-p.z<9){const e=(h.z-p.z)/Math.max(6,P.vel.z),a=h.amp*Math.sin((g.wt+e)*h.w+h.ph),x=h.x+Math.sin(a)*h.len;if(Math.abs(x-p.x)<(h.skin?3.6:2.4)){if(h.z-p.z<5.5){K.up=false;if(P.vel.z>4)K.down=true}tx=x>0?-3.6:3.6}}
    if(h.k=='sweep'&&h.z-p.z>0&&h.z-p.z<16){const e=(h.z-p.z)/Math.max(6,P.vel.z),x=h.amp*Math.sin((g.wt+e)*h.w+h.ph);tx=x>0?-4.5:4.5;if(h.z-p.z<4&&Math.abs(x-p.x)<1.7){K.up=false;if(P.vel.z>4)K.down=true}}
    if(h.k=='hole'&&h.z-p.z>-2&&h.z-p.z<26)tx=h.x>=0?-6.5:6.5}
   if(P.gr){const sp=ah('spike',.5,9);if(sp.length){const z0=Math.min(...sp.map(h=>h.z)),rw=sp.filter(h=>h.z==z0),e=(z0-p.z)/Math.max(6,P.vel.z),dg=h=>{const q=(g.wt+e+h.ph)%h.p;return q<h.on||q>h.p-.12},free=[-4.6,0,4.6].filter(x=>!rw.some(h=>Math.abs(h.x-x)<1&&dg(h)));if(free.length)tx=free.sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x))[0];else if(z0-p.z<4.5){K.up=false;if(P.vel.z>4)K.down=true}}
    const cd=Hz.filter(h=>h.k=='roll'&&h.skin=='candy'&&h.cz-p.z>-1&&h.cz-p.z<24);if(cd.length){let bs=1e9;for(let x=-6.5;x<=6.5;x+=.7){let s=Math.abs(x-p.x)*.4;for(const h of cd)if(Math.abs(h.x-x)<h.w/2+.9)s+=50/(3+h.cz-p.z+1);if(s<bs){bs=s;tx=x}}}}
   for(const h of ah('vent',-2,26))if(!P.gr||(cur&&cur.z1-p.z<12))tx=h.x;
   const so=g.c.B.filter(b=>b.kind=='solid'&&b.z1>p.z&&b.z0-p.z<22);if(so.length){const low=so.filter(b=>b.y0<p.y+3||b.y1<g.c.B[0].y1).sort((a,b)=>a.z0-b.z0)[0];if(g.Z.grav){const z0=Math.min(...so.map(b=>b.z0)),r=so.filter(b=>b.z0==z0),up=r.find(b=>b.y1-b.y0>20),dn=r.find(b=>b!==up),ty=(dn?dn.y1:up.y0-6)+1.1;if(p.y<ty+(P.vel.y<0?.8:0)&&P.vel.y<.8&&dn){g.press('jump');hold=.2}}else for(const b of so)if(b.z0-p.z<Math.max(2.5,P.vel.z*.2)&&b.z0>p.z&&b.y1>p.y+.5&&b.y1-p.y<2.4){if(b.x1-b.x0<cur?.x1-cur?.x0-1)tx=b.x0>cur.x0+.5?cur.x0+1:cur.x1-1;if(P.gr)jump()}}
   if(g.Z.glide&&!P.gr&&P.vel.y<1&&!P.wall&&!P.rail)hold=.1;
   if(!g.free3){const fx=p.x+P.vel.x*.13;if(fx<tx-.6)K.left=true;else if(fx>tx+.6)K.right=true}
   if(P.gr&&cur&&nx&&nx.z0-cur.z1>.5&&K.up&&cur.z1-p.z<Math.max(1.2,P.vel.z*.09))jump();
   if(!P.gr&&!P.wall&&!P.rail&&P.vel.y<-3&&P.jumps<3&&!wl&&!lands()){const n=nx||cur;if(n&&!(nx?.ph&&!nx.off&&nx.z0-p.z<2.5&&p.y>nx.y1)&&!(cur&&p.y>cur.y0+70&&p.y<cur.y1+9&&p.z<cur.z1-2))jump()}
   if(P.wall){const o=walls.find(b=>b.x0>0!=P.wall.b.x0>0&&p.z>b.z0+2&&p.z<b.z1-8);if(o&&o.z0>P.wall.b.z0)jump()}
   const near=T.map(f=>[f.pos.distanceTo(p),f]).sort((a,b)=>a[0]-b[0])[0];if(near){const f=near[1],hit=T.some(f=>(f.st=='wind'&&f.tm<.2&&f.pos.distanceTo(p)<4)||(f.boss&&((f.st=='combo'&&f.n<4&&[.54,1.26,2,2.78][f.n]-f.t0<.18&&near[0]<6)||(f.st=='slash'&&f.t0>.5&&f.n<2))))||g.bolts.some(b=>!b.back&&b.p.distanceTo(p)<7);
    if(hit&&rnd()<skill*.5){if(g.bolts.length&&rnd()<.6)K.duck=true;else g.press('c')}else if(near[0]<15&&g.T>zT){zT=g.T+(skill>.6?.2:.42);g.press('z')}
    for(const w of g.waves)if(w.hi){if(Math.abs(Math.hypot(p.x-w.p.x,p.z-w.p.z)-w.r)<3.5&&rnd()<skill)K.duck=true}else if(P.gr&&Math.abs(Math.hypot(p.x-w.p.x,p.z-w.p.z)-w.r)<3&&rnd()<skill)jump();
    for(const m of g.marks)if(m.len){const s=Math.sin(m.yaw),o=Math.cos(m.yaw),dx=p.x-m.x,dz=p.z-m.z,al=dx*s+dz*o,pe=dx*o-dz*s;if(al>-1&&al<m.len&&Math.abs(pe)<m.w/2+.6&&rnd()<skill*.8){const q=pe<0?-1:1,mx=o*q,mz=-s*q;K.left=mx<-.35;K.right=mx>.35;K.up=mz>.35;K.down=mz<-.35;if(m.t<.3)g.press('c')}}
    const B=g.boss;if(B?.st=='beam'&&B.t0>1&&B.bm)B.bm.forEach(([,,hi],i)=>{const a=B.ba+i/B.bm.length*6.2832,an=Math.atan2(p.x-B.pos.x,p.z-B.pos.z),u=Math.atan2(Math.sin(an-a),Math.cos(an-a))*B.bd;if(u>-.1&&u<.32&&rnd()<skill){if(hi)K.duck=true;else if(P.gr)jump()}});
    if(B?.st=='breath'&&near[0]<14&&P.gr&&rnd()<skill*.5)jump();
    for(const m of g.marks)if(!m.len&&Math.hypot(p.x-m.x,p.z-m.z)<m.r&&rnd()<skill*.4){K.up=true;if(m.t<.35)g.press('c')}if(near[0]<20&&rnd()<.05)g.press(rnd()<.5?'s':'a');if(g.free3&&near[0]<9){K.up=near[0]>4}}
  }
  if(g.boss&&g.boss.st!='die'&&g.boss.st!='in')window.__bt=(window.__bt||0)+dt;NN.step(dt);if(P.hp<h0-.01)log.push((g.st=0,'피해'+Math.round(h0-P.hp)+(g.boss?'['+g.boss.st+']':'')+' z'+(p.z|0)+' y'+(p.y|0)+' t'+t.toFixed(0)));
  if(Math.abs(p.z-last)>2){last=p.z;stuck=0}else stuck+=dt;if(stuck>25&&!g.boss){log.push('막힘 z'+(p.z|0)+' y'+(p.y|0)+' x'+(p.x|0)+' gr'+P.gr+' fight'+g.fight+' 남은 '+g.foes.filter(f=>f.g==g.fight&&f.st!='dead').map(f=>f.t+f.st+(f.pos?.z|0)));break}}
 return JSON.stringify({mode:g.mode,sec:+g.time.toFixed(0),z:P.pos.z|0,len:g.c.len|0,deaths,kills:g.kills,combo:g.maxCombo,lv:NN.SV.lv,gold:NN.SV.gold,bt:window.__bt|0,boss:g.boss&&[g.boss.hp|0,g.boss.st],log:log.slice(0,60).join(' | ')})};
