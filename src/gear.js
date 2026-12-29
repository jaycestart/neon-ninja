// 장비: 무기 일곱 가지, 스킬 열세 가지, 장신구, 옷. 숫자와 모양은 여기 한 곳에서 정한다
import * as THREE from 'three';import {LIB,rim} from './chars.js';import {fuse} from './chars.js';import {MOD,EQ,pk} from './modes.js';import {addLoot} from './loot.js';import {play} from './audio.js';import {makeNinja,Actor} from './chars.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2;
// ---- 무기. L 한 번 휘두르는 시간, m 한 대의 힘, R 파고드는 거리, sp·pw·rg 는 화면에 보여 주는 점수(5점)
const KA=[['Sword_Dash',.2,2],['Sword_Regular_A',.15,1.5],['Sword_Regular_B',.17,1.5],['Sword_Regular_C',.46,1.7]];
export const WEAPONS={
 katana:{n:'카타나',g:0,L:.3,m:1,R:17,sp:4,pw:3,rg:3,at:KA,tip:[.2,1.05],d:'빠르고 고른 무기예요. 네 번째 베기가 특히 아파요.'},
 dual:{n:'쌍검',g:900,L:.24,m:.36,R:15,sp:5,pw:2,rg:2,at:[['Sword_Regular_A',.13,2.2],['Sword_Regular_B',.15,2.2],['Sword_Dash',.25,2.6],['Sword_Regular_C',.5,2.2]],tip:[.18,.8],s:1.9,d:'한 번에 두 번 베고, 벨 때마다 기력이 더 차요. 스킬을 자주 쓰기 좋아요.'},
 spear:{n:'용창',g:1500,L:.34,m:1.2,R:24,sp:3,pw:3,rg:5,at:[['Sword_Dash',.24,1.9],['Punch_Cross',.18,1.9],['Sword_Dash',.24,1.9],['Sword_Attack',.45,2]],tip:[.5,1.6],s:1.8,d:'멀리서 찔러 들어가 지나는 길의 적을 모두 꿰뚫어요. 멀수록 아파요.'},
 fan:{n:'철부채',g:2400,L:.3,m:.86,R:15,sp:4,pw:2,rg:4,at:[['Sword_Regular_B',.15,1.6],['Sword_Regular_A',.13,1.6],['Sword_Regular_B',.15,1.6],['Sword_Regular_C',.46,1.8]],tip:[.1,.7],s:2.2,d:'휘두를 때마다 바람 칼날이 앞으로 날아가 12미터 안의 적을 함께 베요.'},
 scythe:{n:'대낫',g:3400,L:.42,m:1.5,R:16,sp:2,pw:4,rg:4,at:[['Sword_Regular_B',.12,1.15],['Sword_Regular_A',.1,1.1],['Sword_Regular_B',.12,1.15],['Sword_Attack',.4,1.8]],tip:[.6,1.35],s:3.6,d:'둘레의 적을 한꺼번에 베고, 맞은 적마다 체력을 조금 빼앗아요.'},
 chain:{n:'사슬낫',g:4600,L:.34,m:1.25,R:26,sp:3,pw:3,rg:5,at:[['OverhandThrow',.4,2.4],['Sword_Regular_A',.12,1.4],['OverhandThrow',.4,2.4],['Sword_Regular_C',.46,1.7]],tip:[.1,.55],s:2.1,d:'가벼운 적을 내 앞으로 끌어와 잠깐 기절시켜요. 무거운 적에게는 내가 날아가요.'},
 great:{n:'대검',g:6500,L:.6,m:2.75,R:14,sp:1,pw:5,rg:3,at:[['Sword_Attack',.42,1.7],['Sword_Regular_C',.4,1.25],['Sword_Attack',.42,1.7],['Sword_Attack',.38,1.4]],tip:[.3,1.5],s:3,d:'느리지만 한 방이 커요. 방패를 한 번에 부수고 보스의 자세를 빨리 무너뜨려요.'}};
