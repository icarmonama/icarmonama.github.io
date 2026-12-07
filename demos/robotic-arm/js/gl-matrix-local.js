/*
 * Subconjunt compatible amb l'API de glMatrix 3 (mat4, vec3).
 * Inclòs localment perquè la pràctica funcioni també sense connexió.
 * API: create, clone, copy, identity, multiply, translate, scale,
 * rotateX/Y/Z, perspective, lookAt, invert, transpose, vec3.transformMat4.
 * La lògica d'escena fa servir la mateixa sintaxi que glMatrix.
 */
(function (global) {
  'use strict';
  const mat4 = {};
  mat4.create = function () { const o = new Float32Array(16); o[0]=o[5]=o[10]=o[15]=1; return o; };
  mat4.clone = function (a) { return new Float32Array(a); };
  mat4.copy = function (o, a) { o.set(a); return o; };
  mat4.identity = function(o) { o.fill(0); o[0]=o[5]=o[10]=o[15]=1; return o; };
  mat4.multiply = function(out, a, b) {
    const r = new Float32Array(16);
    for (let col=0; col<4; col++) for (let row=0; row<4; row++) {
      let v=0; for (let k=0;k<4;k++) v += a[k*4+row]*b[col*4+k];
      r[col*4+row] = v;
    }
    out.set(r); return out;
  };
  mat4.translate = function(out,a,v) {
    const t=mat4.create(); t[12]=v[0];t[13]=v[1];t[14]=v[2]; return mat4.multiply(out,a,t);
  };
  mat4.scale = function(out,a,v) {
    const t=mat4.create();t[0]=v[0];t[5]=v[1];t[10]=v[2]; return mat4.multiply(out,a,t);
  };
  mat4.rotateX = function(out,a,angle) {
    const c=Math.cos(angle),s=Math.sin(angle),t=mat4.create();
    t[5]=c;t[6]=s;t[9]=-s;t[10]=c; return mat4.multiply(out,a,t);
  };
  mat4.rotateY = function(out,a,angle) {
    const c=Math.cos(angle),s=Math.sin(angle),t=mat4.create();
    t[0]=c;t[2]=-s;t[8]=s;t[10]=c; return mat4.multiply(out,a,t);
  };
  mat4.rotateZ = function(out,a,angle) {
    const c=Math.cos(angle),s=Math.sin(angle),t=mat4.create();
    t[0]=c;t[1]=s;t[4]=-s;t[5]=c; return mat4.multiply(out,a,t);
  };
  mat4.perspective = function(out, fovy, aspect, near, far) {
    const f=1/Math.tan(fovy/2),nf=1/(near-far);out.fill(0);
    out[0]=f/aspect;out[5]=f;out[10]=(far+near)*nf;out[11]=-1;
    out[14]=2*far*near*nf;return out;
  };
  mat4.lookAt = function(out, eye, center, up) {
    let zx=eye[0]-center[0],zy=eye[1]-center[1],zz=eye[2]-center[2];
    let len=Math.hypot(zx,zy,zz)||1;zx/=len;zy/=len;zz/=len;
    let xx=up[1]*zz-up[2]*zy,xy=up[2]*zx-up[0]*zz,xz=up[0]*zy-up[1]*zx;
    len=Math.hypot(xx,xy,xz)||1;xx/=len;xy/=len;xz/=len;
    const yx=zy*xz-zz*xy, yy=zz*xx-zx*xz, yz=zx*xy-zy*xx;
    out[0]=xx;out[1]=yx;out[2]=zx;out[3]=0;
    out[4]=xy;out[5]=yy;out[6]=zy;out[7]=0;
    out[8]=xz;out[9]=yz;out[10]=zz;out[11]=0;
    out[12]=-(xx*eye[0]+xy*eye[1]+xz*eye[2]);
    out[13]=-(yx*eye[0]+yy*eye[1]+yz*eye[2]);
    out[14]=-(zx*eye[0]+zy*eye[1]+zz*eye[2]);out[15]=1;
    return out;
  };
  mat4.invert = function(out,a) {
    const m=a,inv=new Float32Array(16);
    const b00=m[0]*m[5]-m[1]*m[4],b01=m[0]*m[6]-m[2]*m[4],b02=m[0]*m[7]-m[3]*m[4],
      b03=m[1]*m[6]-m[2]*m[5],b04=m[1]*m[7]-m[3]*m[5],b05=m[2]*m[7]-m[3]*m[6],
      b06=m[8]*m[13]-m[9]*m[12],b07=m[8]*m[14]-m[10]*m[12],b08=m[8]*m[15]-m[11]*m[12],
      b09=m[9]*m[14]-m[10]*m[13],b10=m[9]*m[15]-m[11]*m[13],b11=m[10]*m[15]-m[11]*m[14];
    let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;
    if(!det) return null; det=1/det;
    inv[0]=(m[5]*b11-m[6]*b10+m[7]*b09)*det;
    inv[1]=(-m[1]*b11+m[2]*b10-m[3]*b09)*det;
    inv[2]=(m[13]*b05-m[14]*b04+m[15]*b03)*det;
    inv[3]=(-m[9]*b05+m[10]*b04-m[11]*b03)*det;
    inv[4]=(-m[4]*b11+m[6]*b08-m[7]*b07)*det;
    inv[5]=(m[0]*b11-m[2]*b08+m[3]*b07)*det;
    inv[6]=(-m[12]*b05+m[14]*b02-m[15]*b01)*det;
    inv[7]=(m[8]*b05-m[10]*b02+m[11]*b01)*det;
    inv[8]=(m[4]*b10-m[5]*b08+m[7]*b06)*det;
    inv[9]=(-m[0]*b10+m[1]*b08-m[3]*b06)*det;
    inv[10]=(m[12]*b04-m[13]*b02+m[15]*b00)*det;
    inv[11]=(-m[8]*b04+m[9]*b02-m[11]*b00)*det;
    inv[12]=(-m[4]*b09+m[5]*b07-m[6]*b06)*det;
    inv[13]=(m[0]*b09-m[1]*b07+m[2]*b06)*det;
    inv[14]=(-m[12]*b03+m[13]*b01-m[14]*b00)*det;
    inv[15]=(m[8]*b03-m[9]*b01+m[10]*b00)*det;
    out.set(inv);return out;
  };
  mat4.transpose = function(out,a) {
    const t=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++) t[j*4+i]=a[i*4+j];
    out.set(t);return out;
  };
  const vec3={
    create:()=>new Float32Array(3),
    fromValues:(x,y,z)=>new Float32Array([x,y,z]),
    transformMat4:function(out,a,m) {
      const x=a[0],y=a[1],z=a[2],w=m[3]*x+m[7]*y+m[11]*z+m[15]||1;
      out[0]=(m[0]*x+m[4]*y+m[8]*z+m[12])/w;
      out[1]=(m[1]*x+m[5]*y+m[9]*z+m[13])/w;
      out[2]=(m[2]*x+m[6]*y+m[10]*z+m[14])/w;return out;
    }
  };
  global.glMatrix={mat4,vec3};
})(window);
