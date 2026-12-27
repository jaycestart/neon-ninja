// 구역마다의 별 조건, 숨은 두루마리, 대화, 변형 구역, 현상금, 오늘의 도전
import * as THREE from 'three';import {ZONES} from './zones.js';import {FT,midUp} from './foes2.js';import {play} from './audio.js';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// ---- 별 셋: 첫째는 해방, 나머지 둘은 구역마다 다르다
const T=[120,150,170,140,180,160,135,130,190,180,160,150,200,190,160,190],mmss=t=>`${t/60|0}분${t%60?' '+t%60+'초':''}`;
const GO={time:n=>[`${mmss(n)} 안에 깨기`,g=>g.time<=n],combo:n=>[`콤보 ${n} 달성`,g=>g.maxCombo>=n],die:()=>['한 번도 안 쓰러지기',g=>!g.deaths],hurt:n=>[`받은 피해 ${n} 이하`,g=>g.dmgTaken<=n],scroll:()=>['숨은 두루마리 찾기',(g,S)=>S.sc.includes(g.zone)],kill:n=>[`적 ${n}명 처치`,g=>g.kills+1>=n],orb:n=>[`빛 조각 ${n}개 모으기`,g=>g.got.size>=n],ult:n=>[`필살기 ${n}번 쓰기`,g=>(g.ults||0)>=n]};
const ST=[['time','scroll'],['die','scroll'],['combo:45','scroll'],['time','hurt:90'],['scroll','combo:60'],['time','die'],['scroll','ult:3'],['hurt:100','time'],['scroll','kill:20'],['time','combo:60'],['die','scroll'],['orb:40','time'],['scroll','hurt:120'],['time','ult:3'],['scroll','die'],['time','hurt:140']];
export const goals=z=>[['구역 해방하기',()=>true],...ST[z].map(q=>{const[k,n]=q.split(':');return GO[k](k=='time'?T[z]:+n)})];
export const stars=(S,z)=>S.sr?.[z]||0,starN=S=>Object.values(S.sr||{}).reduce((a,b)=>a+(b&1)+(b>>1&1)+(b>>2&1),0);
export const starTx=b=>[0,1,2].map(i=>b>>i&1?'★':'☆').join('');
// ---- 두루마리: 옆으로 떨어진 작은 난간 위에 있다
export const SCROLL=[
['첫 번째 두루마리','도시는 원래 어두웠다. 빛을 만든 것은 사람이었고, 그 빛을 훔친 것은 쇼군이었다.'],
['모래에 묻힌 글','카심은 우물을 지키는 전갈이었다. 우물이 마르자 그는 무엇을 지켜야 할지 잊었다.'],
['얼어붙은 편지','거신은 겨울을 멈추려고 만들어졌다. 아무도 멈추라는 말을 가르쳐 주지 않았다.'],
['그을린 설계도','용광로는 사람 열 명 몫을 했다. 열한 번째 사람이 되고 싶어 했다는 것은 적혀 있지 않다.'],
['구름 위의 기도문','세라핌의 날개 여섯 장은 떨어진 사람을 받기 위한 것이었다.'],
['지워진 기록','황제의 가면 뒤를 본 사람이 있다. 그는 거울을 보았다고 적었다.'],
['기관사의 수첩','호크는 한 번도 늦은 적이 없다. 태울 손님이 사라진 뒤에도.'],
['꽃잎에 쓴 시','칼 여덟 자루는 여덟 제자의 것이었다. 돌아온 것은 칼뿐이었다.'],
['돌에 새긴 노래','여왕은 신전을 감싸 안았다. 무너지지 않게 하려고 천 년을 버텼다.'],
['찢어진 입장권','조커스는 마지막 손님이 웃을 때까지 문을 닫지 않겠다고 약속했다.'],
['멈춘 초침','시계탑이 멈춘 날, 도시의 아이들은 아무도 자라지 않았다.'],
['수정에 비친 글','거북왕은 산을 진 것이 아니다. 산이 그의 등에서 쉬고 있을 뿐이다.'],
['젖은 항해 일지','크라켄은 배를 삼키지 않았다. 가라앉는 배를 붙잡고 있었다.'],
['설탕 묻은 쪽지','푸딩은 배가 고픈 것이 아니라 심심했다. 아무도 같이 놀아 주지 않았으니까.'],
['이름 없는 책','그리모어가 지운 이름들은 사라지지 않았다. 모두 한 권에 적혀 있다.'],
['마지막 두루마리','별을 벤 닌자의 이야기는 여기서 비어 있다. 다음 줄은 네가 쓰면 된다.']];
export function perch(z,C){const G=C.G.length?C.G:[],g=G[(z*5+1)%G.length],b=C.E.find(e=>e.g==g.g)?.b||C.boss.b;const s=z%2?-1:1,w=1.7,x=(s>0?b.x1:b.x0)+s*(w+.9),y=b.y1+4.4,q=b.z0+(b.z1-b.z0)*(.32+.1*(z%4));const p={x0:x-w,x1:x+w,y0:y-.5,y1:y,z0:q-w,z1:q+w,kind:'perch',ramp:0};C.B.push(p);return{x,y,z:q,p}}
export function scrollMesh(s,Z){const g=new THREE.Group(),st=new THREE.MeshStandardMaterial({color:0x2a2c3c,roughness:.6,metalness:.4}),pa=new THREE.MeshStandardMaterial({color:0xf2e2b8,roughness:.8,emissive:0xb07a20,emissiveIntensity:.5}),gl=new THREE.MeshBasicMaterial({color:new THREE.Color(3,2,.6)});const m=(q,t,x,y,z,p=g)=>{const o=new THREE.Mesh(q,t);o.position.set(x,y,z);p.add(o);return o};m(new THREE.BoxGeometry(3.4,.5,3.4),st,0,-.25,0);m(new THREE.CylinderGeometry(.7,.9,.35,8),st,0,.17,0);const r=g.r=new THREE.Group();r.position.y=1.25;g.add(r);m(new THREE.CylinderGeometry(.2,.2,.8,14).rotateZ(Math.PI/2),pa,0,0,0,r);for(const k of[-1,1])m(new THREE.CylinderGeometry(.09,.09,.14,10).rotateZ(Math.PI/2),gl,k*.47,0,0,r);m(new THREE.TorusGeometry(.21,.035,6,18).rotateY(Math.PI/2),gl,0,0,0,r);g.position.set(s.x,s.y,s.z);return g}
// ---- 이야기: 구역에 들어갈 때, 보스를 만날 때, 쓰러뜨린 뒤. 앞의 이름은 말하는 사람
const M='무영',R='소리';
export const TALK=[
[[[R,'무영, 들려? 쇼군 제로가 도시의 빛을 전부 끌어모으고 있어.'],[M,'그럼 다시 돌려받으면 돼.']],'한낱 그림자가 내 도시에 발을 들였구나.',[[R,'빛이 돌아왔어! 그런데 남은 빛이 사막 쪽으로 흘러가고 있어.']]],
[[[R,'여기는 해가 지지 않아. 누군가 노을을 붙잡아 둔 거야.'],[M,'발밑이 무너지니 멈추지 않겠다.']],'물은 없다. 너도 모래가 되어라.',[[R,'전갈의 독에 얼음 조각이 섞여 있어. 북쪽이야.']]],
[[[R,'성채가 통째로 얼었어. 미끄러지지 않게 조심해.'],[M,'미끄러지면 더 빠르지.']],'멈추어라. 모든 것은 얼어야 한다.',[[R,'얼음 밑에서 불빛이 보여. 누군가 땅속에서 쇠를 녹이고 있어.']]],
[[[R,'쇼군의 무기는 전부 이 공장에서 나왔어.'],[M,'그럼 여기가 뿌리로군.']],'너도 녹여서 못으로 만들어 주마.',[[R,'굴뚝 위를 봐. 연기가 향하는 곳에 성이 떠 있어!']]],
[[[R,'바람을 타. 점프를 누르고 있으면 떠 있을 수 있어.'],[M,'하늘도 길이구나.']],'땅의 것이 하늘을 더럽히는가.',[[R,'세라핌이 지키던 문이 열렸어. 아래로, 아주 깊이 이어져.']]],
[[[R,'여기서부터는 내 목소리가 잘 안 닿을 거야.'],[M,'괜찮다. 네 목소리는 외우고 있다.']],'쇼군도 전갈도 나의 손가락일 뿐이다.',[[R,'황제가 사라지면서 열차 하나를 깨웠어. 잡아야 해!']]],
[[[R,'멈추지 않는 열차야. 지붕 위로 달려!'],[M,'열차보다 빠르면 된다.']],'다음 역은 없다!',[[R,'열차가 벚꽃 앞에서 멈췄어. 저 사원, 지도에 없던 곳이야.']]],
[[[M,'이 계단을 안다. 스승님이 오르던 길이다.'],[R,'그럼 위에 있는 사람은….']],'돌아왔느냐. 그 칼이 무뎌졌는지 보자.',[[M,'스승님의 칼이 남쪽 숲을 가리키고 있다.']]],
[[[R,'숲이 신전을 삼켰어. 통나무 굴러오는 소리 들려?'],[M,'뛰어넘으면 그만이다.']],'신전에서 나가라, 작은 것아.',[[R,'여왕이 물러나자 멀리서 음악 소리가 들려. 놀이공원 같아.']]],
[[[R,'밤 열두 시에만 문을 여는 곳이래. 지금이 딱 열두 시야.'],[M,'표는 칼로 대신하지.']],'신사 숙녀 여러분! 마지막 손님입니다!',[[R,'막이 내렸어. 그런데 시계가 열두 시에서 안 움직여.']]],
[[[R,'시계탑이 멈춰서 밤이 안 끝나는 거야.'],[M,'태엽을 다시 감자.']],'일 초도 허락하지 않는다.',[[R,'시간이 흐른다! 톱니 아래로 수정 동굴이 드러났어.']]],
[[[R,'벽이 노래하는 것 같지 않아?'],[M,'가시가 솟기 전에 울리는 소리다.']],'산이 움직인다. 비켜라.',[[R,'동굴 끝에서 바닷소리가 들려. 폭풍이 심해.']]],
[[[R,'배들이 폭풍에 묶여 있어. 번개를 조심해!'],[M,'원이 보이면 비켜선다.']],'가라앉아라. 모두 함께.',[[R,'파도가 잔잔해졌어. 어, 그런데 바람에서 단맛이 나.']]],
[[[R,'젤리를 밟으면 통통 튀어. 조금 재미있겠다.'],[M,'…조금은.']],'맛있는 게 왔다! 놀자! 놀자!',[[R,'푸딩이 책 한 장을 물고 있었어. 도서관 표시가 있어.']]],
[[[R,'책이 날아와 다리가 돼. 의심하지 말고 뛰어.'],[M,'네 말이라면.']],'너의 이름은 이미 지워졌다.',[[R,'마지막 장에 별자리가 그려져 있어. 하늘 끝이야.']]],
[[[R,'여기가 끝이야. 훔쳐 간 빛이 전부 저 용 안에 있어.'],[M,'함께 와 줘서 고맙다, 소리.']],'작은 불씨여, 별이 되어라.',[[R,'하늘에 별이 돌아왔어. 이제 집으로 가자, 무영.'],[M,'천천히 가자. 오늘은 걸어서.']]]];
// ---- 변형 구역
export const MODS={dark:{n:'어둠',d:'내 둘레만 보여요'},twice:{n:'적 두 배',d:'적이 두 배로 나와요'},one:{n:'한 방 승부',d:'적에게 한 대 맞으면 쓰러져요. 적도 한 대면 끝나고 보스는 약해져 있어요'},poison:{n:'독안개',d:'체력이 계속 줄고, 적을 베면 회복해요'},rush:{n:'시간과의 싸움',d:'남은 시간이 0이 되기 전에 저장 지점과 적으로 시간을 벌어요'}};
export const MK=Object.keys(MODS),varG=(z,m)=>Math.round((260+150*z)*({dark:1,twice:1.5,one:1.4,poison:1.2,rush:1.2}[m]));
// ---- 현상금: 구역의 뒷부분을 달려가 중간 보스를 사냥한다
export const BOUNTY=[['oni',0,0,1,'골목의 싸움꾼 도철'],['sniper',1,1,1,'모래 언덕의 외눈 라비'],['twin',2,2,1,'눈보라 남매 하나·두나'],['mech',3,4,1,'폭주한 용접 로봇 K-7'],['witch',5,6,1,'코어에 숨은 술사 모란'],['oni',7,8,1.5,'사원의 파계승 도철',1],['sniper',8,9,1.5,'숲의 저격수 라비',1],['mech',10,11,1.5,'태엽을 단 K-7',1],['twin',11,12,1.6,'수정의 남매 하나·두나',1],['witch',14,15,1.7,'금서를 훔친 모란',1]].map(([t,z,need,hp,n,rage],i)=>({i,t,z,need,hp,n,rage:!!rage,g:Math.round((420+330*i)/10)*10}));
export const btOpen=(S,b)=>b.need==0||S.cl[b.need-1]>0;
// ---- 오늘의 도전: 날짜만으로 정해지므로 모두에게 같다
export const today=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const DG=[['combo:35','die'],['time','hurt:110'],['die','kill:22'],['ult:2','combo:30'],['hurt:90','ult:2']];
export const dayQ=(d=today())=>{let s=d|0;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};r();const z=r()*ZONES.length|0,m=MK[r()*MK.length|0],g=DG[r()*DG.length|0];return{k:'day',d,z,m,goals:g.map(q=>{const[k,n]=q.split(':');return GO[k](k=='time'?T[z]+40:+n)})}};
const yest=d=>{const y=new Date((d/1e4|0),(d/100%100|0)-1,d%100-1);return y.getFullYear()*1e4+(y.getMonth()+1)*100+y.getDate()};
export const streak=S=>{const c=S.dc;return c&&(c.d==today()||c.d==yest(today()))?c.n:0};
export const dayG=S=>Math.round((400+60*S.lv)*(1+.15*Math.min(6,streak(S))));
// ---- 판이 시작될 때: 구역에 들어온 뒤 특별한 규칙을 입힌다
export function begin(g,q){const C=g.c;q.end=0;q.tl=50;if(q.m=='twice'){const add=[];for(const f of g.foes)if(!FT[f.t].mid){const b=f.b;add.push({...f,x:cl(f.x>0?f.x-2.4:f.x+2.4,b.x0+1,b.x1-1),z:cl(f.z+2.2,b.z0+1,b.z1-2.5)})}g.foes.push(...add)}
 if(q.m=='one')g.D.hp*=.02;
 if(q.k=='bounty'){const B=q.b,G=C.G[C.G.length-1],b=C.E.find(e=>e.g==G.g).b,lim=b.z0-620;const cp=[...C.C].reverse().find(c=>c.z<lim)||C.C[0];for(const f of g.foes)if(f.z<cp.z)f.st='dead';g.foes=g.foes.filter(f=>f.g!=G.g||(f.t!='heavy'&&!FT[f.t].mid));const keep=g.foes.filter(f=>f.g==G.g).slice(0,2);g.foes=g.foes.filter(f=>f.g!=G.g||keep.includes(f));for(const k of C.G)if(k.z1<cp.z)k.open=true,k.mesh.visible=false;const L=midUp(B.t,b,G.g,{q:{hp:B.hp*1.6,rage:B.rage,nm:B.n}});g.foes.push(...L);q.L=L;q.gz=b.z0;g.cp=cp;q.nb=true}}
