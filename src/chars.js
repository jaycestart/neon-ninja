// 캐릭터: 받은 몸 모델을 옷 입은 닌자·안드로이드로 바꾸고 동작을 재생한다
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';
export const LIB={clips:{}};
// 어떤 재질이든 깨진 값(NaN·무한대)이 화면에 남아 점처럼 깜빡이지 않게 마지막에 자른다
THREE.ShaderChunk.opaque_fragment+='\ngl_FragColor=clamp(gl_FragColor,0.,60.);\n#ifdef CAP\n{float cd=1./gl_FragCoord.w,cm=max(max(gl_FragColor.r,gl_FragColor.g),gl_FragColor.b),ck=mix(.26,8.,(CAP==2?smoothstep(1.5,5.,cd):pow(smoothstep(2.5,17.,cd),2.)));gl_FragColor.rgb*=min(1.,ck/max(cm,1e-3));if(CAP==2)gl_FragColor.rgb*=smoothstep(1.2,4.6,cd);}\n#endif\n';
export async function loadChars(){const L=new GLTFLoader(),[a,h,d]=await Promise.all(['anims','hero','droid'].map(n=>L.loadAsync(window.ASSETS?.[n]||`assets/${n}.glb`)));
 for(const c of a.animations)LIB.clips[c.name]=c;LIB.hero=h.scene;LIB.droid=d.scene;LIB.hero.updateMatrixWorld(true);LIB.droid.updateMatrixWorld(true);dressHero()}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const rimTime={value:0};
// 가장자리 빛: 어두운 밤에도 윤곽이 또렷하게 보인다
export function rim(m,color=0x35d6ff,power=2.6,amt=.9){const u={rc:{value:new THREE.Color(color)},ra:{value:amt},fl:{value:0}};m.userData.rim=u;
 m.onBeforeCompile=s=>{s.uniforms.rc=u.rc;s.uniforms.ra=u.ra;s.uniforms.fl=u.fl;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 rc;uniform float ra,fl;')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n float rf=pow(1.-saturate(dot(normalize(vViewPosition),normal)),${power.toFixed(1)});totalEmissiveRadiance+=rc*rf*ra*(.45+.55*saturate(normal.y+.4))+vec3(1.)*fl;`)};
 m.customProgramCacheKey=()=>'rim'+power;return m}
function sculpt(mesh,{smooth,push,color}){const g=mesh.geometry,p=g.attributes.position,n=p.count,ix=g.index.array,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,B=mesh.skeleton.bones;
 const key={},w=new Int32Array(n),pos=[],dom=[];for(let i=0;i<n;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join();if(!(k in key)){key[k]=pos.length;pos.push(V().fromBufferAttribute(p,i));let b=0,bw=-1;for(let j=0;j<4;j++){const q=sw.getComponent(i,j);if(q>bw){bw=q;b=si.getComponent(i,j)}}dom.push(B[b].name)}w[i]=key[k]}
 const N=pos.map(()=>new Set());for(let i=0;i<ix.length;i+=3){const a=w[ix[i]],b=w[ix[i+1]],c=w[ix[i+2]];N[a].add(b).add(c);N[b].add(a).add(c);N[c].add(a).add(b)}
 const lam=pos.map((q,i)=>smooth(dom[i],q));let P=pos.map(q=>q.clone());const t=V();
 for(let k=0;k<26;k++)P=P.map((q,i)=>{if(!lam[i])return q;t.set(0,0,0);for(const j of N[i])t.add(P[j]);return q.clone().lerp(t.divideScalar(N[i].size),lam[i])});
 const nor=()=>{const o=P.map(()=>V()),e=V(),f=V();for(let i=0;i<ix.length;i+=3){const a=w[ix[i]],b=w[ix[i+1]],c=w[ix[i+2]];e.subVectors(P[b],P[a]);f.subVectors(P[c],P[a]);e.cross(f);o[a].add(e);o[b].add(e);o[c].add(e)}return o.map(v=>v.normalize())};
 let O=nor();P.forEach((q,i)=>q.addScaledVector(O[i],push(dom[i],pos[i])));O=nor();const col=new Float32Array(n*3),C=new THREE.Color(),no=new Float32Array(n*3);
 for(let i=0;i<n;i++){const j=w[i];p.setXYZ(i,P[j].x,P[j].y,P[j].z);O[j].toArray(no,i*3);C.set(color(dom[j],pos[j],O[j])).toArray(col,i*3)}
 LIB.bind=[...w].map(j=>pos[j]);LIB.dom=[...w].map(j=>dom[j]);g.setAttribute('normal',new THREE.BufferAttribute(no,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));p.needsUpdate=true}
// 같은 뼈에 붙은 같은 재질의 조각을 하나로 합친다: 그리는 횟수가 크게 준다
export function fuse(S){const P=[];S.traverse(o=>P.push(o));for(const p of P){const by=new Map;for(const c of p.children)if(c.isMesh&&!c.isSkinnedMesh&&!c.isInstancedMesh&&!c.children.length&&c.name!='edge'&&c.visible){const l=by.get(c.material)||[];l.push(c);by.set(c.material,l)}
 for(const[m,l]of by){if(l.length<2)continue;const Q=[],N=[];for(const c of l){c.updateMatrix();const g=(c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone()).applyMatrix4(c.matrix);if(!g.attributes.normal)g.computeVertexNormals();if(c.matrix.determinant()<0){const a=g.attributes.position.array,b=g.attributes.normal.array;for(let i=0;i<a.length;i+=9)for(let k=0;k<3;k++){let t=a[i+3+k];a[i+3+k]=a[i+6+k];a[i+6+k]=t;t=b[i+3+k];b[i+3+k]=b[i+6+k];b[i+6+k]=t}}Q.push(g.attributes.position.array);N.push(g.attributes.normal.array);c.removeFromParent()}
  const n=Q.reduce((a,b)=>a+b.length,0),A=new Float32Array(n),B=new Float32Array(n);let o=0;for(let i=0;i<Q.length;i++){A.set(Q[i],o);B.set(N[i],o);o+=Q[i].length}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A,3));g.setAttribute('normal',new THREE.BufferAttribute(B,3));const M=new THREE.Mesh(g,m);M.frustumCulled=false;p.add(M)}}}
