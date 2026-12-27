// 휴대폰·태블릿 조작: 왼쪽 떠다니는 조이스틱, 오른쪽 엄지 단추, 빈 곳을 밀면 시점. 키보드를 누르면 사라지고 화면을 만지면 나타난다
import {ICON} from './gear.js';
// 휴대폰·태블릿인가(아이패드는 맥이라고 알려 준다). 노트북은 화면을 처음 만질 때 단추가 나온다
export const MOB=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const $=s=>document.querySelector(s);
// 안내 글의 자판 이름을 단추 이름으로 바꾼다
const W=[[/W 달리기 · Shift 순간 질주/g,'왼쪽 화면을 밀면 달려요 · 질주 단추'],[/Space 점프/g,'점프 단추'],[/F 베기/g,'베기 단추'],[/총알은 C로 웅크려 피해요 · Shift는 잠깐 무적/g,'총알은 숙이면 피해요 · 질주하는 동안은 무적'],[/Q · E · R 스킬/g,'동그란 스킬 단추를 써 봐요'],[/벽에서 Space/g,'벽에서 점프'],[/달리면서 C/g,'달리면서 숙이기'],[/A · D로/g,'왼쪽 손가락으로'],[/D나 W로/g,'앞으로 밀어'],[/Shift가/g,'질주가'],[/Space를/g,'점프를'],[/Space 세 번/g,'점프 세 번'],[/Space로/g,'점프로'],[/C를 누른 채로/g,'숙이기를 누른 채로'],[/높으면 C로 숙여요/g,'높으면 숙여요'],[/높으면 C$/g,'높으면 숙이기'],[/푸른 광선은 C!/g,'푸른 광선은 숙이기!'],[/C로/g,'숙이기로']];
export const T={on:false,tx(s){if(!T.on||!s)return s;for(const[a,b]of W)s=s.replace(a,b);return s}};
const B=[['slash','베기','z'],['jump','점프','jump'],['dash','질주','c'],['duck','숙이기','duck']];
export function touch(g,ui,initAudio){const pad=document.createElement('div');pad.id='pad';pad.innerHTML=`<div id="stick"><i></i></div>${B.map(([k,n])=>`<div class="pb p-${k}" data-k="${k}">${ICON[k]}<span>${n}</span></div>`).join('')}<div class="pb p-pause" data-k="pause">${ICON.pause}</div>`;document.body.insertBefore(pad,$('#menu'));
 const rot=document.createElement('div');rot.id='rot';rot.innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="21" y="8" width="22" height="40" rx="4"/><path d="M10 40c0 9 6 15 15 15M25 55l-5-4M25 55l-5 4"/></svg><b>가로로 돌려 주세요</b><span>옆으로 눕히면 길이 훨씬 잘 보여요</span><button>세로로 그냥 하기</button>';document.body.append(rot);let ok=false;rot.querySelector('button').onclick=()=>{ok=true};
 const st=$('#stick'),kn=st.firstChild,ptr=new Map;let sid=null,bx=0,by=0;const R=()=>Math.min(58,innerHeight*.15);
 const set=on=>{if(T.on==on)return;T.on=on;g.touch=on;document.body.classList.toggle('touch',on);if(!on)drop(true);ui.retext?.()};T.set=set;
 const drop=all=>{ptr.clear();sid=null;g.stick=null;g.hold=false;if(T.on||all)g.keys={};/* 키보드는 누른 채 카드를 골라도 계속 달린다 */st.classList.remove('on');pad.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));document.querySelectorAll('.sk.dn').forEach(e=>e.classList.remove('dn'))};T.drop=drop;
 const move=e=>{const m=R(),x=e.clientX-bx,y=e.clientY-by,l=Math.hypot(x,y);if(l>m*1.35){const k=1-m*1.35/l;bx+=x*k;by+=y*k;st.style.left=bx+'px';st.style.top=by+'px'}const q=Math.min(1,l/m),a=Math.atan2(y,x);kn.style.transform=`translate(${Math.cos(a)*q*m}px,${Math.sin(a)*q*m}px)`;g.stick=l<m*.18?null:{x:Math.cos(a)*q,y:-Math.sin(a)*q}};
 addEventListener('pointerdown',e=>{if(e.pointerType!='touch'&&e.pointerType!='pen')return;set(true)},true);
 const down=e=>{if(!T.on)return;e.preventDefault();initAudio();const b=e.target.closest('.pb,.sk');if(b){const k=b.dataset.k;if(k=='pause'){ui.pause();return}b.classList.add('dn');if(b.classList.contains('sk'))g.press(k);else{g.press(B.find(q=>q[0]==k)[2]);if(k=='slash')g.hold=true;if(k=='jump')g.keys.jump=true;if(k=='duck')g.keys.duck=true}ptr.set(e.pointerId,{b,k});return}
  if(e.clientX<innerWidth*.46&&sid==null){sid=e.pointerId;bx=e.clientX;by=e.clientY;st.style.left=bx+'px';st.style.top=by+'px';kn.style.transform='';st.classList.add('on');ptr.set(sid,{s:1})}else ptr.set(e.pointerId,{l:1,x:e.clientX,y:e.clientY})};
 pad.addEventListener('pointerdown',down);$('#skills').addEventListener('pointerdown',down);
 addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId);if(!q)return;if(q.s)move(e);else if(q.l){const dx=e.clientX-q.x;q.x=e.clientX;const a=-dx*.0062;if(g.free3)g.camY+=a;else g.lk=Math.max(-1.3,Math.min(1.3,g.lk+a));g.lookT=.9}});
 const up=e=>{const q=ptr.get(e.pointerId);if(!q)return;ptr.delete(e.pointerId);if(q.s){sid=null;g.stick=null;st.classList.remove('on')}if(q.b){q.b.classList.remove('dn');if(q.k=='slash')g.hold=false;if(q.k=='jump')g.keys.jump=false;if(q.k=='duck')g.keys.duck=false}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 // 조이스틱을 쥔 채 다른 손가락으로 메뉴를 눌러도 되게 한다(둘째 손가락에는 브라우저가 click 을 주지 않는다)
 let mx=0,my=0;const mn=$('#menu');mn.addEventListener('pointerdown',e=>{if(!e.isPrimary){mx=e.clientX;my=e.clientY}});mn.addEventListener('pointerup',e=>{if(!e.isPrimary&&Math.hypot(e.clientX-mx,e.clientY-my)<14){const q=e.target.closest('.it,button');q?.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:e.clientX,clientY:e.clientY}))}});
 // 화면이 밀리거나 커지는 것을 막는다. 메뉴의 긴 목록은 밀 수 있다
 for(const n of['touchmove','gesturestart'])document.addEventListener(n,e=>{if(!e.target.closest?.('.box'))e.preventDefault()},{passive:false});document.addEventListener('contextmenu',e=>T.on&&e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
 let fs=0;T.full=()=>{if(!T.on||fs++||Math.min(innerWidth,innerHeight)>560||document.fullscreenElement)return;try{document.documentElement.requestFullscreen?.({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{})}catch{}};
 T.halt=()=>{const p=T.on&&!ok&&g.mode=='play'&&innerHeight>innerWidth*1.15&&!g.modes.m?.net;rot.classList.toggle('on',p);pad.classList.toggle('show',T.on&&g.mode=='play'&&!ui.items);if(g.mode!='play'&&ptr.size&&(ui.items||g.mode=='dead'))drop();return p};
 if(MOB)set(true)}
