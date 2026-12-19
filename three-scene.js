// Keep shopping usable even when WebGL is unavailable.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const mobile = matchMedia("(max-width: 620px)");

// Reveal cards as they enter the screen.
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if(!reduced.matches) entry.target.animate([
        {opacity:0, translate:"0 14px"}, {opacity:1, translate:"0 0"}
      ],{duration:460,easing:"ease-out"});
    }
  });
  if(find("#results")){
    new MutationObserver(()=>{
      document.querySelectorAll("#results .card").forEach(card=>observer.observe(card));
    }).observe(find("#results"),{childList:true});
  }
  document.querySelectorAll(".category,.card,article,.section h2").forEach(el=>observer.observe(el));
}

// Event delegation also covers filtered products.
document.addEventListener("pointermove",event=>{
  const card = event.target.closest(".card,.category");
  if(!card || reduced.matches || event.pointerType!=="mouse") return;
  const box = card.getBoundingClientRect();
  const x = (event.clientX-box.left)/box.width-.5;
  const y = (event.clientY-box.top)/box.height-.5;
  card.style.transform = `perspective(850px) rotateX(${-9*y}deg) rotateY(${9*x}deg) translateY(-3px)`;
});
document.addEventListener("pointerout",event=>{
  const card = event.target.closest(".card,.category");
  if(card && !card.contains(event.relatedTarget)) card.style.transform="";
});

find("#add")?.addEventListener("click",()=>{
  if(reduced.matches) return;
  const start = find("#add").getBoundingClientRect();
  const end = find(".bag").getBoundingClientRect();
  const flying = new Image();
  flying.src = find("#photo").src;
  flying.className = "flying";
  const x = start.left+start.width/2-27;
  const y = start.top;
  flying.style.left = x+"px";
  flying.style.top = y+"px";
  document.body.append(flying);
  const dx = end.left-x-14;
  const dy = Math.max(0,end.top-14)-y;
  const flight = flying.animate([
    {transform:"scale(.6)"},
    {transform:`translate(${dx*.4}px,${dy*.6-35}px) scale(1)`},
    {transform:`translate(${dx}px,${dy}px) scale(.2)`,opacity:0}
  ],{duration:650,easing:"ease-in-out"});
  flight.onfinish = ()=>flying.remove();
});

// One scene per page. The transparent canvas sits over the image.
function createScene(host){
  const surface = document.createElement("canvas");
  const options = {alpha:true,antialias:true};
  const context = surface.getContext("webgl2",options) || surface.getContext("webgl",options);
  if(!context) throw new Error("WebGL unavailable");
  const renderer = new THREE.WebGLRenderer({canvas:surface,context,...options});
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile.matches?1.25:1.75));
  renderer.domElement.setAttribute("aria-hidden","true");
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5,5,5,-5,.1,100);
  camera.position.z = 30;
  const light = new THREE.DirectionalLight(0xfff5de,2.2);
  light.position.set(-4,7,5);
  scene.add(light,new THREE.HemisphereLight(0xfffdf4,0xd7af89,1.85));
  function draw(){renderer.render(scene,camera);}
  function resize(){
    const w=host.clientWidth, h=host.clientHeight;
    if(!w || !h) return;
    camera.right=5*w/h;
    camera.left=-camera.right;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    draw();
  }
  new ResizeObserver(resize).observe(host);
  resize();
  return {scene,camera,draw,resize,canvas:renderer.domElement};
}

