// 포털 배너와 카드 그림
export default async({ev,shot,wait})=>{await wait(1200);await ev("NN.ui.close();for(const q of['#menu','#hud'])document.querySelector(q).style.display='none'");await wait(300);await shot('hero')}