export const WMAX=10,wcost=l=>Math.round(180*(l+1)**1.6/10)*10;
// 강화 5단계와 10단계에서 무기의 특별한 힘이 세진다
export const wk=l=>1+(l>=5?.3:0)+(l>=10?.4:0);
const metal=()=>LIB.metal??=new THREE.MeshStandardMaterial({color:0xcfe4f2,metalness:.9,roughness:.2,emissive:0x1f6fae,emissiveIntensity:.35,side:2}),dark=()=>LIB.darkM??=new THREE.MeshStandardMaterial({color:0x1a1e2a,metalness:.6,roughness:.45}),grip=()=>LIB.gripM??=new THREE.MeshStandardMaterial({color:0x7d0f28,roughness:.8});
const shp=(pts)=>{const s=new THREE.Shape();s.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=4)s.quadraticCurveTo(pts[i],pts[i+1],pts[i+2],pts[i+3]);return s},ext=(s,d)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2);
// 날: 쇠로 된 몸통과 빛나는 가장자리
const blade=(g,pts,edge,E,d=.012,y=0,x=0)=>{const m=new THREE.Mesh(ext(shp(pts),d),metal()),e=new THREE.Mesh(ext(shp(edge),d*.6),E);for(const o of[m,e]){o.position.set(x,y,0);g.add(o)}e.name='edge';m.castShadow=true;return m};
const rod=(g,r,a,b,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,b-a,8),m);o.position.y=(a+b)/2;o.castShadow=true;g.add(o);return o};
const BUILD={
 dual(E){const mk=()=>{const g=new THREE.Group();rod(g,.016,-.08,.12,grip());rod(g,.04,.115,.13,dark());blade(g,[-.022,.13,-.05,.45,.03,.8,.03,.45,.022,.13],[-.03,.13,-.062,.45,.03,.82,-.02,.45,-.015,.13],E);return g};return[mk(),mk()]},
 spear(E){const g=new THREE.Group();rod(g,.017,-.95,1.12,dark());for(const y of[-.93,.3,1.08])rod(g,.026,y,y+.05,grip());blade(g,[0,1.1,.075,1.25,0,1.65,-.075,1.25,0,1.1],[-.012,1.12,-.11,1.25,0,1.7,.11,1.25,.012,1.12,.07,1.25,0,1.6,-.07,1.25,-.012,1.12],E,.016);const t=new THREE.Mesh(new THREE.CylinderGeometry(.03,.012,.16,6),LIB.red);t.position.y=1.02;g.add(t);return[g]},
 fan(E){const g=new THREE.Group(),n=9;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2.3,s=new THREE.Mesh(new THREE.BoxGeometry(.05,.6,.008).translate(0,.36,0),i%2?dark():metal());s.rotation.z=a;s.position.y=.06;s.castShadow=true;g.add(s)}const w=new THREE.Mesh(new THREE.RingGeometry(.3,.6,24,1,Math.PI/2-1.15,2.3),LIB.fanM??=new THREE.MeshStandardMaterial({color:0x8a1836,roughness:.8,side:2}));w.position.set(0,.06,.006);g.add(w);const e=new THREE.Mesh(new THREE.RingGeometry(.6,.665,28,1,Math.PI/2-1.15,2.3),E);e.position.y=.06;e.name='edge';g.add(e);rod(g,.022,-.04,.09,grip());return[g]},
 scythe(E){const g=new THREE.Group();rod(g,.019,-.75,1.3,dark());rod(g,.032,1.18,1.34,grip());blade(g,[.02,1.2,-.55,1.34,-.95,.78,-.5,1.12,.02,1.08],[.0,1.095,-.5,1.12,-.98,.74,-.47,1.04,.0,1.03],E,.018);rod(g,.028,-.78,-.68,grip());return[g]},
 chain(E){const g=new THREE.Group();rod(g,.018,-.12,.3,grip());blade(g,[.02,.24,-.28,.5,-.42,.12,-.24,.34,.02,.16],[-.02,.17,-.24,.33,-.44,.09,-.21,.27,-.02,.12],E,.014);const l=new THREE.Group();for(let i=0;i<9;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.024,.007,5,10),dark());t.position.set(0,-.02-i*.042,0);t.rotation.y=i%2?Math.PI/2:0;l.add(t)}const w=new THREE.Mesh(new THREE.OctahedronGeometry(.055),metal());w.position.y=-.44;l.add(w);return[g,l]},
 great(E){const g=new THREE.Group();rod(g,.021,-.22,.16,grip());const c=new THREE.Mesh(new THREE.BoxGeometry(.3,.06,.06),dark());c.position.y=.18;g.add(c);blade(g,[-.085,.2,-.115,.9,-.02,1.5,.11,1.3,.1,.2],[-.085,.2,-.15,.9,-.02,1.55,-.095,1,-.068,.2],E,.03);const f=new THREE.Mesh(new THREE.BoxGeometry(.02,.8,.034),E);f.name='edge';f.position.set(.03,.75,0);g.add(f);return[g]}};