const bump=(x,a,b)=>{const t=(x-a)/(b-a);return t<=0||t>=1?0:Math.sin(Math.PI*t)};
function dressHero(){const S=LIB.hero,W={};S.traverse(o=>{if(o.isBone)W[o.name]=o.getWorldPosition(V())});LIB.W=W;const rm=[];let body;
 S.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;const m=o.material.name;if(m=='MI_Hair_1')rm.push(o);else if(m=='MI_Eyes')o.material=new THREE.MeshBasicMaterial({color:new THREE.Color(.5,3.2,4)});else body=o}});rm.forEach(o=>o.removeFromParent());
 const eyeY=W.Head.y+.095,isEye=q=>Math.abs(q.y-LIB.eyeY)<.026&&q.z>LIB.eyeZ-.055;{const e=[];S.traverse(o=>{if(o.isSkinnedMesh&&o!==body){o.visible=false;o.geometry.computeBoundingBox();e.push(o.geometry.boundingBox)}});const c=e[0].getCenter(V());LIB.eyeY=c.y;LIB.eyeZ=c.z}
 const hand=/hand|index|middle|ring|pinky|thumb/,leg=/thigh|calf/;
 sculpt(body,{smooth:(b,q)=>hand.test(b)?.12:b=='Head'?(isEye(q)?0:.5):/foot|ball/.test(b)?.55:.5,
  push:(b,q)=>{if(hand.test(b))return .003;if(b=='Head')return q.y>W.Head.y+.03?-.024:.0;if(/neck/.test(b))return .022;if(/foot|ball/.test(b))return .022;
   if(leg.test(b)||(b=='pelvis'&&q.y<W.pelvis.y+.02))return .016+.052*bump(q.y,.27,1.02);if(/lowerarm/.test(b))return .012;if(/upperarm|clavicle/.test(b))return .014+.016*bump(Math.abs(q.x),.17,.5);return .024},
  color:(b,q)=>{if(b=='Head')return isEye(q)?0x07090d:0x141926;if(hand.test(b))return 0x0c0f16;if(/foot|ball/.test(b))return 0x0b0d13;if(/calf/.test(b)&&q.y<.3)return (Math.floor(q.y*42)%2)?0x2b3346:0x1c2230;if(/lowerarm/.test(b))return 0x1c2230;if(/neck/.test(b))return 0x0d1017;
   if(q.z>0&&q.y>W.spine_02.y&&Math.abs(q.x)<(q.y-W.spine_02.y)*.33)return 0x0c0f17;return leg.test(b)?0x171d2c:0x1b2234}});
 body.material=rim(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:.05}),0x4fb8ff,3,.8);body.material.name='suit';
 const plate=rim(new THREE.MeshStandardMaterial({color:0x46516e,roughness:.36,metalness:.6,side:THREE.DoubleSide}),0x7fe6ff,3.6,.4),trimM=new THREE.MeshBasicMaterial({color:new THREE.Color(.25,2.3,3)}),red=rim(new THREE.MeshStandardMaterial({color:0xa80f2c,roughness:.85,side:THREE.DoubleSide}),0xff5577,3,.25);LIB.red=red;LIB.mt={suit:body.material,plate,trim:trimM,red,shells:[]};LIB.tg={value:V(.2,1.9,2.6)};
 const put=(geo,mat,bone,p,r=[0,0,0],s=[1,1,1])=>{const m=new THREE.Mesh(geo,mat);m.position.copy(p);m.rotation.set(...r);m.scale.set(...s);m.updateMatrixWorld();S.getObjectByName(bone).attach(m);m.castShadow=true;return m};
 // 몸통 갑옷, 허리띠, 어깨, 팔·정강이 보호대
 const arc=(r1,r2,h,a)=>{const g=new THREE.CylinderGeometry(r1,r2,h,14,1,true,-a/2,a);return g};
 for(const s of[-1,1]){const L=s>0?'l':'r',sh=W['upperarm_'+L],el=W['lowerarm_'+L],ha=W['hand_'+L],kn=W['calf_'+L],ft=W['foot_'+L];
  const along=(a,b,t)=>a.clone().lerp(b,t),q=(m,a,b)=>{const d=b.clone().sub(a).normalize();m.quaternion.setFromUnitVectors(V(0,1,0),d)};
  const add=(geo,mat,bone,p,a,b)=>{const m=new THREE.Mesh(geo,mat);m.position.copy(p);q(m,a,b);m.updateMatrixWorld();S.getObjectByName(bone).attach(m);m.castShadow=true;return m};
  for(let i=0;i<3;i++){const g=new THREE.SphereGeometry(.098-.006*i,14,8,0,Math.PI*2,0,1.15);const m=new THREE.Mesh(g,plate);m.position.copy(along(sh,el,.02+i*.13)).add(V(0,.012-.004*i,0));m.rotation.z=-s*(.75+.12*i);m.scale.set(1,.8,1.02);m.updateMatrixWorld();S.getObjectByName('upperarm_'+L).attach(m);m.castShadow=true}
  add(new THREE.CylinderGeometry(.052,.066,el.distanceTo(ha)*.62,12,1,true),plate,'lowerarm_'+L,along(el,ha,.56),el,ha);
  for(const t of[.3,.82])add(new THREE.TorusGeometry(.06-.006*(t>.5),.005,6,18).rotateX(Math.PI/2),trimM,'lowerarm_'+L,along(el,ha,t),el,ha);
  const g=arc(.082,.062,.27,2.5);add(g,plate,'calf_'+L,along(kn,ft,.55).add(V(0,0,.012)),ft,kn);add(new THREE.BoxGeometry(.008,.2,.006),trimM,'calf_'+L,along(kn,ft,.55).add(V(0,0,.09)),ft,kn)}
 const hip=W.pelvis;put(new THREE.CylinderGeometry(.178,.186,.075,24,1,true),red,'pelvis',V(0,hip.y+.085,hip.z+.005),[0,0,0],[1,1,.8]);
 LIB.sword=()=>{const g=new THREE.Group(),b=new THREE.Shape();b.moveTo(-.016,0);b.quadraticCurveTo(-.03,.5,.012,.92);b.quadraticCurveTo(.004,.5,.018,0);const blade=new THREE.Mesh(new THREE.ExtrudeGeometry(b,{depth:.006,bevelEnabled:false}).translate(0,.13,-.003),new THREE.MeshStandardMaterial({color:0xdff6ff,metalness:.9,roughness:.15,emissive:0x1fb6ff,emissiveIntensity:.9}));
  const edge=new THREE.Mesh(new THREE.ExtrudeGeometry(b,{depth:.003,bevelEnabled:false}).translate(-.007,.13,-.0015),new THREE.MeshBasicMaterial({color:new THREE.Color(.3,2.8,4)}));edge.name='edge';
  const gu=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.012,16),plate);gu.position.y=.125;const gr=new THREE.Mesh(new THREE.CylinderGeometry(.015,.017,.24,8),new THREE.MeshStandardMaterial({color:0x7d0f28,roughness:.8}));g.add(blade,edge,gu,gr);blade.castShadow=true;return g};
 const sc=put(new THREE.CylinderGeometry(.024,.018,.86,8),new THREE.MeshStandardMaterial({color:0x10131c,roughness:.3,metalness:.5}),'spine_03',V(0,W.spine_03.y+.02,W.spine_03.z-.185),[0,0,.55]);sc.name='sheath';
 // 몸 곡면을 따라가는 갑옷판: mask 가 0보다 큰 곳만 남기고 가장자리에 빛나는 선을 두른다
 const shell=(push,mask,glow=.006)=>{const g=body.geometry.clone(),p=g.attributes.position,n=g.attributes.normal,o=LIB.bind,M=new Float32Array(p.count),dm=LIB.dom;for(let i=0;i<p.count;i++){M[i]=mask(dm[i],o[i]);p.setXYZ(i,p.getX(i)+n.getX(i)*push,p.getY(i)+n.getY(i)*push,p.getZ(i)+n.getZ(i)*push)}
  const ix=[],a=g.index.array;for(let i=0;i<a.length;i+=3)if(Math.max(M[a[i]],M[a[i+1]],M[a[i+2]])>0)ix.push(a[i],a[i+1],a[i+2]);g.setIndex(ix);g.setAttribute('mk',new THREE.BufferAttribute(M,1));g.deleteAttribute('color');
  const mt=rim(new THREE.MeshStandardMaterial({color:0x46516e,roughness:.36,metalness:.6,side:THREE.DoubleSide}),0x7fe6ff,3.6,.4),f=mt.onBeforeCompile;LIB.mt.shells.push(mt);mt.onBeforeCompile=s=>{f(s);s.uniforms.tgl=LIB.tg;s.vertexShader='attribute float mk;varying float vk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvk=mk;');
   s.fragmentShader='varying float vk;uniform vec3 tgl;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`if(vk<0.)discard;\n#include <emissivemap_fragment>\nif(vk<${glow.toFixed(4)})totalEmissiveRadiance+=tgl*1.;else if(vk<${(glow+.005).toFixed(4)})diffuseColor.rgb*=.25;`)};mt.customProgramCacheKey=()=>'shell'+glow;
  const m=new THREE.SkinnedMesh(g,mt);m.userData.shell=1;m.frustumCulled=false;m.position.copy(body.position);m.quaternion.copy(body.quaternion);m.scale.copy(body.scale);body.parent.add(m);m.bind(body.skeleton,body.bindMatrix)};
 const T=/spine|clavicle|pelvis/;
 shell(.02,(b,q)=>!T.test(b)&&!/upperarm|neck/.test(b)?-1:Math.min(q.y-1.2-Math.abs(q.x)*.32,1.475-q.y-Math.max(0,.09-Math.abs(q.x))*.5,.2-Math.abs(q.x)),.005);
 shell(.012,(b,q)=>!T.test(b)?-1:Math.min(q.y-1.105-Math.abs(q.x)*.32,1.185+Math.abs(q.x)*.32-q.y,.15-Math.abs(q.x)),0);
 shell(.02,(b,q)=>!/thigh/.test(b)?-1:Math.min(q.y-.63+Math.abs(Math.abs(q.x)-.125)*.5*-1,.86-q.y,q.z+.045,Math.abs(q.x)-.035),.005);
 // 투구
 {const cy=W.Head.y+.118,cz=.0,g=new THREE.SphereGeometry(1,56,40),p=g.attributes.position;const surf=(x,y,z,k=1)=>{let X=x*.112,Y=y*.15,Z=z*.134;if(y<0){const t=-y;X*=1-.32*t*t;Z=Z*(1-.12*t)+(z>0?.014*t:0);Y*=.98}if(z>0){Z+=.013*Math.exp(-Math.pow(x/.13,2))*(y<.2?1:.7);if(y<-.18&&y>-.5)Z+=.006}else if(y<-.1)Z*=1+.12*(-y);return V(X*k,Y*k+cy,Z*k+cz)};
  for(let i=0;i<p.count;i++){const q=surf(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();const hm=rim(new THREE.MeshStandardMaterial({color:0x2c3448,roughness:.3,metalness:.65}),0x7fe6ff,3.6,.4);LIB.mt.helm=hm;put(g,hm,'Head',V(0,0,0));
  const strip=(a0,a1,yc,hh,k,mat)=>{const n=30,P=[],I=[];for(let i=0;i<=n;i++){const u=i/n,a=a0+(a1-a0)*u,e=Math.sin(Math.PI*Math.min(1,Math.max(0,.06+.88*u)));for(const s of[1,-1]){const y=yc(a)+s*hh*Math.pow(e,.55),c=Math.sqrt(1-y*y);P.push(...surf(Math.sin(a)*c,y,Math.cos(a)*c,k).toArray())}if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();return put(G,mat,'Head',V(0,0,0))};
  const vis=new THREE.MeshBasicMaterial({color:new THREE.Color(.4,3.4,4.4),side:THREE.DoubleSide}),blk=new THREE.MeshStandardMaterial({color:0x05070b,roughness:.2,side:THREE.DoubleSide});
  LIB.mt.vis=vis;strip(-1.25,1.25,a=>.05+.2*Math.abs(Math.sin(a)),.17,1.012,blk);for(const s of[-1,1])strip(s*.14,s*1.0,a=>.02+.22*Math.abs(Math.sin(a)),.062,1.035,vis);
  for(let i=0;i<3;i++)strip(-.5+.08*i,.5-.08*i,()=>-.42-.13*i,.018,1.02,blk);
  for(const s of[-1,1]){const h=new THREE.Shape();h.moveTo(.02,-.03);h.quadraticCurveTo(-.08,-.02,-.23,.045);h.quadraticCurveTo(-.1,.045,.03,.03);const f=new THREE.Mesh(new THREE.ExtrudeGeometry(h,{depth:.01,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1}),plate);f.rotation.y=-Math.PI/2;f.position.set(s*.108+.005,cy+.045,.02);f.rotation.z=0;f.updateMatrixWorld();S.getObjectByName('Head').attach(f);f.castShadow=true;
   put(new THREE.CylinderGeometry(.03,.034,.014,16).rotateZ(Math.PI/2),plate,'Head',V(s*.112,cy+.03,.005));put(new THREE.CylinderGeometry(.013,.013,.018,12).rotateZ(Math.PI/2),trimM,'Head',V(s*.114,cy+.03,.005))}}
 // 목에 두른 목도리: 주름진 천 두 겹
 for(const[r,t,dy,rx]of[[.1,.036,-.012,.2],[.088,.034,.034,.05]]){const g=new THREE.TorusGeometry(r,t,12,44).rotateX(Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+.05*Math.sin(a*7+y*70)+.035*Math.sin(a*3+1+dy*90);p.setXYZ(i,x*k,y*(1.25+.2*Math.sin(a*2+dy*50))-(z>0?z*.22:0),z*k)}g.computeVertexNormals();put(g,red,'neck_01',W.neck_01.clone().add(V(0,dy+.012,.012)),[rx,0,0],[1.02,1,1])}
 fuse(S)}
// 바람에 날리는 천(목도리 꼬리, 허리 천)
export class Ribbon{constructor(scene,bone,off,{n=12,len=1.15,w=.13,mat}){this.bone=bone;this.off=off;this.n=n;this.seg=len/(n-1);this.w=w;this.p=[...Array(n)].map(()=>V());this.o=this.p.map(()=>V());const g=this.g=new THREE.BufferGeometry(),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*6),3));
  for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);this.m=new THREE.Mesh(g,mat||LIB.red);this.m.frustumCulled=false;this.m.castShadow=true;scene.add(this.m);this.t=Math.random()*9;this.fresh=true}
 update(dt,side,back){const a=this.bone.localToWorld(this.off.clone());if(this.fresh||a.distanceTo(this.p[0])>4){this.p.forEach((q,i)=>{q.copy(a).addScaledVector(back,i*this.seg*.7);q.y-=i*this.seg*.6;this.o[i].copy(q)});this.fresh=false}
  this.t+=dt;const h=Math.min(dt,.033);this.p[0].copy(a);for(let i=1;i<this.n;i++){const q=this.p[i],o=this.o[i],vx=(q.x-o.x)*.92,vy=(q.y-o.y)*.92,vz=(q.z-o.z)*.92;o.copy(q);const k=i/this.n,s=Math.sin(this.t*9-i*.75)*k;q.x+=vx+(side.x*s*5+back.x*2.2)*h*h*3;q.y+=vy-7*h*h+Math.cos(this.t*7-i*.6)*k*9*h*h;q.z+=vz+(side.z*s*5+back.z*2.2)*h*h*3}
  const d=V();for(let k=0;k<4;k++)for(let i=1;i<this.n;i++){d.subVectors(this.p[i],this.p[i-1]);const l=d.length()||1e-4;d.multiplyScalar((l-this.seg)/l);if(i==1)this.p[i].sub(d);else{this.p[i].addScaledVector(d,-.5);this.p[i-1].addScaledVector(d,.5)}}this.p[0].copy(a);
  const A=this.g.attributes.position,t=V(),s=V();for(let i=0;i<this.n;i++){t.subVectors(this.p[Math.min(i+1,this.n-1)],this.p[Math.max(i-1,0)]);s.set(side.x,.35,side.z).normalize();const w=this.w*(.55+.45*Math.min(1,i/3))*.5;A.setXYZ(i*2,this.p[i].x+s.x*w,this.p[i].y+s.y*w,this.p[i].z+s.z*w);A.setXYZ(i*2+1,this.p[i].x-s.x*w,this.p[i].y-s.y*w,this.p[i].z-s.z*w)}A.needsUpdate=true;this.g.computeVertexNormals()}
 dispose(){this.m.removeFromParent();this.g.dispose()}}
