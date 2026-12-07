// Pràctica 2: braç robòtic senzill fet amb WebGL2 i glMatrix.
// El robot té 5 articulacions, es pot controlar i llança un cub.
'use strict';

const canvas = document.getElementById('escena');
const gl = canvas.getContext('webgl2');
const error = document.getElementById('error');
if (!gl) {
  error.hidden = false;
  error.textContent = 'El navegador no permet WebGL2.';
  throw Error('WebGL2 no disponible');
}

const {mat4, vec3} = glMatrix;
const PI = Math.PI;
const colors = {
  terra:[.78,.81,.82], taula:[.56,.55,.50], pota:[.42,.42,.42],
  groc:[.96,.65,.20], metall:[.35,.40,.45], negre:[.18,.20,.22],
  cub:[.18,.55,.83], blanc:[.9,.9,.9], con:[.83,.40,.25]
};

// 1. Shaders: color sòlid o color segons la normal.
function compila(tipus, codi) {
  const s=gl.createShader(tipus);
  gl.shaderSource(s,codi); gl.compileShader(s);
  if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
  return s;
}
const programa=gl.createProgram();
gl.attachShader(programa, compila(gl.VERTEX_SHADER, `#version 300 es
  layout(location=0) in vec3 posicio;
  layout(location=1) in vec3 normal;
  uniform mat4 model, vistaProjeccio;
  uniform mat3 matNormal;
  out vec3 n;
  void main() {
    n=normalize(matNormal*normal);
    gl_Position=vistaProjeccio*model*vec4(posicio,1.0);
  }`));
gl.attachShader(programa, compila(gl.FRAGMENT_SHADER, `#version 300 es
  precision highp float;
  in vec3 n;
  uniform vec3 color;
  uniform int mode;
  out vec4 finalColor;
  void main() {
    vec3 normal=normalize(n);
    if(mode==2) finalColor=vec4(normal*0.5+0.5,1.0);
    else {
      float llum=0.55+0.45*max(dot(normal,normalize(vec3(-0.5,1.0,0.8))),0.0);
      finalColor=vec4(color*llum,1.0);
    }
  }`));
gl.linkProgram(programa);
if (!gl.getProgramParameter(programa,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(programa));
gl.useProgram(programa);
const uniforms={
  model:gl.getUniformLocation(programa,'model'),
  vp:gl.getUniformLocation(programa,'vistaProjeccio'),
  normal:gl.getUniformLocation(programa,'matNormal'),
  color:gl.getUniformLocation(programa,'color'),
  mode:gl.getUniformLocation(programa,'mode')
};
gl.enable(gl.DEPTH_TEST);

// 2. Malles de cub, esfera, cilindre i con, preparades una vegada.
const malles={};
for (const nom in Malles) {
  const g=Malles[nom];
  const vao=gl.createVertexArray(); gl.bindVertexArray(vao);
  function atribut(dades, num) {
    const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dades),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(num); gl.vertexAttribPointer(num,3,gl.FLOAT,false,0,0);
  }
  atribut(g.p,0); atribut(g.n,1);
  const triangles=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,triangles);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(g.indices),gl.STATIC_DRAW);
  const arestes=[]; const vistes=new Set();
  for (let i=0;i<g.indices.length;i+=3) {
    const a=g.indices.slice(i,i+3);
    for (const [x,y] of [[a[0],a[1]],[a[1],a[2]],[a[2],a[0]]]) {
      const k=[Math.min(x,y),Math.max(x,y)].join(',');
      if (!vistes.has(k)) {vistes.add(k); arestes.push(x,y);}
    }
  }
  const linies=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,linies);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(arestes),gl.STATIC_DRAW);
  malles[nom]={vao,triangles,linies,nt:g.indices.length,nl:arestes.length};
}