export const edgeMat=c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3),side:2});
export const makeWeapon=(k,E)=>{const r=BUILD[k](E);r.forEach(g=>{const e=g.children.filter(o=>o.name=='edge');g.children.filter(o=>o.name!='edge').length>1&&fuse(g);e.forEach(o=>g.add(o))});return r};
// 닌자 손에 무기를 쥐여 준다
export function wield(a,k){a.wset??={katana:[a.sword]};if(a.wk==k)return;for(const g of a.wset[a.wk||'katana'])g.removeFromParent();const w=a.wset[k]??=makeWeapon(k,edgeMat(0x4fe0ff));w.forEach((g,i)=>{a.bones[i?'hand_l':'hand_r'].add(g);g.position.set(0,.085,i?.03:.03);g.rotation.set(Math.PI/2,0,0);if(i&&k=='chain')g.rotation.set(0,0,0)});a.sword=w[0];a.wk=k}
export const tintW=(a,c)=>{for(const g of a.wset?a.wset[a.wk||'katana']:[a.sword])g.traverse(o=>{if(o.name=='edge')o.material.color.copy(c).multiplyScalar(3)})};
// ---- 장신구 두 개. k 는 능력 카드와 같은 이름의 힘(소수도 된다)
export const TRINKETS={
 fang:{n:'송곳니 목걸이',d:'공격력 +8%',g:600,k:{atk:.4}},heart:{n:'붉은 심장',d:'최대 체력 +15%',g:600,k:{hp:.6}},feather:{n:'바람 깃털',d:'순간 질주가 17% 빨리 돌아와요',g:900,k:{dash:.5}},lotus:{n:'푸른 연꽃',d:'기력이 40% 빨리 차요',g:1200,k:{focus:.66}},purse:{n:'도깨비 주머니',d:'얻는 골드 +25%',g:1500,k:{greed:.72}},
 eye:{n:'매의 눈',d:'치명타 확률 +8%',g:2200,k:{crit:.67}},shell:{n:'거북 등껍질',d:'받는 피해 -12%',g:2600,k:{guard:1.5}},ember:{n:'잿불 반지',d:'벤 적이 3초 동안 타올라요',g:3200,k:{burn:.6}},spark:{n:'천둥 팔찌',d:'벨 때 25% 확률로 주변 적에게 번개',g:4200,k:{chain:.6}},clock:{n:'멈춘 회중시계',d:'스킬이 15% 빨리 돌아와요',g:5200,k:{cdr:1.5}},
 compass:{n:'두루마리 나침반',d:'숨은 두루마리가 가까우면 방향을 알려 줘요',sc:3,k:{sense:1}},drop:{n:'피의 물방울',d:'적을 처치하면 체력 2% 회복',sc:8,k:{leech:1}},wings:{n:'불사조 깃털',d:'구역마다 한 번 되살아나요',sc:16,k:{revive:1}},medal:{n:'사냥꾼의 훈장',d:'콤보 10마다 피해 +5%, 최대 5번',bt:5,k:{fury:.85}}};
