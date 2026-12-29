// 떨어지는 장비(등급·옵션·세트·전설 힘)와 매번 새로 짜이는 균열 던전. 숫자는 여기 한 곳에서 정한다
import {ZONES} from './zones.js';import {MIDS} from './foes2.js';
const pick=(a,r=Math.random)=>a[r()*a.length|0],cl=(v,a,b)=>Math.min(b,Math.max(a,v));
export const RAR=[{n:'일반',c:'#c3cad8',h:0xc3cad8,k:.7,o:1,s:1},{n:'고급',c:'#62e08a',h:0x62e08a,k:.85,o:2,s:3},{n:'희귀',c:'#5ab4ff',h:0x5ab4ff,k:1,o:3,s:8},{n:'영웅',c:'#c58aff',h:0xb060ff,k:1.2,o:4,s:20},{n:'전설',c:'#ffa53a',h:0xff9020,k:1.4,o:4,s:50}];
export const SLOTS=[['투구','hp'],['어깨 갑옷','atk'],['장갑','atk'],['허리띠','hp'],['신발','guard'],['반지','atk']];
// 옵션: u 는 능력 하나(pk 1)에 해당하는 퍼센트, b+g*레벨 이 기본값, w 는 전투력 셈
export const OPT={atk:{n:'공격력',u:20,b:3,g:.34,w:1},hp:{n:'최대 체력',u:25,b:4,g:.42,w:.6},crit:{n:'치명타 확률',u:12,b:1.5,g:.05,w:3},guard:{n:'받는 피해 감소',u:8,b:1.5,g:.05,w:2.6},bd:{n:'보스에게 주는 피해',u:100,b:4,g:.36,w:.6},cdr:{n:'스킬 대기 감소',u:10,b:2,g:.06,w:1.8},dash:{n:'질주 대기 감소',u:30,b:4,g:.12,w:.6},focus:{n:'기력 회복',u:60,b:6,g:.35,w:.4},leech:{n:'처치하면 체력 회복',u:2,b:.3,g:.012,w:7},greed:{n:'얻는 골드',u:35,b:5,g:.35,w:.25},xp:{n:'얻는 경험치',u:100,b:5,g:.35,w:.2},luck:{n:'장비 발견',u:100,b:5,g:.3,w:.3}};
const CAP={crit:3,guard:4.5,cdr:4,dash:3,leech:2.5,luck:1.5};
// 전설 장비에만 붙는 힘
export const LEG={chain:['뇌신의','벨 때 25% 확률로 주변 적에게 번개가 튀어요',1],boom:['화산의','처치한 적이 터져 주변에 피해를 줘요',1.2],burn:['업화의','벤 적이 3초 동안 크게 타올라요',2],cut:['섬광의','순간 질주로 스친 적을 베요',2],star:['백화의','수리검 폭풍의 수리검이 6개 늘어요',2],flurry:['환영의','그림자 난무의 피해가 80% 늘어요',2],time:['영원의','시간 감속이 4초 길어져요',2],fury:['수라의','콤보 10마다 피해가 9% 늘어요. 최대 5번',1.5],frost:['설녀의','적이 모두 24% 느려져요',2],leech:['흡혈귀의','적을 처치하면 체력을 2% 회복해요',1],revive:['불사조의','한 판에 한 번 되살아나요',1]};
export const SETS={wind:{n:'질풍',2:['질주가 30% 빨리 돌아와요',{dash:1}],4:['질주로 스친 적을 크게 베어요',{cut:3}]},fire:{n:'화염',2:['벤 적이 타올라요',{burn:1.5}],4:['처치한 적이 폭발해요',{boom:1.5}]},bolt:{n:'천둥',2:['치명타 확률 +9%',{crit:.75}],4:['벨 때 주변 적에게 번개가 튀어요',{chain:1.5}]},shade:{n:'그림자',2:['스킬이 15% 빨리 돌아와요',{cdr:1.5}],4:['수리검 +6개, 난무 피해 +80%',{star:2,flurry:2}]},stone:{n:'바위',2:['최대 체력 +20%',{hp:.8}],4:['받는 피해 -16%',{guard:2}]}};
export const newLoot=()=>({eq:[null,null,null,null,null,null],bag:[],sh:0,n:0,rf:0,pt:0,sd:1+(Math.random()*1e9|0)});
export const inv=S=>S.it??=newLoot();
export const BAG=48,EMAX=10;
const val=(k,l,r,q)=>+((OPT[k].b+OPT[k].g*l)*RAR[r].k*q).toFixed(k=='leech'?2:1);
export const roll=(l,r,s)=>{l=Math.max(1,Math.round(l));s??=Math.random()*6|0;const m=SLOTS[s][1],o=[[m,val(m,l,r,1.5)]],L=Object.keys(OPT).filter(k=>k!=m);while(o.length<=RAR[r].o){const k=L.splice(Math.random()*L.length|0,1)[0];o.push([k,val(k,l,r,.8+Math.random()*.4)])}const it={s,r,l,o,e:0};if(r==4)it.p=pick(Object.keys(LEG));else if(r==3||r==2&&Math.random()<.3)it.t=pick(Object.keys(SETS));return it};
export const nameOf=i=>(i.p?LEG[i.p][0]:i.t?SETS[i.t].n+'의':['낡은','단단한','날카로운','용맹한','전설의'][i.r])+' '+SLOTS[i.s][0]+(i.e?` +${i.e}`:'');
export const ev=(i,v)=>v*(1+.06*(i.e||0));
export const power=i=>i?Math.round(10*(i.o.reduce((a,[k,v])=>a+ev(i,v)*OPT[k].w,0)+(i.p?18:0)+(i.t?6:0))):0;
export const total=S=>inv(S).eq.reduce((a,i)=>a+power(i),0);
export const setN=S=>{const n={};for(const i of inv(S).eq)if(i?.t)n[i.t]=(n[i.t]||0)+1;return n};
// 낀 장비의 힘을 능력치에 더한다
export const addLoot=(S,K)=>{const q={};for(const i of inv(S).eq)if(i)for(const[k,v]of i.o)q[k]=(q[k]||0)+ev(i,v)/OPT[k].u;for(const k in q)K[k]=(K[k]||0)+Math.min(CAP[k]||1e9,q[k]);const add=o=>{for(const k in o)K[k]=(K[k]||0)+o[k]};const seen={};for(const i of inv(S).eq)if(i?.p&&!seen[i.p]){seen[i.p]=1;add({[i.p]:LEG[i.p][2]})}const n=setN(S);for(const t in n)for(const c of[2,4])if(n[t]>=c)add(SETS[t][c][1])};
const W=[[62,28,8,1.7,.3],[34,40,19,5.6,1.4],[8,42,34,12.5,3.500]];
// 떨어질 등급: 출처(0 보통 적, 1 정예, 2 보스)와 균열 단계에 따라. 80개째까지 전설이 안 나오면 하나를 준다
export const rar=(S,src,L=0,min=0,luck=0)=>{const I=inv(S),b=(1+L/25)*(1+luck),w=W[src].map((v,i)=>i<min?0:v*(i>2?b:i==2?Math.sqrt(b):1));let x=Math.random()*w.reduce((a,c)=>a+c,0),r=0;while(r<4&&(x-=w[r])>=0)r++;I.pt++;if(I.pt>=80)r=4;if(r==4)I.pt=0;return r};
export const shards=i=>Math.round(RAR[i.r].s*(1+i.l/20)*(1+.25*(i.e||0)));
export const salv=(S,i)=>{const I=inv(S),k=I.bag.indexOf(i);if(k<0)return 0;I.bag.splice(k,1);const n=shards(i);I.sh+=n;return n};
export const give=(S,it)=>{const I=inv(S);I.n++;I.bag.push(it);let cut=0;while(I.bag.length>BAG){const w=I.bag.filter(q=>q!==it).sort((a,b)=>power(a)-power(b))[0];salv(S,w);cut++}return cut};
export const better=(S,i)=>power(i)>power(inv(S).eq[i.s]);
export const wear=(S,i)=>{const I=inv(S),k=I.bag.indexOf(i);if(k<0)return;const o=I.eq[i.s];I.bag.splice(k,1);if(o)I.bag.push(o);I.eq[i.s]=i};
export const best=S=>{let n=0;for(let s=0;s<6;s++){const b=inv(S).bag.filter(i=>i.s==s).sort((a,c)=>power(c)-power(a))[0];if(b&&better(S,b)){wear(S,b);n++}}return n};
export const ups=S=>{const q=new Set;for(const i of inv(S).bag)if(better(S,i))q.add(i.s);return q.size};
export const eCost=i=>Math.round((i.r+1)*3*(1+(i.e||0))*(1+i.l/40)),rCost=i=>Math.round((i.r+1)*6*(1+i.l/40));
export const reroll=(i,n)=>{const has=i.o.map(o=>o[0]),k=pick(Object.keys(OPT).filter(k=>!has.includes(k)));i.o[n]=[k,val(k,i.l,i.r,.85+Math.random()*.4)]};
export const optTx=(i,[k,v])=>`${OPT[k].n} ${k=='guard'||k=='cdr'||k=='dash'?'':'+'}${+ev(i,v).toFixed(k=='leech'?2:1)}%`;
// ---- 정예: 앞에 붙는 성질
export const AFX={fast:'날쌘',tough:'단단한',boom:'폭발하는',split:'갈라지는'},AK=Object.keys(AFX),ELOK=['blade','gun','sin','heavy','hound','shield','bomber','lancer','phantom'];
export const elite=(f,r=Math.random)=>{f.el=1;f.af=pick(AK,r);return f};
// ---- 균열
export const RW=[{n:'빛나는 균열',d:'높은 등급이 잘 나와요',luck:.8},{n:'황금 균열',d:'골드가 두 배예요',gold:2},{n:'조각 균열',d:'강화 조각을 넉넉히 받아요',sh:1},...SLOTS.map(([n],s)=>({n:n+' 균열',d:n+` 장비가 하나 더 나와요`,s}))];
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const BASE=ZONES.map((_,i)=>i).filter(i=>!ZONES[i].train);
// A 는 그 단계에서 기대하는 공격력(봇으로 잰 값). 적과 보스의 체력은 여기에 맞춘다. 25단계부터는 조금씩 더 버거워진다
const A=L=>(35+10*L+1.25*L*L)*1.03**Math.max(0,L-25),up1=L=>Math.min(1,(L-1)/13);
export const riftD=L=>({hp:A(L)/(46-16*up1(L)),boss:A(L)*(50+150*up1(L)),dm:(1.1+.14*(L-1))*1.025**(L-1),g:1+.22*(L-1)});
export const doors=(S,L)=>{const r=rng(inv(S).sd+L*7919),Z=[...BASE],Bz=ZONES.map((_,i)=>i),R=RW.map((_,i)=>i),o=[];for(let i=0;i<3;i++){const z=Z.splice(r()*Z.length|0,1)[0],b=Bz.splice(r()*Bz.length|0,1)[0],w=R.splice(r()*R.length|0,1)[0];const m=L>2&&r()<.55?pick(['dark','twice','poison','rush'],r):'';o.push({k:'rift',L,z,bz:b,m,w,seed:r()*1e9|0})}return o};
// 코스: 열여섯 구역의 조각을 뒤섞는다
export function riftZone(q){const r=rng(q.seed),L=q.L,B=ZONES[q.z],n=(a,b)=>a+(r()*(b-a+1)|0),T=['blade','blade','gun','sin'];if(L>1)T.push('drone','hound');if(L>3)T.push('shield','bomber');if(L>5)T.push('lancer','mite','phantom');if(L>8)T.push('turret','healer');
 const f=(p,t)=>`${t||pick(T,r)}:${n(-3,3)}:${p}`,P={
 cars:()=>['cars',n(8,12)*13,f(.4)],rail:()=>['rail',n(13,18)*10,pick([-14,12,16],r),n(8,15),n(5,15)],stairs:()=>['stairs',n(4,6),1.6],walls:()=>['walls',n(1,3)],laser:()=>['laser',n(6,8)*10,pick(['l h l','h l','h l h'],r),f(.66)],crumble:()=>['crumble',n(6,9)],snake:()=>['snake',n(5,7),f(.6)],wind:()=>['wind',n(9,12)*10,f(.6)],chase:()=>['chase',n(4,6)],slalom:()=>['slalom',n(13,18)*10,-n(38,50),f(.6)],drops:()=>['drops',n(7,10)*10,f(.8)],floes:()=>['floes',n(4,6)],press:()=>['press',n(3,5)],belt:()=>['belt',n(11,14)*10,-7,f(.6)],rise:()=>['rise',n(7,10)],fire:()=>['fire',n(4,6)],glide:()=>['glide',n(4,6)],jpad:()=>['jpad',n(2,4)],phase:()=>['phase',n(5,8)],spin:()=>['spin',n(3,5)],tunnel:()=>['tunnel',30],tlaser:()=>['tlaser',72,4,f(.5)],steps:()=>['steps',n(5,8)*10,n(8,14),f(.5)+' '+f(.75)],bridge:()=>['bridge',n(4,6)],logs:()=>['logs',n(11,16)*10,'',pick(['log','wave','candy'],r)],darts:()=>['darts',n(6,9)],pends:()=>['pends',n(3,5),'',pick(['','boat'],r)],lifts:()=>['lifts',n(4,6)],climb:()=>['climb',n(6,9)],wheel:()=>['wheel',n(4,6)],bounce:()=>['bounce',n(5,7)],spikes:()=>['spikes',n(6,9)],sweep:()=>['sweep',n(4,6)],ships:()=>['ships',n(4,5)],books:()=>['books',n(6,9)],portals:()=>['portals',2],holes:()=>['holes',n(11,14)*10]};
 const K=Object.keys(P),ob=()=>P[K.splice(r()*K.length|0,1)[0]](),gate=i=>{const w=n(23,28),c=Math.min(7,3+(L/4|0)+(i>1?1:0)),a=[];for(let k=0;k<c;k++)a.push(`${i&&k==0||L>7&&k==1?pick(ELOK,r)+'!':L>2&&r()<.16?'heavy':pick(T,r)}:${Math.round((k/(c-1)-.5)*(w-9))}:${(.45+.4*r()).toFixed(2)}`);return['gate',n(54,64),w,a.join(' ')]};
 const seg=[['start'],ob(),gate(0),ob(),ob(),gate(1),ob(),...(L>4?[ob()]:[]),gate(2)],b=ZONES[q.bz].boss;
 return{...B,seg,seed:q.seed%9973,glide:B.glide||seg.some(s=>s[0]=='glide')?1:0,ice:B.ice&&seg.some(s=>s[0]=='slalom')?1:B.ice,boss:{...b,hp:riftD(L).boss},mid:L>3&&r()<.45?pick(MIDS,r):null}}