// 3. Articulacions i posicions clau de l'animació (radians).
const articulacions=[
  ['base','Base',-155,155], ['espatlla','Espatlla',-30,110],
  ['colze','Colze',-155,70], ['canell','Canell',-135,135],
  ['pinca','Pinça',0,100]
];
const poses={
  inici:[-.45,.95,-1.38,.5,1],
  apropar:[0,.68,-1.25,.57,1],
  agafar:[0,.4,-1.2,.8,1],
  tancar:[0,.4,-1.2,.8,0],
  aixecar:[0,.96,-1.3,.34,0],
  girar:[-.78,1,-1.27,.27,0],
  enrere:[-1,1.1,-1.25,.15,0],
  deixar:[-.6,.75,-.9,.72,1],
  final:[-.5,.53,-.65,.55,1]
};
const durada=9.2;
const posicioInicialCub=[2.5462,1.0079,0];
let angles=[...poses.inici], temps=0, reproduint=true, repetir=true, mode=0, seleccionada=0;
let cub={pos:[...posicioInicialCub],vel:[0,0,0],agafat:false,llencat:false,rot:0};
const camara={pos:[5.7,3.05,7.8],yaw:0,pitch:0};
const tecles=new Set();
function mirar(punt) {
  const d=punt.map((v,i)=>v-camara.pos[i]);
  camara.yaw=Math.atan2(d[0],-d[2]);
  camara.pitch=Math.asin(d[1]/Math.hypot(...d));
}
mirar([1.2,1.5,0]);
const limita=(v,a,b)=>Math.max(a,Math.min(b,v));
const suavitat=x=>{x=limita(x,0,1);return x*x*(3-2*x);};
function barreja(a,b,t) {return a.map((v,i)=>v+(b[i]-v)*suavitat(t));}
function pose(t) {
  if(t<1.2)return barreja(poses.inici,poses.apropar,t/1.2);
  if(t<2.15)return barreja(poses.apropar,poses.agafar,(t-1.2)/.95);
  if(t<2.65)return barreja(poses.agafar,poses.tancar,(t-2.15)/.5);
  if(t<3.9)return barreja(poses.tancar,poses.aixecar,(t-2.65)/1.25);
  if(t<4.8)return barreja(poses.aixecar,poses.girar,(t-3.9)/.9);
  if(t<5.15)return barreja(poses.girar,poses.enrere,(t-4.8)/.35);
  if(t<5.5)return barreja(poses.enrere,poses.deixar,(t-5.15)/.35);
  if(t<6.2)return barreja(poses.deixar,poses.final,(t-5.5)/.7);
  return barreja(poses.final,poses.inici,(t-6.2)/1.3);
}

// La posició de la pinça resulta d'encadenar base -> espatlla -> colze -> canell.
function matriuMà(a) {
  const m=mat4.create(); mat4.translate(m,m,[0,.25,0]);mat4.rotateY(m,m,a[0]);
  mat4.translate(m,m,[0,.93,0]);mat4.rotateZ(m,m,a[1]);
  mat4.translate(m,m,[1.4,0,0]);mat4.rotateZ(m,m,a[2]);
  mat4.translate(m,m,[1,0,0]);mat4.rotateZ(m,m,a[3]);
  return m;
}
function puntMà(a,x=.56) {
  const v=vec3.create();vec3.transformMat4(v,[x,0,0],matriuMà(a));return [...v];
}
function llançar() {
  const inici=puntMà(poses.deixar), fi=puntMà(poses.deixar,1.56);
  cub.agafat=false; cub.llencat=true; cub.pos=inici;
  cub.vel=fi.map((v,i)=>(v-inici[i])*3.65+(i===1?2:0));
  cub.rot=0;
}
function reiniciar() {
  temps=0;angles=[...poses.inici];reproduint=true;
  cub={pos:[...posicioInicialCub],vel:[0,0,0],agafat:false,llencat:false,rot:0};
  actualitzarUI();
}
function pausar() {reproduint=!reproduint;actualitzarUI();}
document.getElementById('play').onclick=pausar;
document.getElementById('reset').onclick=reiniciar;
document.getElementById('repetir').onchange=e=>repetir=e.target.checked;
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>canviarMode(Number(b.dataset.mode)));
function canviarMode(n) {
  mode=n;
  document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('actiu',Number(b.dataset.mode)===mode));
}
const inputs=[]; const panell=document.getElementById('articulacions');
articulacions.forEach(([nom,titol,min,max],i)=>{
  const el=document.createElement('div');el.className='articulacio';
  el.innerHTML=`<div><label for="a${i}">${titol}</label><output></output></div><input id="a${i}" type="range" min="${min}" max="${max}">`;
  panell.appendChild(el);
  const input=el.querySelector('input'),output=el.querySelector('output');
  inputs.push({input,output});
  input.oninput=()=>{
    reproduint=false;seleccionada=i;
    angles[i]=i===4?Number(input.value)/100:Number(input.value)*PI/180;
    actualitzarUI();
  };
});
function actualitzarUI() {
  document.getElementById('play').textContent=reproduint?'Pausar':'Reproduir';
  inputs.forEach(({input,output},i)=>{
    const v=Math.round(i===4?angles[i]*100:angles[i]*180/PI);
    input.value=v;output.textContent=v+(i===4?'%':'°');
  });
}