// ---- 옷: 능력과는 상관없다. s 옷감, p 갑옷, t 빛, r 목도리, x 덧붙이는 모양
export const OUTFITS={
 base:{n:'밤도시',g:0,s:0xffffff,p:0x46516e,h:0x2c3448,t:[.2,1.9,2.6],r:0xa80f2c,rim:0x7fe6ff},
 snow:{n:'눈의 나라',g:500,s:0xe8f2ff,sk:3.4,p:0xc8d8ea,h:0xb4c8de,t:[.6,1.6,2.8],r:0x3f78c8,rim:0xffffff},
 monk:{n:'떠돌이 검객',g:900,s:0xffc890,sk:1.5,p:0x5a4030,h:0x3a2a22,t:[2.6,1.3,.3],r:0x3a5a34,rim:0xffc070,x:'kasa'},
 fox:{n:'여우 신령',g:1500,s:0xffb0c8,sk:1.7,p:0xe8e0e8,h:0xf0e6ea,t:[2.8,.5,.9],r:0xe05a1a,rim:0xffb0c8,x:'fox'},
 oni:{n:'붉은 도깨비',g:2200,s:0xff7060,sk:1.5,p:0x5a1420,h:0x7a1a24,t:[3,.8,.15],r:0x1a1a22,rim:0xff6040,x:'horn'},
 jade:{n:'비취 용사',g:3000,s:0x80ffc0,sk:1.3,p:0x2f6a52,h:0x1f4a3c,t:[.4,2.8,1.2],r:0xd8b040,rim:0x80ffc0,x:'crest'},
 gold:{n:'황금 장군',g:6000,s:0xffe0a0,sk:1.2,p:0xc89a30,h:0xa87c20,t:[3,2.1,.5],r:0x5a1a7a,rim:0xffe8a0,x:'crest'},
 void:{n:'그믐달',cl:8,s:0x8080a0,sk:.7,p:0x15151d,h:0x101018,t:[1.7,.5,2.9],r:0x4a1a8a,rim:0xb080ff,x:'wing'},
 star:{n:'별을 벤 자',cl:16,s:0xc0b0ff,sk:1.5,p:0x3c3c7c,h:0x2a2a5e,t:[2.4,2,3],r:0xf0e0ff,rim:0xe0d0ff,x:'halo'}};
const EXTRA={
 kasa(a){const st=new THREE.MeshStandardMaterial({color:0xb58a4a,roughness:.95,side:2});a('Head',new THREE.ConeGeometry(.33,.17,26,1,true),st,0,.27,0);a('Head',new THREE.TorusGeometry(.325,.01,6,28).rotateX(Math.PI/2),LIB.mt.trim,0,.187,0)},
 horn(a){for(const s of[-1,1]){a('Head',new THREE.ConeGeometry(.032,.24,8),LIB.mt.trim,s*.085,.3,.05,.15,0,-s*.45)}},
 fox(a){for(const s of[-1,1]){a('Head',new THREE.ConeGeometry(.06,.17,4),LIB.mt.helm,s*.075,.3,0,0,.78,-s*.28);a('Head',new THREE.ConeGeometry(.03,.1,4),LIB.mt.trim,s*.075,.29,.03,0,.78,-s*.28)}for(let i=0;i<5;i++)a('pelvis',new THREE.SphereGeometry(.075-.004*i,10,8).scale(1,1.1,1.5),i>3?LIB.mt.trim:LIB.mt.helm,Math.sin(i*.6)*.05,.05+i*.075,-.17-i*.1,-.6)},
 crest(a){a('Head',new THREE.TorusGeometry(.13,.012,6,24,Math.PI),LIB.mt.trim,0,.31,.09,0,0,Math.PI,1,1.2,1);a('Head',new THREE.SphereGeometry(.026,10,8),LIB.mt.trim,0,.2,.135)},
 wing(a){for(const s of[-1,1])for(let i=0;i<3;i++)a('spine_03',new THREE.BoxGeometry(.035,.5-.09*i,.014),i==0?LIB.mt.trim:LIB.mt.plate,s*(.16+i*.09),.1-i*.08,-.2,-.25,0,-s*(.65+i*.33))},
 halo(a){a('spine_03',new THREE.TorusGeometry(.27,.012,6,40),LIB.mt.trim,0,.32,-.2);for(let i=0;i<8;i++){const q=i/8*TAU;a('spine_03',new THREE.OctahedronGeometry(.026),LIB.mt.trim,Math.sin(q)*.35,.32+Math.cos(q)*.35,-.2)}}};
