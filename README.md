# 네온 닌자
키보드만으로 하는 초고속 3D 닌자 액션. three.js 0.188.

- 실행: `play.html` 더블클릭 (모든 것이 들어 있는 한 파일)
- 고칠 때: `src/*.js` 를 고치고 `node build.mjs`
- 구역 고치기: `src/zones.js` (색, 코스 순서, 보스), 보스 몸체·공격 `src/bosses.js`, 장치 `src/hazards.js`·`src/hazards2.js`
- 모델 다시 뽑기: `node tools/pack.mjs` (`downloads/` 필요)
- 시험: `SK=1 D=0 Z=0 ZE=16 node tools/shot.mjs tools/run.mjs 출력폴더 play.html` (봇 실력·난이도·시작/끝 구역), `HEAD=1 ... tools/fps.mjs` (프레임), `tools/s1~s3.mjs` (화면)
- 캐릭터·동작: Quaternius (CC0) — Universal Animation Library 1·2, Universal Base Characters. three.js: MIT (`vendor/THREE-LICENSE`)
- 새 시험(페이지는 `"index.html?dbg"`): `tools/gear.mjs` (무기·스킬·적 하나씩), `P=mig,scroll|bounty|vari|day ... tools/quest.mjs` (옛 저장·두루마리·현상금·변형·오늘의 도전), `VW=844 VH=390 ... tools/touch.mjs` (진짜 터치로 1구역 완주, `SHOT=1` 이면 메뉴 화면 전부), `NB=1 ... tools/run.mjs` (장비 없이 깨지는지) `tools/holdkey.mjs` 는 진짜 키 입력으로 누른 채 카드를 골라도 계속 달리는지 본다.
- 숫자는 한곳에: 무기·스킬·장신구·옷은 `src/gear.js`, 새 적과 중간 보스는 `src/foes2.js`, 별 조건·두루마리·대화·현상금·변형·오늘의 도전은 `src/quests.js`, 터치는 `src/touch.js`

- 장비 드롭과 균열 던전은 `src/loot.js` 한 곳에서 정한다. 시험: `tools/loot.mjs`(드롭·코스 180개), `tools/rift.mjs`(봇 완주·보스 시간), `tools/riftui.mjs`(메뉴), `tools/riftfps.mjs`(HEAD=1, 단독).