export function tick(g,q,dt){const P=g.P;if(g.mode!='play'||P.dead)return;
 if(q.m=='poison'&&!g.ended){P.hp-=g.hpM()*.02*dt;if(P.hp<=0)g.die()}
 if(q.m=='rush'&&!g.ended){q.tl-=dt;if(q.tl<=0){q.tl=0;g.die()}}
 if(q.k=='bounty'&&!q.end&&q.gz&&P.pos.z>q.gz&&!g.foes.some(f=>f.mid&&f.st!='dead'&&(f.hp>0||f.st=='wait'))){q.end=1.5;g.ended=1;for(const f of g.foesUp)g.kill(f)}
 if(q.end>0&&(q.end-=dt)<=0){q.end=-1;done(g,q)}}
export const onKillQ=(g,q)=>{if(q.m=='poison')g.P.hp=Math.min(g.hpM(),g.P.hp+g.hpM()*.07);if(q.m=='rush')q.tl=Math.min(99,q.tl+2)};
export const onCp=(g,q)=>{if(q.m=='rush'){q.tl=Math.min(99,q.tl+16);g.ui.note('저장 지점 · 시간 +16초')}};
// 끝: 보상과 기록
export function done(g,q){if(g.mode!='play')return;const S=g.SV;g.mode='win';let gold=0,rec=false,first=false,ok=true,res=[];
 if(q.k=='bounty'){const i=q.b.i,b=S.bt[i];first=!b;rec=!b||g.time<b;if(rec)S.bt[i]=+g.time.toFixed(2);gold=first?q.b.g:Math.round(q.b.g*.3);g.modes.stat('bounty')}
 else if(q.k=='var'){const k=g.zone+'_'+q.m,b=S.vr[k];first=!b;rec=!b||g.time<b;if(rec)S.vr[k]=+g.time.toFixed(2);gold=first?varG(g.zone,q.m):Math.round(varG(g.zone,q.m)*.3);g.modes.stat('vari')}
 else{res=q.goals.map(([n,f])=>[n,!!f(g,S)]);ok=res.every(r=>r[1]);if(ok&&S.dc?.d!=q.d){first=true;gold=dayG(S);S.dc={d:q.d,n:streak(S)+1};g.modes.stat('daily')}}
 S.gold+=gold;g.runGold+=gold;window.PV&&PV.play&&PV.play({w:ok?1:0});g.save();play('win');g.ui.questEnd({q,gold,rec,first,ok,res})}