export function dress(nin,k){const o=OUTFITS[k]||OUTFITS.base,m=LIB.mt;if(!m||nin.fit==k)return;nin.fit=k;m.suit.color.set(o.s).multiplyScalar(o.sk||1);m.plate.color.set(o.p);for(const s of m.shells)s.color.set(o.p);m.helm.color.set(o.h);m.trim.color.setRGB(...o.t);LIB.tg.value.set(...o.t);m.vis.color.setRGB(...o.t).multiplyScalar(1.6);m.red.color.set(o.r);for(const q of[m.plate,m.helm,...m.shells,m.suit])q.userData.rim.rc.value.set(o.rim);
 for(const e of nin.ex||[])e.removeFromParent();nin.ex=[];if(!o.x)return;
 // 뼈의 처음 자세를 기준으로 붙인다
 const W=LIB.W,B=LIB.hero;EXTRA[o.x]((bone,g,mt,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const b=B.getObjectByName(bone),h=new THREE.Mesh(g,mt),w=W[bone];h.position.set(w.x+x,w.y+y,w.z+z);h.rotation.set(rx,ry,rz);h.scale.set(sx,sy,sz);h.updateMatrixWorld();B.updateMatrixWorld(true);b.attach(h);h.removeFromParent();nin.bones[bone].add(h);h.frustumCulled=false;h.castShadow=false;nin.ex.push(h)})}
