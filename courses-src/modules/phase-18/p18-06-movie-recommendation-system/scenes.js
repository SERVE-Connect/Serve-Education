(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var MOVS=[
    {k:'3idiots',     n:'3 Idiots',       x:-66,y:-18,z: 18,g:'d',c:'#facc15',v:[1,10,2]},
    {k:'tzp',         n:'Taare Zameen',   x:-48,y: -2,z: 32,g:'d',c:'#facc15',v:[0,10,1]},
    {k:'chhichhore',  n:'Chhichhore',     x:-76,y:  8,z:  4,g:'d',c:'#facc15',v:[1,9,2]},
    {k:'interstellar',n:'Interstellar',   x: 58,y:-24,z:-12,g:'s',c:'#38bdf8',v:[10,4,3]},
    {k:'inception',   n:'Inception',      x: 74,y: -4,z: 10,g:'s',c:'#38bdf8',v:[9,2,7]},
    {k:'martian',     n:'The Martian',    x: 46,y:-10,z:-28,g:'s',c:'#38bdf8',v:[10,5,1]},
    {k:'drishyam',    n:'Drishyam',       x:  0,y: 44,z:-22,g:'t',c:'#c084fc',v:[1,4,10]},
    {k:'andhadhun',   n:'Andhadhun',      x: 24,y: 34,z:-10,g:'t',c:'#c084fc',v:[1,2,10]},
    {k:'kahani',      n:'Kahaani',        x:-22,y: 40,z:-14,g:'t',c:'#c084fc',v:[0,3,9]}
  ];
  var mv='3idiots';
  function cos(a,b){
    var d=0,na=0,nb=0;
    for(var i=0;i<3;i++){d+=a[i]*b[i];na+=a[i]*a[i];nb+=b[i]*b[i];}
    return (na&&nb)?d/Math.sqrt(na*nb):0;
  }
  function draw(ctx,proj,u,sk,t){
    var seed=MOVS.filter(function(m){return m.k===sk;})[0];
    var spSeed=proj(seed.x*u,seed.y*u,seed.z*u);
    MOVS.forEach(function(m,i){
      var hit=(m.g===seed.g && m.k!==sk);
      var sp=proj(m.x*u,(m.y+Math.sin(t*2+i)*1.8)*u,m.z*u);
      if(hit) E3.line3(ctx,spSeed,sp,'#34d399ee',2.4);
      var rad = m.k===sk ? 8.2 : (hit ? 6.6 : 4.5);
      E3.sphere3(ctx,sp,rad*u,m.k===sk?'#fff':(hit?'#34d399':m.c+'aa'),hit?'#34d39933':null);
      E3.label3(ctx,m.n,sp.x,sp.y-11*u,m.k===sk?'#fff':(hit?'#6ee7b7':'#94a3b8'),hit||m.k===sk?8.4:7.2);
    });
  }
  E3.make3D('canvas-p186-hero',{yaw:0.42,pitch:0.26,orbit:0.15,cy:0.54,render:function(ctx,st,proj,u){draw(ctx,proj,u,'3idiots',st.time);}});
  var cR=E3.make3D('canvas-rec-3d',{yaw:0.38,pitch:0.26,orbit:0.06,cy:0.54,zoom:1.08,render:function(ctx,st,proj,u){draw(ctx,proj,u,mv,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-mv]')).forEach(function(b){
    b.onclick=function(){
      mv=b.dataset.mv;
      Array.prototype.slice.call(document.querySelectorAll('[data-mv]')).forEach(function(x){x.classList.toggle('on',x===b);});
      var seed=MOVS.filter(function(m){return m.k===mv;})[0];
      var nbrs=MOVS.filter(function(m){return m.k!==mv;}).map(function(m){return {n:m.n,s:cos(seed.v,m.v)};}).sort(function(a,b){return b.s-a.s;}).slice(0,2);
      (document.getElementById('mvPill')||{}).textContent='Seed: '+seed.n+' → Top Matches: '+nbrs[0].n+' ('+nbrs[0].s.toFixed(2)+') · '+nbrs[1].n+' ('+nbrs[1].s.toFixed(2)+')';
      cR.redraw(); C.award('explorer');
    };
  });
  var s1=document.getElementById('mvSci'), s2=document.getElementById('mvDra'), s3=document.getElementById('mvThr');
  function upd(){
    if(!s1) return;
    var v=[+s1.value,+s2.value,+s3.value];
    document.getElementById('mvSciV').textContent=v[0];
    document.getElementById('mvDraV').textContent=v[1];
    document.getElementById('mvThrV').textContent=v[2];
    var ranked=MOVS.map(function(m){return {n:m.n,s:cos(v,m.v)};}).sort(function(a,b){return b.s-a.s;}).slice(0,3);
    document.getElementById('mvOut').textContent='Your Top-3 Personalized Picks:\n' + ranked.map(function(r,i){return (i+1)+'. '+r.n+'  (cosine = '+r.s.toFixed(3)+')';}).join('\n');
  }
  if(s1){ s1.oninput=upd; s2.oninput=upd; s3.oninput=upd; upd(); }
})();