// 4. Navegació FPS amb teclat i ratolí.
document.addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
  tecles.add(e.code);
  if(e.repeat)return;
  if(e.code==='Space')pausar();
  if(e.code==='KeyR')reiniciar();
  if(e.code==='KeyZ')canviarMode(0);
  if(e.code==='KeyX')canviarMode(1);
  if(e.code==='KeyC')canviarMode(2);
  if(/^Digit[1-5]$/.test(e.code))seleccionada=Number(e.code.slice(-1))-1;
});
document.addEventListener('keyup',e=>tecles.delete(e.code));
window.addEventListener('blur',()=>tecles.clear());
canvas.onclick=()=>canvas.requestPointerLock();
document.addEventListener('mousemove',e=>{
  if(document.pointerLockElement!==canvas)return;
  camara.yaw-=e.movementX*.0025;
  camara.pitch=limita(camara.pitch-e.movementY*.0025,-1.42,1.42);
});
function moureCamara(dt) {
  const f=[Math.sin(camara.yaw),0,-Math.cos(camara.yaw)];
  const d=[Math.cos(camara.yaw),0,Math.sin(camara.yaw)];
  const v=dt*3;
  for(let i=0;i<3;i++) {
    if(tecles.has('KeyW'))camara.pos[i]+=f[i]*v;
    if(tecles.has('KeyS'))camara.pos[i]-=f[i]*v;
    if(tecles.has('KeyA'))camara.pos[i]-=d[i]*v;
    if(tecles.has('KeyD'))camara.pos[i]+=d[i]*v;
  }
  if(tecles.has('ArrowUp')||tecles.has('ArrowDown')) {
    const sign=tecles.has('ArrowUp')?1:-1;
    const [nom,titol,min,max]=articulacions[seleccionada];
    const k=seleccionada===4?1:PI/180;
    angles[seleccionada]=limita(angles[seleccionada]+sign*dt*k*65,min*k,max*k);
    reproduint=false;actualitzarUI();
  }
  camara.pos[1]=Math.max(.4,camara.pos[1]);
}
function animar(dt) {
  if(!reproduint)return;
  const anterior=temps; temps+=dt;
  if(anterior<5.5 && temps>=5.5)llançar();
  if(temps>=durada) {
    if(repetir)reiniciar();
    else {temps=durada;reproduint=false;actualitzarUI();}
  }
  angles=pose(temps);
  if(!cub.llencat)cub.agafat=temps>=2.65 && temps<5.5;
  if(cub.llencat){
    cub.vel[1]-=7.9*dt;
    for(let i=0;i<3;i++)cub.pos[i]+=cub.vel[i]*dt;
    cub.rot+=dt*5;
    if(cub.pos[1]<.25){cub.pos[1]=.25;cub.vel=[0,0,0];}
  }
  const etapes=['Aproximant-se al cub','Agafant el cub','Aixecant el cub','Preparant el llançament','Llançant el cub','Tornant a l’inici'];
  document.getElementById('estat').textContent=temps<2.15?etapes[0]:temps<2.65?etapes[1]:temps<3.9?etapes[2]:temps<5.15?etapes[3]:temps<5.6?etapes[4]:etapes[5];
  actualitzarUI();
}

