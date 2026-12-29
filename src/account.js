// RIFTARC 통합 계정: 레벨, 골드, 장비, 기록을 계정에 저장한다. 로그인 창은 포털의 account.js 가 맡는다. 인터넷이 없으면 조용히 건너뛴다
import {SV,DEF,save,onSave,mig} from './game.js';
const SRC=(/^(jaycestart\.github\.io|localhost|127\.0\.0\.1)$/.test(location.hostname)?'':'https://jaycestart.github.io')+'/riftarc/account.js?v=2';let p=null;
export const account=ui=>p||(p=new Promise((ok,no)=>{const s=document.createElement('script');s.src=SRC;s.onload=ok;s.onerror=()=>{p=null;s.remove();no()};document.head.append(s)}).then(()=>{const PV=window.PV,g=ui.g;
 // 소리와 화질은 기기마다 다르니 계정에 올리지 않는다
 const get=()=>{const{opt,...o}=SV;return JSON.parse(JSON.stringify(o))};let last=JSON.stringify(get());
 const put=d=>{const q={...structuredClone(DEF),...mig(d),opt:SV.opt};for(const k in SV)delete SV[k];Object.assign(SV,q);last=JSON.stringify(get());save();g.loadout();if(ui.atTitle)ui.title(ui.sel-2)};
 const S=PV.sync('neonninja',{name:'네온 닌자',get,set:put,played:d=>d.xp>0||d.lv>1||d.gold>0,sum:d=>`레벨 ${d.lv||1}, 골드 ${(d.gold||0).toLocaleString()}, 깬 구역 ${(d.cl||[]).filter(x=>x>0).length}개`,reset:()=>put({})});
 onSave.f=()=>{const n=JSON.stringify(get());if(n!=last){last=n;S.touch()}};PV.on(()=>{if(ui.atTitle)ui.title(ui.sel-2)});return PV}));
