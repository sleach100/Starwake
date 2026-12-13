const $=id=>document.getElementById(id),T=THREE,pi=Math.PI,{sin,cos,exp}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(61,1,.18,1600),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?80:61;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(1.65,devicePixelRatio));r.setSize(innerWidth,innerHeight)};onresize()
scene.fog=new T.FogExp2(0xeb9f98,.0035)
scene.add(new T.HemisphereLight(0xfff6ee,0x8877bf,1.85))
let sun=new T.DirectionalLight(0xffd5a0,2.3);sun.position.set(-45,65,30);scene.add(sun)
let seed=704;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const mats={},cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,14)
function mesh(p,geo,c,x,y,z,a=1,b=1,d=1){
 let m=c.isMaterial?c:mats[c]??=c[0]=='!'?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,roughness:.48})
 let o=new T.Mesh(geo,m);p.add(o);o.position.set(x,y,z);o.scale.set(a,b,d);return o}
const box=(p,...v)=>mesh(p,cube,...v),orb=(p,...v)=>mesh(p,ball,...v)
let sky=mesh(scene,new T.SphereGeometry(1100,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;void main(){vec3 n=normalize(v);float h=max(n.y,0.);
vec3 c=mix(vec3(1.,.69,.45),vec3(.79,.31,.52),smoothstep(0.,.18,h));c=mix(c,vec3(.09,.09,.31),smoothstep(.12,.53,h));
float d=distance(n,normalize(vec3(.43,.235,-1.)));c+=vec3(.38,.21,.09)*exp(-6.*d);if(d<.153)c=mix(vec3(1.,.56,.35),vec3(1.,.96,.71),smoothstep(.08,.35,h));
gl_FragColor=vec4(c,1.);}`}),0,0,0)
let stars=[];for(let i=0;i<1700;i++)stars.push(rand()*1450-725,90+rand()*460,-550)
let sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(stars,3));let st=new T.Points(sg,new T.PointsMaterial({size:1.65,fog:false}));scene.add(st)
let waterGeo=new T.PlaneGeometry(950,950,150,200);waterGeo.rotateX(-pi/2)
let pos=waterGeo.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,rand()*.68);waterGeo.computeVertexNormals()
const water=mesh(scene,waterGeo,new T.MeshPhongMaterial({color:0x14647f,flatShading:true,shininess:22,specular:0xffaca1}),0,0,0)
let glints=group(scene)
for(let i=0;i<94;i++){let d=rand()*240;box(glints,'!#ffd698',d*.43+(rand()-.5)*(d*.28+9),.7,-d,rand()*4+.3,.02,.28)}
const rock=new T.DodecahedronGeometry(),pine=new T.ConeGeometry(1,1,7)
let islands=[]
for(let i=0;i<48;i++){
 let side=i%2?1:-1,size=10+rand()*24,h=6+rand()*36,g=group(scene,side*(62+size+rand()*75),0,-i*18)
 islands.push(g);mesh(g,rock,'#393459',0,-h*.24,0,size,h,size);mesh(g,rock,'#226467',0,h*.5,0,size*.76,h*.24,size*.78)
 for(let j=0;j<7;j++)mesh(g,pine,'#133850',(rand()-.5)*size,h*.72+2,(rand()-.5)*size,2,6+rand()*11,2)
 if(i%3===0){let t=group(g,0,h*.68,0);for(let j=0;j<4;j++)mesh(t,new T.CylinderGeometry(2.9-j*.3,3.2-j*.3,4,10),j%2?'#d24631':'#ffebcc',0,j*4,0)
 orb(t,'!#fff394',0,16,0,2,2,2);mesh(t,pine,'#332540',0,19,0,4,4,4)}
}
const plane=group(scene),red='#e52925',cream='#fff0c5',ink='#132036',gold='#ffaf1e'
orb(plane,red,0,0,0,.64,.68,2.38);orb(plane,ink,0,.52,.05,.46,.5,.97)
orb(plane,'#50bad3',0,.59,-.1,.43,.46,.75)
for(let y of [-.36,1.14]){
 box(plane,red,0,y,-.48,8,.14,1.4)
 for(let s of [-1,1]){orb(plane,red,s*4,y,-.48,.57,.081,.7)
 for(let n of [2.85,3.29])box(plane,cream,n*s,y,-.48,.23,.155,1.41)
 if(y<0)for(let z of [-.9,0])box(plane,ink,s*2.52,.38,z,.074,1.55,.08).rotation.z=-s*.13}}
orb(plane,red,0,.16,1.95,1.64,.088,.6);orb(plane,gold,0,.53,1.94,.09,.78,.57)
orb(plane,cream,0,.53,1.94,.1,.37,.32)
let prop=group(plane,0,0,-2.27);orb(prop,ink,0,0,0,.13,1.62,.07);orb(prop,gold,0,0,0,.28,.28,.32)
for(let s of [-1,1]){box(plane,ink,s*.54,-.66,-.8,.09,.75,.11);orb(plane,ink,s*.54,-1,-.8,.13,.33,.33);orb(plane,s<0?'!#ff9c82':'!#77fff7',s*4.43,1.14,-.48,.13,.12,.16)}
const shadow=orb(scene,new T.MeshBasicMaterial({color:0x071934,transparent:true,opacity:.48}),0,.72,0,4,.02,1.2)
let gates=[],sparks=[],trails=[]
for(let i=0;i<24;i++){
 let x=sin(i*.83)*(22+i*.55),y=i?15+sin(i*1.31)*10:15,z=-70-i*82,g=group(scene,x,y,z),R=9-i*.12
 gates.push({g,x,y,z,R})
 mesh(g,new T.TorusGeometry(R,.48,8,64),'#c8751a',0,0,0)
 mesh(g,new T.TorusGeometry(R,.23,8,64),'!#fff999',0,0,.43)
 for(let j=0;j<12;j++){let a=pi*j/6;box(g,'!#ffef99',R*cos(a),R*sin(a),.2,1.6,.52,.64).rotation.z=a}
 orb(g,'!#ffffff',0,0,0,.42,.42,.42)
}
for(let i=0;i<65;i++)sparks.push(box(scene,'!#ffeb85',0,0,0,.24,.24,.24))
for(let s of [-1,1]){let a=new Float32Array(90),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(a,3));let l=new T.Line(geo,new T.LineBasicMaterial({transparent:true,opacity:.45}));l.frustumCulled=false;scene.add(l);trails.push({s,a,l})}
const beacon=group(scene,0,0,-2070)
mesh(beacon,new T.CylinderGeometry(4,12,55,12),cream,0,26,0)
for(let j=0;j<6;j++)mesh(beacon,new T.CylinderGeometry(12-j*1.38,12.4-j*1.38,2,12),red,0,2+j*9,0)
const light=orb(beacon,'!#ffed97',0,62,0,8,8,8)
for(let i=0;i<3;i++)mesh(beacon,new T.TorusGeometry(12+i*3,.4,6,48),'!#ffef99',0,62,0).rotation.x=i*.7
let pods=[]
for(let i=0;i<6;i++){
 let p=group(scene,i%2?85:-85,50,-240-i*310);pods.push(p)
 orb(p,'#36468b',0,0,0,9,7,23);orb(p,'#94eee2',0,-3,-1,8,5,20)
 for(let s of [-1,1]){orb(p,'!#8fffff',s*7,0,-13,1,1,1);orb(p,'#42488b',s*10,0,2,10,.8,4).rotation.y=-s*.5;orb(p,'#42488b',s*5,0,22,8,.8,3).rotation.y=-s*.4}
}
let keyboardFlight=false;let mode='home',clock=0,x,y,z,vx,vy,idx,hits,points,combo,elapsed,burst=0,keys={},pointer=null,boost=false,muted=false,ac,until=0,best=0
try{best=+localStorage.starwakeBest||0}catch{}
function tone(f,d=.18,vol=.07){if(!ac||muted)return;let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='triangle';g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function reset(){x=vx=vy=z=idx=hits=combo=points=elapsed=burst=0;y=15;until=0;pointer=null;keys={};boost=false;for(let q of gates)q.g.visible=true;for(let t of trails)t.a.fill(0);light.scale.setScalar(5)}
reset()
function show(m){mode=m;$('panel').style.display=m==='play'?'none':'flex';$('hud').hidden=m!=='play';pointer=null;keys={};boost=false
 if(m==='play')return
 let end=m==='end',win=hits>=18
 $('tag').textContent=end?'✦　 FLIGHT REPORT　 /　 07':'✦　 HOLDING PATTERN'
 $('title').textContent=end?(win?'BEACON LIT':'DUSK FALLS'):'PAUSED'
 $('sub').textContent=hits+' / 24 HALOS　 ·　 '+Math.floor(points)+' PTS'
 $('desc').textContent=end?((win?'The islands shine again. ':'Light 18 halos to wake the beacon. ')+elapsed.toFixed(1)+' seconds flown. Personal best '+best+'.'):'Your plane is holding steady. Pick up where you left off.'
 $('launch').textContent=end?'FLY AGAIN　 ↗':'RESUME　 ↗'}
function start(){if(mode==='play')return;if(!ac&&window.AudioContext)ac=new AudioContext();ac?.resume();if(mode!=='pause')reset();show('play');tone(440)}
$('launch').onclick=start
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'SOUND OFF':'SOUND ON';tone(600)}
$('pause').onclick=()=>show('pause')
onblur=()=>{if(mode==='play')show('pause')}
onkeydown=e=>{let k=e.key.toLowerCase();if(k===' '||k.startsWith('arrow'))e.preventDefault();if(e.repeat)return
if(k==='enter'&&mode!=='play')start()
if(k==='p'||k==='escape'){if(mode==='play')show('pause');else if(mode==='pause')start()}
keys[k]=1;if(/^(arrow|[wasd]$)/.test(k)){keyboardFlight=true;pointer=null}}
onkeyup=e=>keys[e.key.toLowerCase()]=0
function steer(e){if(mode!=='play')return;pointer=[clamp((e.clientX/innerWidth-.5)*104,-46,46),clamp(38*e.clientY/innerHeight-2,2,33)]
$('aim').style.left=e.clientX+'px';$('aim').style.top=e.clientY+'px'}
r.domElement.onpointermove=e=>{if(!keyboardFlight)steer(e)};r.domElement.onpointerdown=e=>{keyboardFlight=false;steer(e);boost=e.pointerType==='mouse'};onpointerup=()=>boost=false
function flight(dt){
 let turbo=boost||keys[' '],speed=(40+idx*.56)*(turbo?1.42:1)
 let dx=pointer?clamp((pointer[0]-x)*6,-42,42):42*((keys.arrowright||keys.d||0)-(keys.arrowleft||keys.a||0))
 let dy=pointer?clamp((pointer[1]-y)*6,-27,27):27*((keys.arrowdown||keys.s||0)-(keys.arrowup||keys.w||0))
 let k=1-exp(-10*dt);vx+=(dx-vx)*k;vy+=(dy-vy)*k
 x=clamp(x+vx*dt,-46,46);y=clamp(y+vy*dt,2,33);z-=speed*dt;elapsed+=dt
 if(y<4)points+=dt*70
 let q=gates[idx]
 if(q&&z<=q.z){
 let dist=Math.hypot(x-q.x,y-q.y),good=dist<q.R,perfect=dist<q.R*.38
 idx++;q.g.visible=false
 if(good){hits++;combo++;let n=(perfect?180:100)+Math.min(10,combo)*20+(turbo?90:0);points+=n
 $('notice').textContent=(perfect?'BULLSEYE':'LIT')+'  +'+n;tone(330*2**([0,3,5,7,10,12][combo%6]/12),.52,.16)
 burst=.75;for(let o of sparks){o.position.set(q.x,q.y,q.z);o.v=new T.Vector3(rand()-.5,rand()-.5,rand()-.85).multiplyScalar(50)}
 }else{combo=0;$('notice').textContent='MISSED';tone(139,.28)}
 until=clock+1
 if(hits>=18)light.scale.setScalar(13)
 }
 if(idx===24&&z<gates[23].z-48){points+=Math.max(0,55-elapsed)*hits*4;best=Math.max(best,Math.floor(points));try{localStorage.starwakeBest=best}catch{}show('end');tone(hits>=18?880:220,1);return}
 $('score').textContent='✦ '+Math.floor(points).toString().padStart(6,'0')
 $('target').textContent=hits+' / 18 LIT · '+(24-idx)+' LEFT'
 $('bar').style.width=idx/24*100+'%'
 $('chain').textContent=combo+'× CHAIN'
 $('speed').textContent=Math.round(speed*3.6)+' KM/H　'+(y<4?'SKIM +70/s':elapsed.toFixed(1)+' s')
 $('aim').hidden=!pointer;if(clock>until)$('notice').textContent=''
}
let last=0
function tick(ms){
 requestAnimationFrame(tick);let dt=Math.min(.06,(ms-last)/1000);last=ms;if(mode==='pause')return;clock+=dt
 if(mode==='play')flight(dt)
 let home=mode==='home',t=clock
 plane.position.set(x,y+(home?sin(t*1.7)*.36:0),z)
 plane.rotation.set(home?.08:vy*.012,home?-.65+sin(t*.43)*.2:-vx*.006,home?-.18+sin(t)*.12:-vx*.019,'YXZ')
 prop.rotation.z+=dt*46;shadow.position.set(x,.74,z)
 if(home){cam.position.set(4,17.5,-10);cam.lookAt(-1.8,15.4,0)}
 else{cam.position.set(x*.94,y+5,z+(cam.aspect<1?16:12));cam.lookAt(x*.94,y+1,z-30)}
 if(mode==="play"){let q=gates[idx],el=$("guide");el.hidden=!q;if(q){cam.updateMatrixWorld();let v=q.g.position.clone().project(cam);el.style.left=clamp(50+50*v.x,5,95)+"%";el.style.top=clamp(50-50*v.y,14,88)+"%";el.textContent=Math.abs(v.x)>.9?(v.x>0?"▶":"◀"):Math.abs(v.y)>.74?(v.y>0?"▲":"▼"):""}}
 sky.position.copy(cam.position);st.position.copy(cam.position);if(home)st.position.z+=1100
 water.position.z=Math.round(z/9.5)*9.5;glints.position.set(x,0,z+sin(t)*3)
 for(let g of islands){while(g.position.z>z+90)g.position.z-=864;while(g.position.z<z-775)g.position.z+=864}
 for(let [i,p] of pods.entries()){p.position.y=43+8*sin(t*.63+i);p.rotation.set(.13*cos(t*.6+i),sin(i*5)*1.2+t*.09,.18*sin(t+i))}
 for(let q of gates)q.g.rotation.z=t*.44
 burst-=dt;for(let o of sparks){o.visible=burst>0;if(o.visible){o.position.addScaledVector(o.v,dt);o.scale.setScalar(burst*.7)}}
 for(let l of trails){l.l.visible=!home&&elapsed>.32;let a=l.a;a.copyWithin(3,0,87);plane.localToWorld(new T.Vector3(l.s*4.36,1.14,0)).toArray(a);l.l.geometry.attributes.position.needsUpdate=true}
 r.render(scene,cam)
}
requestAnimationFrame(tick)