// 5. Dibuix amb una pila de matrius per als objectes articulats.
let model=mat4.create(); const pila=[];
function guardar(){pila.push(mat4.clone(model));}
function recuperar(){model=pila.pop();}
function moure(x,y,z){mat4.translate(model,model,[x,y,z]);}
function girY(a){mat4.rotateY(model,model,a);}
function girZ(a){mat4.rotateZ(model,model,a);}
function girX(a){mat4.rotateX(model,model,a);}
const normalMatrix=new Float32Array(9),inv=mat4.create();
function dibuixar(nom,color) {
  const m=malles[nom];
  gl.uniformMatrix4fv(uniforms.model,false,model);
  mat4.invert(inv,model);mat4.transpose(inv,inv);
  for(let c=0;c<3;c++)for(let r=0;r<3;r++)normalMatrix[c*3+r]=inv[c*4+r];
  gl.uniformMatrix3fv(uniforms.normal,false,normalMatrix);
  gl.uniform3fv(uniforms.color,color);
  gl.bindVertexArray(m.vao);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mode===1?m.linies:m.triangles);
  gl.drawElements(mode===1?gl.LINES:gl.TRIANGLES,mode===1?m.nl:m.nt,gl.UNSIGNED_SHORT,0);
}
function peça(nom,x,y,z,sx,sy,sz,color) {
  guardar();moure(x,y,z);mat4.scale(model,model,[sx,sy,sz]);dibuixar(nom,color);recuperar();
}
const caixa=(x,y,z,sx,sy,sz,c)=>peça('cub',x,y,z,sx,sy,sz,c);
const cilindre=(x,y,z,sx,sy,sz,c)=>peça('cilindre',x,y,z,sx,sy,sz,c);
const esfera=(x,y,z,sx,sy,sz,c)=>peça('esfera',x,y,z,sx,sy,sz,c);
function escena() {
  model=mat4.create();
  caixa(0,-.08,0,12,.16,10,colors.terra); // terra
  caixa(2.546,.69,0,1.65,.16,1.40,colors.taula); // taula
  for(const x of [1.85,3.25])for(const z of [-.55,.55])caixa(x,.32,z,.12,.64,.12,colors.pota);
  // Con petit de referència: aporta una altra primitiva geomètrica.
  peça('con',3.1,.92,-.46,.22,.30,.22,colors.con);
}
function robot(a) {
  model=mat4.create();
  cilindre(0,.12,0,1.5,.24,1.5,colors.negre);
  moure(0,.25,0);girY(a[0]);
  caixa(0,.48,0,.50,.95,.5,colors.groc);
  moure(0,.93,0);girZ(a[1]);
  esfera(0,0,0,.48,.48,.48,colors.negre);
  caixa(.70,0,0,1.40,.26,.34,colors.groc);
  moure(1.4,0,0);girZ(a[2]);
  esfera(0,0,0,.42,.42,.42,colors.negre);
  caixa(.5,0,0,1.0,.22,.30,colors.groc);
  moure(1.0,0,0);girZ(a[3]);
  esfera(0,0,0,.32,.32,.32,colors.negre);
  caixa(.21,0,0,.4,.18,.23,colors.metall);
  for(const s of [-1,1]) {
    caixa(.55,0,s*(.32+.14*a[4]),.48,.13,.11,colors.metall);
  }
}
function dibuixarCub() {
  model=cub.agafat?matriuMà(angles):mat4.create();
  if(cub.agafat)moure(.56,0,0);
  else {
    moure(...cub.pos);
    if(cub.llencat){girX(cub.rot*.6);girY(cub.rot);}
  }
  caixa(0,0,0,.50,.50,.50,colors.cub);
}

const projeccio=mat4.create(),vista=mat4.create(),vp=mat4.create();
function render() {
  const pixelRatio=Math.min(window.devicePixelRatio||1,2);
  const w=Math.max(1,Math.floor(canvas.clientWidth*pixelRatio));
  const h=Math.max(1,Math.floor(canvas.clientHeight*pixelRatio));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  gl.viewport(0,0,w,h); gl.clearColor(.84,.89,.92,1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const y=camara.yaw,p=camara.pitch;
  const mirarA=[camara.pos[0]+Math.sin(y)*Math.cos(p),camara.pos[1]+Math.sin(p),camara.pos[2]-Math.cos(y)*Math.cos(p)];
  mat4.perspective(projeccio,PI/3.2,w/h,.1,70);
  mat4.lookAt(vista,camara.pos,mirarA,[0,1,0]);mat4.multiply(vp,projeccio,vista);
  gl.uniformMatrix4fv(uniforms.vp,false,vp);gl.uniform1i(uniforms.mode,mode);
  escena();robot(angles);dibuixarCub();
}
let ultim=0;
function fotograma(t) {
  const dt=ultim?limita((t-ultim)/1000,0,.05):0;ultim=t;
  moureCamara(dt);animar(dt);render();requestAnimationFrame(fotograma);
}
actualitzarUI();requestAnimationFrame(fotograma);
// Facilita comprovar que funcionen l'animació i les transformacions.
window.Practica2={reiniciar,canviarMode,puntMà,pose,estat:()=>({temps,angles,cub,mode})};