// Bend a tube for a cashew. Taper spheres for almonds and seeds.
function makeNut(kind){
  let shape;
  let color;
  if(kind==="cashew"){
    const points=[];
    for(let i=0;i<=16;i++){
      const angle=-2.05+i*4.1/16;
      points.push(new THREE.Vector3(.42*Math.cos(angle),.48*Math.sin(angle),.08*Math.sin(angle*2)));
    }
    shape=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,.21,14,false);
    const material=new THREE.MeshStandardMaterial({color:0xffd999});
    const nut=new THREE.Mesh(shape,material);
    for(const end of [points[0],points[16]]){
      const tip=new THREE.Mesh(new THREE.SphereGeometry(.21,16,12),material);
      tip.position.copy(end);
      nut.add(tip);
    }
    return nut;
  }
  const almond=kind==="almond";
  shape=new THREE.SphereGeometry(1,40,24);
  const pos=shape.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
    const ridge=almond ? .048*Math.sin(18*Math.atan2(z,x)+y) : 0;
    const width=1-.32*y+ridge;
    pos.setXYZ(i,x*.4*width,y*.78,z*width*(almond?.29:.095));
  }
  shape.computeVertexNormals();
  color=almond?0xa34d1d:0x71843a;
  return new THREE.Mesh(shape,new THREE.MeshStandardMaterial({color,roughness:.77}));
}

function floatingFood(hero){
  const {scene,camera,draw,canvas}=createScene(hero);
  canvas.onwebglcontextlost=()=>canvas.remove();
  // Positions use fractions of the banner width and height.
  const layout=[
    ["almond",.457,.19,.65],["cashew",.927,.73,.72],["seed",.404,.78,.45],
    ["seed",.54,.08,.41],["almond",.865,.91,.56],["cashew",.51,.91,.52]
  ];
  const nuts=layout.slice(0,mobile.matches?3:6).map(([kind,x,y,size])=>{
    const mesh=makeNut(kind);
    scene.add(mesh);
    return {mesh,x,y,size};
  });
  let px=0,py=0,targetX=0,targetY=0,visible=true,last=0,request;
  hero.addEventListener("pointermove",event=>{
    const rect=hero.getBoundingClientRect();
    targetX=(event.clientX-rect.left)/rect.width-.5;
    targetY=(event.clientY-rect.top)/rect.height-.5;
  });
  hero.onpointerdown=event=>{
    const box=hero.getBoundingClientRect();
    targetX=(event.clientX-box.left)/box.width-.5;
    targetY=(event.clientY-box.top)/box.height-.5;
  };
  hero.onpointerleave=hero.onpointercancel=()=>{targetX=0;targetY=0;};
  function frame(time){
    if(!visible || reduced.matches) return;
    request=requestAnimationFrame(frame);
    if(time-last<32) return;
    last=time;
    px+=(targetX-px)*.16;
    py+=(targetY-py)*.16;
    const t=time/1000;
    nuts.forEach(({mesh,x,y,size},i)=>{
      if(mobile.matches) [x,y]=[[.1,.67],[.91,.87],[.89,.64]][i] || [2,2];
      mesh.scale.setScalar(size*(mobile.matches?.57:1));
      mesh.position.set((2*x-1)*camera.right+.32*px,5-10*y+.14*Math.sin(t+i)+.32*py,0);
      mesh.rotation.set(.27*Math.cos(t*.5+i)+py,.62*Math.sin(t*.57+i)+px,i*2+.65+t*.19);
    });
    draw();
  }
  function start(){
    cancelAnimationFrame(request);
    canvas.hidden=reduced.matches;
    request=requestAnimationFrame(frame);
  }
  reduced.addEventListener("change",start);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) start();
  }).observe(hero);
}

