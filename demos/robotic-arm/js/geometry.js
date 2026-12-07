/* Malles de triangles procedurals: cúbic, cilindre, con i esfera. */
(function(global) {
  'use strict';
  function cub() {
    const faces=[
      {n:[1,0,0],c:[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]},
      {n:[-1,0,0],c:[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]},
      {n:[0,1,0],c:[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]]},
      {n:[0,-1,0],c:[[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]]},
      {n:[0,0,1],c:[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]},
      {n:[0,0,-1],c:[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]}
    ];
    const p=[],n=[],indices=[];
    for (const face of faces) {
      const k=p.length/3;
      for(const c of face.c){p.push(...c.map(v=>v*.5));n.push(...face.n);}
      indices.push(k,k+1,k+2,k,k+2,k+3);
    }
    return {p,n,indices};
  }
  function cilindro(segments=24,topRadius=.5,bottomRadius=.5) {
    const p=[],n=[],indices=[];
    for(let i=0;i<=segments;i++) {
      const a=2*Math.PI*i/segments,c=Math.cos(a),s=Math.sin(a);
      const slope=bottomRadius-topRadius,norm=Math.hypot(c,s,slope);
      p.push(topRadius*c,.5,topRadius*s,bottomRadius*c,-.5,bottomRadius*s);
      n.push(c/norm,slope/norm,s/norm,c/norm,slope/norm,s/norm);
    }
    for(let i=0;i<segments;i++) {const k=i*2;indices.push(k,k+1,k+2,k+2,k+1,k+3);}
    const topCenter=p.length/3;p.push(0,.5,0);n.push(0,1,0);
    const bottomCenter=p.length/3;p.push(0,-.5,0);n.push(0,-1,0);
    for(let i=0;i<segments;i++) {
      let a=2*Math.PI*i/segments,b=2*Math.PI*(i+1)/segments;
      let k=p.length/3;p.push(topRadius*Math.cos(a),.5,topRadius*Math.sin(a),topRadius*Math.cos(b),.5,topRadius*Math.sin(b));n.push(0,1,0,0,1,0);indices.push(topCenter,k,k+1);
      k=p.length/3;p.push(bottomRadius*Math.cos(a),-.5,bottomRadius*Math.sin(a),bottomRadius*Math.cos(b),-.5,bottomRadius*Math.sin(b));n.push(0,-1,0,0,-1,0);indices.push(bottomCenter,k+1,k);
    }
    return {p,n,indices};
  }
  function esfera(lat=16,lon=24) {
    const p=[],n=[],indices=[];
    for(let i=0;i<=lat;i++) {
      const a=Math.PI*i/lat;
      for(let j=0;j<=lon;j++) {
        const b=2*Math.PI*j/lon,x=Math.sin(a)*Math.cos(b),y=Math.cos(a),z=Math.sin(a)*Math.sin(b);
        p.push(x*.5,y*.5,z*.5);n.push(x,y,z);
      }
    }
    for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){
      const k=i*(lon+1)+j;indices.push(k,k+lon+1,k+1,k+1,k+lon+1,k+lon+2);
    }
    return {p,n,indices};
  }
  global.Malles={cub:cub(),cilindre:cilindro(),con:cilindro(24,0,.5),esfera:esfera()};
})(window);
