// 구역 밖의 놀거리: 무한의 탑, 보스 연속전, 수련, 도전 과제, 오늘의 임무
import {ZONES} from './zones.js';import {play} from './audio.js';import {ZF,MIDS,midUp} from './foes2.js';
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
// 이번 판에만 붙는 능력치(카드). 구역을 달릴 때는 비어 있다
export const MOD={k:{}},EQ={k:{}};// EQ 는 장신구의 힘. 1대1에서는 쓰지 않는다
export const pk=k=>MOD.duel?0:(MOD.k[k]||0)+(EQ.k[k]||0),mk=k=>MOD.k[k]||0;
export const CARDS={atk:{n:'날 세우기',d:'공격력 +20%',m:9},crit:{n:'급소 찌르기',d:'치명타 확률 +12%',m:5},hp:{n:'강철 몸',d:'최대 체력 +25%',m:6},leech:{n:'생명 흡수',d:'적을 처치하면 체력 2% 회복',m:4},chain:{n:'번개 사슬',d:'벨 때 25% 확률로 주변 적 셋에게 번개',m:3},boom:{n:'폭발 처치',d:'처치한 적이 터져 주변에 피해',m:3},burn:{n:'불꽃 검',d:'벤 적이 3초 동안 타올라요',m:4},frost:{n:'서리 걸음',d:'적의 움직임이 12% 느려져요',m:3},dash:{n:'바람 발',d:'순간 질주가 30% 빨리 돌아와요',m:3},cut:{n:'질주 베기',d:'순간 질주로 스친 적을 베요',m:3},focus:{n:'집중',d:'기력이 60% 빨리 차요',m:3},star:{n:'수리검 장인',d:'Q 수리검 +3개, 피해 +15%',m:3},flurry:{n:'난무 장인',d:'E 피해 +40%',m:3},time:{n:'시간 지배',d:'R 시간 감속 +2초',m:3},shield:{n:'수호 부적',d:'층마다 공격을 한 번 막아요',m:3},fury:{n:'광전사',d:'콤보 10마다 피해 +6%, 최대 5번',m:3},revive:{n:'불사조 깃털',d:'쓰러지면 한 번 되살아나요',m:1},greed:{n:'황금 손',d:'얻는 골드 +35%',m:3}};
// 수련: 레벨이 오를 때마다 1점
export const TRAIN={atk:{n:'검술',d:'공격력 +2%',m:20},hp:{n:'체력',d:'최대 체력 +2%',m:20},crit:{n:'급소',d:'치명타 확률 +1%',m:15},en:{n:'기력',d:'기력 회복 +6%',m:10},dash:{n:'보법',d:'순간 질주 대기 -3%',m:10},ult:{n:'오의',d:'필살기가 5% 빨리 차요',m:10},gold:{n:'장사',d:'얻는 골드 +3%',m:15},def:{n:'수비',d:'받는 피해 -1.5%',m:15}};
export const TR=(S,k)=>MOD.duel?0:S.tr?.[k]||0,trLeft=S=>Math.max(0,S.lv-1-Object.values(S.tr||{}).reduce((a,b)=>a+b,0));
const bits=S=>Object.values(S.sr||{}).reduce((a,b)=>a+(b&1)+(b>>1&1)+(b>>2&1),0);
const z3=S=>S.cl.filter(x=>x>0).length,own=S=>S.own.s.length+S.own.a.length-2,st=(S,k)=>S.st?.[k]||0;
export const ACH=[
['첫 걸음','구역 하나를 해방하기',S=>z3(S),1,200],['도시의 칼','구역 5곳 해방하기',S=>z3(S),5,1500],['반환점','구역 10곳 해방하기',S=>z3(S),10,6000],['전설의 닌자','모든 구역 해방하기',S=>z3(S),16,20000],
['거친 길','어려움으로 구역 5곳 깨기',S=>S.cl.filter(x=>x>1).length,5,5000],['악몽을 걷는 자','악몽으로 구역 5곳 깨기',S=>S.cl.filter(x=>x>2).length,5,20000],
['백 명 베기','적 100명 처치',S=>st(S,'kill'),100,300],['천 명 베기','적 1,000명 처치',S=>st(S,'kill'),1000,3000],['만 명 베기','적 10,000명 처치',S=>st(S,'kill'),10000,30000],
['보스 사냥꾼','보스 10마리 처치',S=>st(S,'boss'),10,1500],['보스 학살자','보스 100마리 처치',S=>st(S,'boss'),100,15000],
['멈추지 않는 검','콤보 50 달성',S=>st(S,'combo'),50,600],['폭풍의 검','콤보 150 달성',S=>st(S,'combo'),150,5000],
['무상','한 번도 안 쓰러지고 구역 깨기',S=>st(S,'nodie'),1,800],['유령','한 대도 안 맞고 구역 깨기',S=>st(S,'nohit'),1,8000],['완벽주의자','S등급 10번 받기',S=>st(S,'s'),10,6000],
['탑에 오르다','무한의 탑 10층 도달',S=>S.tw||0,10,1500],['구름 위로','무한의 탑 25층 도달',S=>S.tw||0,25,8000],['하늘 끝','무한의 탑 50층 도달',S=>S.tw||0,50,40000],
['연속 사냥','보스 연속전 한 막 깨기',S=>Object.keys(S.br||{}).length,1,2500],['왕들의 무덤','보스 연속전 전부 깨기',S=>S.br?.[4]?1:0,1,40000],
['일섬','필살기 30번 쓰기',S=>st(S,'ult'),30,1500],['수집가','빛 조각 1,000개 모으기',S=>st(S,'orb'),1000,2500],['무기고','검과 갑옷 8개 사기',S=>own(S),8,8000],['수련생','레벨 20 달성',S=>S.lv,20,3000],['대가','레벨 50 달성',S=>S.lv,50,25000],
['첫 맞수','컴퓨터 라이벌 한 명 이기기',S=>S.du||0,1,300],['적수 없음','컴퓨터 라이벌 모두 이기기',S=>S.du||0,8,15000],['결투가','1대1 대결 20번 이기기',S=>st(S,'duel'),20,5000],
['현상금 사냥꾼','현상금 5개 받기',S=>Object.keys(S.bt||{}).length,5,4000],['밤의 추적자','현상금 10개 모두 받기',S=>Object.keys(S.bt||{}).length,10,15000],['두루마리 수집가','두루마리 8개 찾기',S=>(S.sc||[]).length,8,4000],['이야기의 끝','두루마리 16개 모두 찾기',S=>(S.sc||[]).length,16,16000],['별 스무 개','구역 별 20개 모으기',S=>bits(S),20,6000],['밤하늘','구역 별 48개 모두 모으기',S=>bits(S),48,40000],['뒤틀린 길','변형 구역 10곳 깨기',S=>Object.keys(S.vr||{}).length,10,6000],['개근','오늘의 도전 7번 성공',S=>st(S,'daily'),7,7000],['무기 달인','무기 5가지 모으기',S=>(S.wo||[]).length,5,5000],['날을 벼리다','무기 하나를 10단계까지 강화',S=>Math.max(0,...Object.values(S.wl||{})),10,12000],['틈새를 연 자','균열 5단계 닫기',S=>S.it?.rf||0,5,1500],['균열 사냥꾼','균열 15단계 닫기',S=>S.it?.rf||0,15,8000],['차원의 주인','균열 30단계 닫기',S=>S.it?.rf||0,30,40000],['첫 전설','전설 장비 얻기',S=>st(S,'leg'),1,2000],['전설 수집가','전설 장비 15개 얻기',S=>st(S,'leg'),15,20000],['보물 창고','장비 200개 줍기',S=>st(S,'loot'),200,6000],['장인','장비 하나를 10까지 강화',S=>Math.max(0,...(S.it?.eq||[]).map(i=>i?.e||0)),10,8000]].map(([n,d,f,g,r],i)=>({i,n,d,f,g,r}));
const DAY=[['적 60명 처치','kill',60],['적 120명 처치','kill',120],['보스 2마리 처치','boss',2],['보스 4마리 처치','boss',4],['무한의 탑 6개 층 깨기','floor',6],['구역 2번 깨기','win',2],['빛 조각 60개 모으기','orb',60],['필살기 4번 쓰기','ult',4],['스킬 15번 쓰기','skill',15],['능력 카드 5장 고르기','card',5],['현상금 1번 받기','bounty',1],['중간 보스 2마리 처치','mid',2],['변형 구역 1곳 깨기','vari',1],['균열 2번 닫기','rift',2],['장비 6개 줍기','loot',6]];
const today=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
export const daily=S=>{const d=today();if(S.dy?.d!==d){let s=d;const r=()=>(s=(s*48271)%2147483647)/2147483647;r();r();const p=[];while(p.length<3){const i=r()*DAY.length|0;if(!p.some(q=>DAY[q][1]==DAY[i][1]))p.push(i)}S.dy={d,t:p,p:[0,0,0],c:[0,0,0]}}return S.dy.t.map((i,k)=>({k,n:DAY[i][0],g:DAY[i][2],p:S.dy.p[k],c:S.dy.c[k],r:300+60*S.lv}))};
export const ready=S=>ACH.filter(a=>!S.ach?.[a.i]&&a.f(S)>=a.g).length+daily(S).filter(q=>!q.c&&q.p>=q.g).length;
export class Modes{constructor(g,SV,save){this.g=g;this.S=SV;this.save=save;this.told=new Set}
 // 기록 세기
 stat(k,n=1,max){const S=this.S();S.st??={};S.st[k]=max?Math.max(S.st[k]||0,n):(S.st[k]||0)+n;if(!max){daily(S);S.dy.t.forEach((i,j)=>{if(DAY[i][1]==k){const b=S.dy.p[j]>=DAY[i][2];S.dy.p[j]=Math.min(DAY[i][2],S.dy.p[j]+n);if(!b&&S.dy.p[j]>=DAY[i][2])this.g.ui.toast('오늘의 임무 완료: '+DAY[i][0])}})}}
 watch(dt){this.wt=(this.wt||0)-dt;if(this.wt>0)return;this.wt=1.5;const S=this.S();for(const a of ACH)if(!S.ach?.[a.i]&&!this.told.has(a.i)&&a.f(S)>=a.g){this.told.add(a.i);if(this.first)this.g.ui.toast('도전 과제 달성: '+a.n)}this.first=true}
 // 싸움터: 그 구역의 보스 방으로 곧장 간다
 arena(z){const g=this.g,m=this.m,P=g.P,hp=P.hp,en=P.en,ul=P.ul,keep=['time','kills','maxCombo','runGold','runXp','dmgTaken'].map(k=>[k,g[k]]);g.keep=true;g.start(z,0);g.keep=false;this.m=m;if(!m.fresh)for(const[k,v]of keep)g[k]=v;for(const f of g.foes)f.st='dead';g.foes=[];for(const G of g.c.G)G.open=true;const B=g.c.boss;this.B=B;g.cp={x:B.x,y:B.y,z:B.z-8,i:99};g.spawn();g.camP.copy(P.pos);if(!m.fresh){P.hp=hp;P.en=en;P.ul=ul}m.fresh=false;g.ui.flash()}
 tower(from=1){MOD.k={};this.m={k:'tower',f:from-1,from,fresh:true,rev:0};this.card=0;const n=Math.min(9,Math.floor((from-1)*.7));if(n)this.auto(n);this.next()}
 rush(c){MOD.k={};const L=c==4?ZONES.map((_,i)=>i):[0,1,2,3].map(i=>i+c*4);this.m={k:'rush',c,L,f:0,fresh:true,rev:0};this.next()}
 auto(n){for(let i=0;i<n;i++){const c=this.deal(1)[0];if(c)MOD.k[c]=mk(c)+1}}
 deal(n){const a=Object.keys(CARDS).filter(k=>mk(k)<CARDS[k].m&&!(this.m?.k=='rush'&&(k=='boom'||k=='leech'||k=='chain')));const o=[];while(o.length<n&&a.length)o.push(a.splice(Math.random()*a.length|0,1)[0]);return o}
 next(){const g=this.g,m=this.m,S=this.S();m.f++;m.t=0;m.w=0;m.sh=pk('shield');m.end=0;const f=m.f;
  if(m.k=='rush'){const z=m.L[f-1];this.arena(z);g.D={hp:1+.42*z,dm:1+.16*z,g:.7*(1+.4*z)};m.st='boss';g.mode='play';g.bossIn(this.B);return}
  const blk=Math.floor((f-1)/5),z=(blk*7+3*(blk/16|0))%16;if(m.z!==z||m.fresh){m.z=z;this.arena(z)}else{const P=g.P;P.inv=1;g.mode='play'}
  const h=(1+.18*f)*1.055**f;g.D={hp:h,dm:(1.2+.14*f)*1.035**f,g:.8+.045*f};m.ty=f%5==0?'boss':f%5==2&&f>5?'rain':f%5==4?'elite':f%5==3&&f>10?'swarm':'fight';m.wn=m.ty=='boss'?0:f>20?3:2;m.st=m.ty=='boss'?'boss':'fight';
  g.ui.banner(`${f}층`,{boss:'보스가 기다린다',rain:'하늘에서 떨어지는 빛을 피해라',elite:f%10==9?'강한 사냥감이 나타났다':'정예가 섞여 있다',swarm:'떼로 몰려온다',fight:'모두 쓰러뜨려라'}[m.ty],m.ty=='boss'?'boss':'');
  if(m.ty=='boss'){g.bossIn(this.B);g.boss.hp=g.boss.max=1000*h*(1+f*.06)}else{m.t=-.9}}
 wave(){const g=this.g,m=this.m,f=m.f,b=this.B.b,P=g.P,T=['blade','gun','blade'];if(f>2)T.push('sin');if(f>3)T.push('drone');if(f>5)T.push('heavy','sin');if(f>2)T.push(...ZF[m.z]);if(f>14)T.push(...ZF[(m.z+7)%16]);const n=Math.min(m.ty=='swarm'?10:7,3+Math.floor(f/6)+(m.ty=='swarm'?3:0));m.w++;if(m.ty=='elite'&&m.w==1&&f%10==9){const L=midUp(MIDS[(f/10|0)%MIDS.length],{...b,z0:P.pos.z-14,z1:P.pos.z+8},99);for(const e of L){e.b=b;e.x=cl(e.x,b.x0+3,b.x1-3);e.z=cl(P.pos.z+9,b.z0+3,b.z1-4);e.hp=0;e.st='wait';g.foes.push(e);g.take2(e);e.hp=e.max*=.75}play('aim');return}
  for(let i=0;i<n;i++){let x,z,k=0;do{const a=rnd(0,TAU),r=rnd(9,16);x=cl(P.pos.x+Math.sin(a)*r,b.x0+2,b.x1-2);z=cl(P.pos.z+Math.cos(a)*r,b.z0+3,b.z1-3)}while(Math.hypot(x-P.pos.x,z-P.pos.z)<6&&++k<12);const e={t:m.ty=='swarm'&&i%4?'blade':T[Math.random()*T.length|0],x,z,y:b.y1,b,g:99,hp:0,st:'wait'};g.foes.push(e);g.take2(e);if((m.ty=='elite'&&i==0||f>20&&i==1)&&!['mite','healer'].includes(e.t)){e.hp=e.max*=3.2;e.elite=1;e.act.root.scale.setScalar(1.35);e.big*=1.35;g.fx.ring(e.pos.clone().setY(b.y1+.1),0xffd45c,6,.7)}g.fx.ring(e.pos.clone().setY(b.y1+.1),e.col,3,.45);g.fx.spark(e.pos.clone().setY(b.y1+1),12,e.col,7,4,.5)}play('aim')}
 up(dt){const g=this.g,m=this.m,P=g.P;if(!m||g.mode!='play')return;if(m.k=='duel')return g.duel.up(dt);m.t+=dt;g.foes=g.foes.filter(f=>f.act||f.st=='wait'&&f.hp>0);
  if(m.st=='fight'){if(m.t>0&&m.w==0)this.wave();if(m.ty=='rain'&&m.t>1&&(m.rt=(m.rt||0)-dt)<=0){m.rt=Math.max(.5,1.25-m.f*.012);const b=this.B.b;for(const k of[0,1])g.mark(cl(P.pos.x+(k?rnd(-9,9):P.vel.x*.3),b.x0+1,b.x1-1),cl(P.pos.z+(k?rnd(-9,9):P.vel.z*.3),b.z0+1,b.z1-1),b.y1,2.4,1.1);}
   if(m.w>0&&!g.foesUp.length){if(m.w<m.wn)this.wave();else this.clear(.8)}}
  else if(m.st=='clear'&&(m.end-=dt)<=0)this.reward()}
 clear(t){const m=this.m;m.st='clear';m.end=t;this.g.clearMarks();if(m.k=='tower'){this.stat('floor');const S=this.S();if(m.f>(S.tw||0)){S.tw=m.f;m.rec=true}this.save()}}
 bossDown(){const g=this.g,m=this.m;if(m.k!='duel')g.drop(g.P.pos,2,{min:m.k=='tower'&&m.f%10==0?2:0});g.ended=0;g.boss=null;g.waves=[];this.clear(.5);if(m.k=='rush'&&m.f>=m.L.length){m.end=9e9;this.over(true);return true}return true}
 get sp(){const m=this.m;return m?.k=='tower'?Math.min(1.7,1+.018*m.f):1}
 heal(k){const g=this.g;g.P.hp=Math.min(g.hpM(),g.P.hp+g.hpM()*k)}
 reward(){const g=this.g,m=this.m;this.heal(m.k=='rush'?.4:m.f%5==0?.25:.05);m.st='pick';const c=this.deal(3);if(!c.length||m.k=='tower'&&m.f%5!=0&&m.f%2==0&&m.f>12){this.next();return}g.mode='pause';g.ui.cards(c,k=>{MOD.k[k]=mk(k)+1;if(k=='hp')this.heal(.2);this.stat('card');play('level');this.next()})}
 // 끝: 기록과 보상
 over(won){const g=this.g,m=this.m,S=this.S();if(!m)return;if(m.k=='duel'){const n=m.net;if(n)g.duel.leave();return g.duel.finish('대결을 그만뒀어요.')}const tower=m.k=='tower',n=tower?m.f-(m.st=='clear'||m.st=='pick'?0:1):won?m.L.length:m.f-1,done=tower?Math.max(0,n-m.from+1):n;window.PV&&PV.play&&PV.play({w:won||tower&&done>0});let gold=tower?done*(20+n*4):Math.round((won?1.6:.5)*m.L.slice(0,n).reduce((a,z)=>a+220+150*z,0));gold=Math.round(gold*g.goldK());S.gold+=gold;g.runGold+=gold;let rec=m.rec;if(won){const b=S.br?.[m.c];rec=!b||g.time<b;if(rec)(S.br??={})[m.c]=+g.time.toFixed(1)}g.mode='win';this.save();if(won)play('win');g.ui.runEnd({m,n,won,gold,rec,cards:Object.entries(MOD.k)});}
 quit(){this.m=null;MOD.k={};this.g.duel?.end()}}