// Draw the packet artwork using the selected product's photo.
function labelTexture(back){
  const label=document.createElement("canvas");
  label.width=768;
  label.height=1024;
  const ctx=label.getContext("2d");
  ctx.fillStyle="#faf1da";
  ctx.fillRect(0,0,768,1024);
  ctx.fillStyle="#204e30";
  ctx.fillRect(0,0,768,110);
  ctx.fillRect(0,865,768,159);
  ctx.textAlign="center";
  ctx.font="bold 82px Georgia";
  ctx.fillText("NutriCura",384,251);
  ctx.font="bold 58px Georgia";
  ctx.fillText(product.name,384,355,640);
  if(back){
    ctx.font="36px Arial";
    ctx.fillText("Store in a cool, dry place.",384,550);
    ctx.fillText("Reseal after opening.",384,615);
    ctx.fillText("Packed in Pakistan",384,735);
  }else{
    ctx.save();
    ctx.beginPath();
    ctx.arc(384,610,211,0,Math.PI*2);
    ctx.clip();
    ctx.drawImage(find("#photo"),158,384,452,452);
    ctx.restore();
  }
  ctx.fillStyle="#fff2c8";
  ctx.font="bold 44px Arial";
  ctx.fillText(weights[find("#weight").value],384,947);
  const map=new THREE.CanvasTexture(label);
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

function pouch(){
  const host=find("#model"), photo=find("#photo"), toggle=find("#toggle");
  const {scene,draw,resize,canvas}=createScene(host);
  const shape=new THREE.BoxGeometry(6,8.1,1,36,48,4);
  const pos=shape.attributes.position;
  // Pinch the seams and puff out the middle.
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const edge=Math.max(0,1-(x/3)**2);
    const seal=Math.min(1,Math.max(0,(3.55-Math.abs(y))*.95));
    const depth=.12+2.25*Math.sqrt(edge)*seal*(1-y*.065);
    pos.setXYZ(i,x*(1-.035*seal),y,z*depth+.038*Math.sin(x*7+y)*seal);
  }
  shape.computeVertexNormals();
  const side=new THREE.MeshStandardMaterial({color:0x335430});
  const front=new THREE.MeshStandardMaterial({map:labelTexture(false)});
  const back=new THREE.MeshStandardMaterial({map:labelTexture(true)});
  const bag=new THREE.Mesh(shape,[side,side,side,side,front,back]);
  bag.rotation.y=-.23;
  scene.add(bag);
  for(const y of [3.68,3.8,3.92,-3.87,-3.75]){
    const seam=new THREE.Mesh(new THREE.BoxGeometry(5.99,.045,.16),side);
    seam.position.y=y;
    bag.add(seam);
  }
  const help=document.createElement("small");
  help.textContent="Drag to rotate or use the arrow keys";
  host.after(help);
  host.tabIndex=0;
  host.setAttribute("aria-label",product.name+" pouch. Use left and right arrows to rotate.");
  function showModel(show){
    host.hidden=help.hidden=!show;
    photo.hidden=show;
    toggle.textContent=show?"Show photo":"View in 3D";
    if(show) resize();
  }
  toggle.hidden=false;
  toggle.onclick=()=>showModel(host.hidden);
  showModel(!reduced.matches);
  canvas.onwebglcontextlost=()=>{showModel(false);toggle.hidden=true;};
  let lastX;
  host.onpointerdown=e=>{host.setPointerCapture(e.pointerId);lastX=e.clientX;};
  host.onpointermove=e=>{
    if(!host.hasPointerCapture(e.pointerId)) return;
    bag.rotation.y+=(e.clientX-lastX)*.014;
    lastX=e.clientX;
    draw();
  };
  host.onkeydown=e=>{
    if(!["ArrowLeft","ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    bag.rotation.y+=e.key==="ArrowRight"?.22:-.22;
    draw();
  };
  find("#weight").addEventListener("change",()=>{
    front.map.dispose();
    back.map.dispose();
    front.map=labelTexture(false);
    back.map=labelTexture(true);
    draw();
  });
}

function setup3D(){
  if(!window.THREE) return;
  try{
    if(find(".hero") && !reduced.matches) floatingFood(find(".hero"));
    if(find("#model")) pouch();
  }catch(error){
    console.info("Using standard product photography.",error);
    if(find("#photo")){
      find("#photo").hidden=false;
      find("#model").hidden=find("#toggle").hidden=true;
    }
  }
}
if(document.readyState==="complete") setup3D();
else window.addEventListener("load",setup3D);