// ---- 스킬. 셋을 골라 Q·E·R 에 끼운다
const ic=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
export const SKILLS={
 a:{n:'수리검 폭풍',e:22,cd:3,g:0,d:'앞의 적들에게 수리검을 날려요',i:ic('<path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/><circle cx="12" cy="12" r="1.6"/>')},
 s:{n:'그림자 난무',e:45,cd:9,g:0,d:'주변 적을 순간이동으로 연달아 베어요',i:ic('<path d="M4 20L20 4M4 12l8-8M12 20l8-8"/>')},
 d:{n:'시간 감속',e:40,cd:14,g:0,d:'나만 빼고 세상이 느려져요',i:ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>')},
 m:{n:'초승달 참격',e:28,cd:5,g:400,d:'앞으로 뻗어 나가며 모두 베는 커다란 칼바람',i:ic('<path d="M8 3c9 2 9 16 0 18 4-5 4-13 0-18z"/><path d="M3 12h4M4 8h2M4 16h2"/>')},
 f:{n:'불꽃 고리',e:34,cd:8,g:700,d:'둘레를 태워 4초 동안 불타게 해요',i:ic('<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z"/>')},
 q:{n:'질풍 베기',e:26,cd:6,g:900,d:'바람처럼 내달리며 길 위의 적을 모두 베어요',i:ic('<path d="M3 8h11a3 3 0 10-3-3M3 13h15a3 3 0 11-3 3M3 18h7"/>')},
 b:{n:'수호 방벽',e:32,cd:16,g:1200,d:'10초 동안 공격을 두 번 막아 줘요',i:ic('<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>')},
 t:{n:'벼락',e:40,cd:10,g:1600,d:'주변 적에게 벼락이 떨어져 잠깐 기절해요',i:ic('<path d="M13 2L5 13h6l-1 9 9-12h-6z"/>')},
 h:{n:'기 모으기',e:50,cd:24,g:2000,d:'체력을 회복해요',i:ic('<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/><path d="M12 9v5M9.500 11.500h5"/>')},
 w:{n:'회오리',e:38,cd:11,g:2600,d:'적을 휘감아 끌고 다니는 회오리를 보내요',i:ic('<path d="M4 5h16M6 9h12M8 13h8M10 17h5M12 21h1"/>')},
 i:{n:'서리 폭발',e:42,cd:13,g:3200,d:'주변 적을 얼려요. 보스는 느려져요',i:ic('<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2"/>')},
 k:{n:'검은 구멍',e:48,cd:16,g:4200,d:'적들을 한곳에 모은 뒤 터뜨려요',i:ic('<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 3a9 9 0 019 9M12 21a9 9 0 01-9-9"/>')},
 c:{n:'분신술',e:50,cd:20,g:5500,d:'8초 동안 분신이 함께 싸워요',i:ic('<circle cx="9" cy="7" r="3"/><path d="M4 20c0-5 2-8 5-8s5 3 5 8"/><circle cx="16.500" cy="8" r="2.300" opacity=".6"/><path d="M16 13c3 0 4 3 4 7" opacity=".6"/>')}};
export const ICON={slash:ic('<path d="M5 19L19 5M19 5l-1 4M19 5l-4 1M5 14l5 5M4 20l3-3"/>'),jump:ic('<path d="M12 19V6M6 11l6-6 6 6M6 21h12"/>'),dash:ic('<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>'),duck:ic('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),ult:ic('<path d="M3 21L21 3M12 3l1.500 4M21 12l-4-1.500M8 8l-3-3M19 19l-3-3"/>'),pause:ic('<path d="M8 5v14M16 5v14"/>')};
export const SLOT=['a','s','d'],KEYN=['Q','E','R'];
export const slots=S=>MOD.duel?SLOT:S.sl;
// 스킬 피해: 콤보와 순위 점수에는 들어가지 않는다
export const area=(g,c,R,mul,fn)=>{let n=0;for(const t of g.targets())if(t.hp>0&&t.pos.distanceTo(c)<R+(t.rad||0)){n++;fn?.(t);if(mul)hurt(g,t,mul)}return n};
export const hurt=(g,t,mul)=>{if(!(t.hp>0)||t.duel)return;g.skillHit=1;g.hurtFoe(t,g.atk()*mul*rnd(.93,1.07),mul>1.4);g.skillHit=0;g.fx.spark(t.pos.clone().setY(t.pos.y+1.1*(t.big||1)),10,g.sc,9,3,.35)};
const beam=(g,p,c)=>{g.fx.line(p.clone().setY(p.y+15),p,c,.16,.32,2.4);g.fx.spark(p,22,c,11,7,.45);g.fx.ring(p.clone().setY(p.y+.1),c,3,.35)};
export const CAST={
 m(g,lv,P){const o=P.pos.clone().setY(P.pos.y+1.1),d=g.dir(),hit=new Set;g.nin.play('Sword_Regular_C',{fade:.05,at:.4,speed:1.7,once:true,restart:true});P.lock=.3;P.yaw=Math.atan2(d.x,d.z);const y=P.yaw,p=o.clone();const w=(k,s)=>{const m=g.fx.mesh(g.fx.arcG,g.sc,k,.95,q=>{q.position.copy(p);q.scale.setScalar(s)});m.quaternion.setFromAxisAngle(V(0,1,0),y-Math.PI/2).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2))};w(2.6,4.4);w(1.4,5.2);
  g.fields.push({t:.9,up(dt){p.addScaledVector(d,44*dt);for(const t of g.targets())if(!hit.has(t)&&t.hp>0){const q=t.pos.clone().sub(p);q.y=0;if(q.length()<4.2+(t.rad||0)&&Math.abs(t.pos.y+1-p.y)<4){hit.add(t);hurt(g,t,2.3+.4*lv)}}}});play('slash')},
 f(g,lv,P){const c=P.pos.clone(),R=9;g.nin.play('Sword_Regular_C',{fade:.05,at:.4,speed:1.7,once:true,restart:true});P.lock=.25;g.fx.ring(c.clone().setY(c.y+.15),0xff7a20,R*1.1,.6);g.fx.ring(c.clone().setY(c.y+.9),0xffb040,R*.8,.45);for(let i=0;i<14;i++){const a=i/14*TAU;g.fx.spark(c.clone().add(V(Math.sin(a)*3,.4,Math.cos(a)*3)),5,0xff8030,5,5,.7,V(Math.sin(a)*13,0,Math.cos(a)*13))}area(g,c,R,1.3+.25*lv,t=>{t.bn=4;t.bd=g.atk()*(.2+.05*lv)});play('slam')},
 q(g,lv,P){const f=g.dir();P.dash=.42;P.dcd=Math.max(P.dcd,.3);P.cutS=new Set;P.cutM=1.9+.35*lv;P.inv=Math.max(P.inv,.6);P.vel.x=f.x*56;P.vel.z=f.z*56;P.yaw=Math.atan2(f.x,f.z);if(P.vel.y<2)P.vel.y=2;g.nin.play('Sword_Dash',{fade:.05,at:.2,speed:1.5,once:true,restart:true});P.lock=.4;const a=P.pos.clone().setY(P.pos.y+1);g.fx.line(a,a.clone().addScaledVector(f,20),g.sc,.3,.4,1.4)},
 b(g,lv,P){P.sh=2+(lv>2?1:0);P.sht=10;g.fx.ring(P.pos.clone().setY(P.pos.y+1),0xffe08a,3.4,.5,false);play('parry')},
 t(g,lv,P){const L=g.near2(28,5+lv);if(!L.length)return'주변에 적이 없어요';L.forEach((t,i)=>g.fields.push({t:.06+i*.07,end(){if(!(t.hp>0))return;beam(g,t.pos.clone(),0x9fd8ff);if(!t.boss&&!t.mid)t.stun=Math.max(t.stun||0,1.2);hurt(g,t,1.7+.3*lv);if(i%3==0)play('slam')}}));g.nin.play('Spell_Simple_Shoot',{fade:.05,speed:1.2,once:true,restart:true});P.lock=.25},
 h(g,lv,P){const h=g.hpM()*(.24+.04*lv);P.hp=Math.min(g.hpM(),P.hp+h);g.ui.pop(P.pos.clone().setY(P.pos.y+2),'+'+Math.round(h),'heal');for(let i=0;i<3;i++)g.fx.ring(P.pos.clone().setY(P.pos.y+.2+i*.7),0x6dffa8,2.6-i*.4,.6+i*.1);play('level')},
 w(g,lv,P){const p=P.pos.clone(),f=g.dir();let k=0,a=0;p.addScaledVector(f,3);g.fields.push({t:3.4+.3*lv,up(dt){const t=g.near2(22,1,p)[0];if(t){const d=t.pos.clone().sub(p).setY(0);if(d.length()>1)p.addScaledVector(d.normalize(),10*dt);p.y+=(t.pos.y-p.y)*Math.min(1,dt*4)}else p.addScaledVector(f,10*dt);a+=dt*16;if((k-=dt)<=0){k=.28;area(g,p,4.6,.42+.07*lv);for(let i=0;i<4;i++)g.fx.ring(p.clone().add(V(Math.sin(a+i)*.4,.3+i*1.1,Math.cos(a+i)*.4)),g.sc,1.2+i*.75,.34)}g.fx.spark(p.clone().add(V(Math.sin(a)*2,.5+Math.random()*3,Math.cos(a)*2)),2,0xbfeaff,4,6,.4);for(const q of g.foesUp)if(!q.hard&&!q.mid&&q.pos.distanceTo(p)<7)q.pos.lerp(p,Math.min(1,dt*2.2))}});play('boost')},
 i(g,lv,P){const c=P.pos.clone(),R=13;g.fx.ring(c.clone().setY(c.y+.15),0x9fe8ff,R,.7);g.fx.ring(c.clone().setY(c.y+1),0xffffff,R*.7,.5);area(g,c,R,.8+.15*lv,t=>{t.frz=(t.boss||t.mid?1.6:2.6)+.2*lv;g.fx.debris(t.pos.clone().setY(t.pos.y+.6),5,0x9fdcff)});play('parry');play('slam')},
 k(g,lv,P){const t=g.near2(26,1)[0],f=g.dir(),p=t?t.pos.clone():P.pos.clone().addScaledVector(f,9);p.y+=1.3;let k=0;g.fields.push({t:1.7,up(dt){if((k-=dt)<=0){k=.14;g.fx.ring(p.clone(),0xb070ff,5,.3,false);const a=rnd(0,TAU);g.fx.line(p.clone().add(V(Math.sin(a)*8,rnd(-1,3),Math.cos(a)*8)),p,0xb070ff,.05,.2,2)}for(const q of g.foesUp)if(!q.hard&&!q.mid&&q.pos.distanceTo(p)<13){const y=q.pos.y;q.pos.lerp(p,Math.min(1,dt*4));q.pos.y=y;q.stun=Math.max(q.stun||0,.2)}},end(){g.fx.ring(p,0xffffff,9,.45,false);g.fx.spark(p,60,0xb070ff,20,4,.6);area(g,p,7,2.5+.45*lv);g.shake=.5;play('kill');play('slam')}});play('skill')},
 c(g,lv,P){const a=g.clone??=makeClone(g.scene);wield(a,g.W.id);tintW(a,g.sc);g.scene.add(a.root);const p=P.pos.clone();let k=.2,yw=P.yaw;a.play('Sword_Idle',{fade:0,restart:true});g.fx.ring(p.clone().setY(p.y+1),g.sc,3,.4,false);const F={k:'clone',t:8+lv,up(dt){if((k-=dt)<=0){const t=g.near2(24,1)[0];if(t){k=.42;const o=p.clone(),b=rnd(0,TAU),r=(t.rad||.4)+1.2;p.set(t.pos.x+Math.sin(b)*r,t.boss?g.c.boss.y:t.pos.y-(t.fly||0),t.pos.z+Math.cos(b)*r);yw=Math.atan2(t.pos.x-p.x,t.pos.z-p.z);g.fx.line(o.setY(o.y+1),p.clone().setY(p.y+1),g.sc,.1,.25,1);a.play(['Sword_Regular_A','Sword_Regular_B'][Math.random()*2|0],{fade:.04,at:.12,speed:1.5,once:true,restart:true});g.fx.arc(p.clone().setY(p.y+1.1),yw,rnd(-.6,.6),g.sc,2.2);hurt(g,t,.7+.14*lv)}else{k=.15;const q=P.pos.clone().add(V(Math.cos(P.yaw)*1.6,0,-Math.sin(P.yaw)*1.6));p.copy(q);yw=P.yaw;const s=Math.hypot(P.vel.x,P.vel.z);a.play(s>9?'Sprint_Loop':'Sword_Idle',{fade:.1,speed:1.4})}}if(!g.near2(24,1).length){p.lerp(P.pos.clone().add(V(Math.cos(P.yaw)*1.6,0,-Math.sin(P.yaw)*1.6)),Math.min(1,dt*14));yw=P.yaw}a.root.position.copy(p);a.root.rotation.y=yw;a.update(dt)},end(){a.root.removeFromParent();g.fx.ring(p.clone().setY(p.y+1),g.sc,3,.4,false)}};g.fields=g.fields.filter(q=>q.k!='clone'||(q.end(),false));g.fields.push(F);play('skill')}};
export function makeClone(scene){const a=new Actor(LIB.hero),m=rim(new THREE.MeshStandardMaterial({color:0x1a2c60,roughness:.5,transparent:true,opacity:.62,depthWrite:true}),0x39dcff,2.6,1.7);a.model.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=false}});a.sword=LIB.sword();a.bones.hand_r.add(a.sword);a.sword.position.set(0,.085,.03);a.sword.rotation.set(Math.PI/2,0,0);return a}
// 장신구의 힘을 한데 모은다
export const equip=S=>{EQ.k={};for(const t of S.tk||[])if(TRINKETS[t])for(const[k,v]of Object.entries(TRINKETS[t].k))EQ.k[k]=(EQ.k[k]||0)+v;addLoot(S,EQ.k)};
export const scN=S=>(S.sc||[]).length,btN=S=>Object.keys(S.bt||{}).length,clN=S=>S.cl.filter(x=>x>0).length;
// 살 수 있나, 얻었나
export const tkOwn=(S,k)=>{const t=TRINKETS[k];return t.sc?scN(S)>=t.sc:t.bt?btN(S)>=t.bt:S.to.includes(k)},ofOwn=(S,k)=>{const o=OUTFITS[k];return o.cl?clN(S)>=o.cl:!o.g||S.oo.includes(k)};
