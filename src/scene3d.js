import * as THREE from 'three';

export function createScene(container, { onAction }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#18241e');
  scene.fog = new THREE.Fog('#18241e', 22, 62);
  const camera = new THREE.PerspectiveCamera(37, 1, .1, 100);
  camera.position.set(0, 18, 24); camera.lookAt(0, 0, 0);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight('#c8e0d4', '#273829', 2.1));
  const key = new THREE.DirectionalLight('#fff3d6', 3.2); key.position.set(-7, 15, 8); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
  const fill = new THREE.DirectionalLight('#75bd93', 1.2); fill.position.set(8, 9, -9); scene.add(fill);

  const grass = new THREE.Mesh(new THREE.PlaneGeometry(34, 46), new THREE.MeshStandardMaterial({ color: '#17472f', roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -.05; grass.receiveShadow = true; scene.add(grass);
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#1d5338', roughness: 1 });
  for (let i = 0; i < 8; i++) { const stripe = new THREE.Mesh(new THREE.PlaneGeometry(34, 2.8), stripeMat); stripe.rotation.x = -Math.PI / 2; stripe.position.set(0, -.035, -19 + i * 5.5); scene.add(stripe); }
  const lineMat = new THREE.LineBasicMaterial({ color: '#e7e7d3', transparent: true, opacity: .8 });
  function line(points) { const g = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p))); scene.add(new THREE.Line(g, lineMat)); }
  const y = .02;
  line([[-15,y,-20],[15,y,-20],[15,y,20],[-15,y,20],[-15,y,-20]]);
  line([[-15,y,0],[15,y,0]]);
  const circlePts = []; for (let i=0;i<=64;i++){const a=i/64*Math.PI*2;circlePts.push([Math.cos(a)*4,y,Math.sin(a)*4]);} line(circlePts);
  line([[-8,y,-20],[8,y,-20],[8,y,-11],[-8,y,-11],[-8,y,-20]]);
  line([[-4,y,-20],[4,y,-20],[4,y,-16],[-4,y,-16],[-4,y,-20]]);

  const standMat = new THREE.MeshStandardMaterial({ color: '#202e29', roughness: .95 });
  for (const side of [-1, 1]) { const stand = new THREE.Mesh(new THREE.BoxGeometry(35, 4, 5), standMat); stand.position.set(0, 3.5, side * 24); scene.add(stand); }
  for (let i=0;i<32;i++){ const crowd = new THREE.Mesh(new THREE.BoxGeometry(.28,.25,.28), new THREE.MeshStandardMaterial({ color: i%3===0?'#cc9850':i%3===1?'#668e79':'#ba574d' })); crowd.position.set(-16+(i%16)*2.1, 5.8+Math.floor(i/16)*.35, i<16?-23:23); scene.add(crowd); }

  const players = [];
  const kitMats = { home: new THREE.MeshStandardMaterial({ color: '#e7bd38', roughness: .7 }), away: new THREE.MeshStandardMaterial({ color: '#3191cf', roughness: .7 }), defender: new THREE.MeshStandardMaterial({ color: '#dd5947', roughness: .7 }) };
  function player(x,z,team='home',scale=1){
    const group=new THREE.Group(); group.position.set(x,0,z); group.scale.setScalar(scale);
    const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.65,4,8),kitMats[team]); body.position.y=1.15; body.castShadow=true; group.add(body);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),new THREE.MeshStandardMaterial({color:'#c88f6b',roughness:.8})); head.position.y=1.92; head.castShadow=true; group.add(head);
    const shorts=new THREE.Mesh(new THREE.CylinderGeometry(.27,.35,.38,10),new THREE.MeshStandardMaterial({color:team==='home'?'#20392d':'#f1f0df'})); shorts.position.y=.65; group.add(shorts);
    scene.add(group); players.push(group); return group;
  }
  const striker=player(-1,5,'home',1.1), receiver=player(2,-3,'home',1.05); player(-8,-8,'home',.9); player(7,4,'home',.9);
  player(0,-11,'defender',1.05); player(-5,-5,'defender',.95); player(5,-2,'defender',.95); player(1,2,'away',.9);

  const targetRing = new THREE.Mesh(new THREE.RingGeometry(.62,.82,32),new THREE.MeshBasicMaterial({color:'#f6dd54',side:THREE.DoubleSide})); targetRing.rotation.x=-Math.PI/2; targetRing.position.set(2,.08,-3); scene.add(targetRing);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.23,20,16),new THREE.MeshStandardMaterial({color:'#f5f3e8',roughness:.45})); ball.castShadow=true; ball.position.set(-1,.25,5); scene.add(ball);
  const ballMark = new THREE.Mesh(new THREE.CircleGeometry(.3,24),new THREE.MeshBasicMaterial({color:'#080d0a',transparent:true,opacity:.4})); ballMark.rotation.x=-Math.PI/2; ballMark.position.set(-1,.01,5); scene.add(ballMark);
  let phase=0, dragging=false, pointer=null, animation=0;
  const raycaster=new THREE.Raycaster(), ndc=new THREE.Vector2(), ground=new THREE.Plane(new THREE.Vector3(0,1,0),0), hit=new THREE.Vector3();
  function point(e){const r=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);raycaster.setFromCamera(ndc,camera);return raycaster.ray.intersectPlane(ground,new THREE.Vector3());}
  function down(e){if(animation)return;const p=point(e);if(!p)return;const expected=phase===0?ball.position:receiver.position; if(p.distanceTo(new THREE.Vector3(expected.x,0,expected.z))<4.2){dragging=true;pointer=e.pointerId;renderer.domElement.setPointerCapture(pointer);}}
  function move(e){if(!dragging||e.pointerId!==pointer)return;const p=point(e);if(p){hit.copy(p);}}
  function up(e){if(!dragging||e.pointerId!==pointer)return;dragging=false;pointer=null;const p=point(e);if(!p)return;const target=phase===0?new THREE.Vector3(2,0,-3):new THREE.Vector3(0,0,-19);const success=p.distanceTo(target)<(phase===0?5.5:8.5);animateBall(success?target:p,success?phase===0?'pass':'goal':'miss');}
  renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
  function animateBall(to,result){animation=1;const from=ball.position.clone(), start=performance.now(), duration=850;
    function step(now){const t=Math.min(1,(now-start)/duration), ease=t*t*(3-2*t);ball.position.lerpVectors(from,to,ease);ball.position.y=.23+Math.sin(t*Math.PI)*1.5;ballMark.position.set(ball.position.x,.01,ball.position.z);ball.rotation.x+=.15; if(t<1)requestAnimationFrame(step);else{animation=0;if(result==='pass'){phase=1;ball.position.copy(receiver.position).add(new THREE.Vector3(0,.25,0));ballMark.position.set(receiver.position.x,.01,receiver.position.z);}else if(result==='goal'){ball.position.set(0,.25,-19);onAction('goal');}else{onAction('miss');}}}
    requestAnimationFrame(step);
    if(result==='pass')setTimeout(()=>onAction('pass'),duration);
  }
  const resize=new ResizeObserver(()=>{const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();});resize.observe(container);
  let raf=0; function render(){raf=requestAnimationFrame(render);targetRing.rotation.z+=.006;renderer.render(scene,camera);}render();
  return {reset(){phase=0;ball.position.set(-1,.25,5);ballMark.position.set(-1,.01,5);},dispose(){cancelAnimationFrame(raf);resize.disconnect();renderer.dispose();}};
}