export class Actor{constructor(src){this.root=new THREE.Group();this.model=skClone(src);this.root.add(this.model);this.mixer=new THREE.AnimationMixer(this.model);this.acts={};this.cur=null;this.bones={};this.model.traverse(o=>{if(o.isBone)this.bones[o.name]=o;if(o.isMesh){o.castShadow=!!o.isSkinnedMesh&&!o.userData.shell;o.frustumCulled=false}})}
 act(n){return this.acts[n]??=this.mixer.clipAction(LIB.clips[n])}
 // at: 시작 지점(초), fade: 이어지는 시간, once: 한 번만
 play(n,{fade=.12,speed=1,once=false,at=0,restart=false}={}){const a=this.act(n);if(this.cur===a&&!restart){a.timeScale=speed;return a}this.pc=(this.pc||0)+1;const old=this.cur;a.reset();a.enabled=true;a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=once;a.timeScale=speed;a.time=at;a.setEffectiveWeight(1);a.play();if(old&&old!==a){if(fade)old.crossFadeTo(a,fade,false);else old.stop()}this.cur=a;this.name=n;return a}
 update(dt){this.mixer.update(dt)}}
export function makeNinja(scene){LIB.cloth??=rim(new THREE.MeshStandardMaterial({color:0x1b2234,roughness:.9,side:THREE.DoubleSide}),0x4fb8ff,3.6,.3);const a=new Actor(LIB.hero);a.sword=LIB.sword();a.bones.hand_r.add(a.sword);a.sword.position.set(.0,.085,.03);a.sword.rotation.set(Math.PI/2,0,0);
 a.ribbons=[new Ribbon(scene,a.bones.neck_01,V(.05,.03,-.09),{len:1.35,w:.15}),new Ribbon(scene,a.bones.neck_01,V(-.05,.02,-.09),{len:1.05,w:.13}),new Ribbon(scene,a.bones.pelvis,V(0,.0,0),{len:.62,w:.24,n:8,mat:LIB.cloth})];{const b=a.bones.pelvis;a.root.updateMatrixWorld(true);a.ribbons[2].off.copy(b.worldToLocal(V(0,LIB.W.pelvis.y+.06,LIB.W.pelvis.z-.15)));const n=a.bones.neck_01;[.05,-.05].forEach((x,i)=>a.ribbons[i].off.copy(n.worldToLocal(LIB.W.neck_01.clone().add(V(x,.01,-.1)))))}return a}
export function makeDroid(color=0xff2d55,main=0x2a2d3a,scale=1){const a=new Actor(LIB.droid);a.mats=[];a.model.traverse(o=>{if(o.isSkinnedMesh){const j=/Joint/.test(o.material.name);o.material=j?new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(2.2)}):rim(new THREE.MeshStandardMaterial({color:main,roughness:.35,metalness:.7}),color,2.4,.8);a.mats.push(o.material)}});a.model.scale.setScalar(scale);return a}
