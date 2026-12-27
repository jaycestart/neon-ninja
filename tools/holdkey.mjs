// 진짜 키 입력: W 를 누른 채 탑의 카드를 골라도 계속 달리고, 떼면 멈춘다
export default async({ev,cmd,wait})=>{const key=(type,code,key,vk)=>cmd('Input.dispatchKeyEvent',{type,code,key,windowsVirtualKeyCode:vk});await ev(`localStorage.clear();NN.hold=true;NN.ui.close();NN.g.modes.tower(1);for(let i=0;i<30;i++)NN.step(1/60);0`);
 const run=()=>ev(`(()=>{const g=NN.g,P=g.P;for(const f of g.foes)f.pos&&f.act&&(f.pos.x=99);const a=P.pos.clone();P.inv=9;for(let i=0;i<20;i++)NN.step(1/60);return +P.pos.distanceTo(a).toFixed(2)})()`),say=(n,ok,x)=>console.log(n,ok?'통과':'실패',x);
 await key('keyDown','KeyW','w',87);say('W 누르면 달림',await run()>1,'');await ev(`NN.g.modes.reward();NN.ui.lockT=0`);say('카드 창 열림',await ev('!!NN.ui.cardOn'),'');await ev('NN.ui.items[0].f()');const b=await run();say('누른 채 카드를 골라도 달림',b>1&&await ev('!!NN.g.keys.up'),b);
 await key('keyUp','KeyW','w',87);await run();await run();const c=await run();say('떼면 멈춤',!await ev('!!NN.g.keys.up')&&c<.6,c)}
