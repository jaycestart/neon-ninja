# 네온 닌자
키보드만으로 하는 초고속 3D 닌자 액션. three.js 0.188.

- 실행: `play.html` 더블클릭 (모든 것이 들어 있는 한 파일)
- 고칠 때: `src/*.js` 를 고치고 `node build.mjs`
- 구역 고치기: `src/zones.js` (색, 코스 순서, 보스), 보스 몸체·공격 `src/bosses.js`, 장치 `src/hazards.js`·`src/hazards2.js`
- 모델 다시 뽑기: `node tools/pack.mjs` (`downloads/` 필요)
- 시험: `SK=1 D=0 Z=0 ZE=16 node tools/shot.mjs tools/run.mjs 출력폴더 play.html` (봇 실력·난이도·시작/끝 구역), `HEAD=1 ... tools/fps.mjs` (프레임), `tools/s1~s3.mjs` (화면)
- 캐릭터·동작: Quaternius (CC0) — Universal Animation Library 1·2, Universal Base Characters. three.js: MIT (`vendor/THREE-LICENSE`)
