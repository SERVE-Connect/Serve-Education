(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* Hero: Animated squashing/normalizing cloud into balanced sphere */
  var pts = [];
  for(var i=0; i<26; i++){
    var a=i*2.399, r=0.35+(i%5)*0.15;
    pts.push([Math.cos(a)*r, Math.sin(a)*r, Math.cos(i*1.7)*0.7]);
  }
  E3.make3D('canvas-p052-hero', {yaw:0.5, pitch:0.32, orbit:0.22, cy:0.52, render:function(ctx,st,proj,u){
    var m = 0.5 + 0.5*Math.sin(st.time*1.3);
    pts.forEach(function(p, i){
      var sx = p[0]*(110*(1-m) + 52*m)*u;
      var sy = p[1]*(22*(1-m) + 52*m)*u;
      var sz = p[2]*(18*(1-m) + 52*m)*u;
      var sp = proj(sx, sy, sz);
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 4.5*u, 0, Math.PI*2);
      ctx.fillStyle = (i%2 ? '#f472b6' : '#60a5fa') + 'dd'; ctx.fill();
    });
    var lp=proj(0,-72*u,0); E3.label3(ctx, m>0.5?'Scaled Unit Sphere':'Raw Skewed Cloud', lp.x, lp.y, '#fbcfe8', 9.2);
  }});

  /* 3D Rescaling Morph */
  var sMode='raw';
  var BASE=[];
  for(var k=0;k<16;k++){
    BASE.push([(k-7.5)/7.5, Math.sin(k*1.9)*0.8, Math.cos(k*1.3)*0.7, false]);
  }
  BASE.push([3.6, 0.2, -0.3, true]); // outlier!
  var SINFO = {
    raw: ['Raw: Price axis stretches 500× wider than Rating!', 'Distance models practically ignore Rating & Qty until scaled.'],
    std: ['StandardScaler: μ=0, σ=1 (outlier drags spread slightly)', 'Outlier sits far right while normal points cluster slightly left of 0.'],
    mm:  ['MinMaxScaler: [0, 1] — SQUASHED by outlier!', 'One ₹99k glitch crushes all normal orders into [0.00, 0.03] on X!'],
    rob: ['RobustScaler: Median=0, IQR=1 (IMMUNE to outlier!)', 'Normal orders form a gorgeous balanced sphere around origin (0,0,0)!']
  };
  var cS = E3.make3D('canvas-scale-3d', {yaw:0.46, pitch:0.32, orbit:0.10, cy:0.54, render:function(ctx,st,proj,u){
    E3.line3(ctx,proj(-105*u,0,0),proj(105*u,0,0),'#64748b88',1.2);
    E3.line3(ctx,proj(0,-65*u,0),proj(0,65*u,0),'#64748b88',1.2);
    E3.line3(ctx,proj(0,0,-65*u),proj(0,0,65*u),'#64748b88',1.2);
    BASE.forEach(function(p){
      var x=p[0], y=p[1], z=p[2], out=p[3];
      var px, py, pz;
      if(sMode==='raw'){ px=x*58*u; py=y*14*u; pz=z*12*u; if(out) px=115*u; }
      else if(sMode==='std'){ px=(out?88:x*34-12)*u; py=y*38*u; pz=z*36*u; }
      else if(sMode==='mm'){ px=(out?98:-62+x*9)*u; py=y*44*u; pz=z*40*u; }
      else { px=(out?98:x*48)*u; py=y*48*u; pz=z*46*u; }
      var sp=proj(px, py, pz);
      ctx.beginPath(); ctx.arc(sp.x, sp.y, (out?7.2:4.8)*u, 0, Math.PI*2);
      ctx.fillStyle = out ? '#ff9933' : '#f472b6dd'; ctx.fill();
      ctx.strokeStyle='#fff8'; ctx.lineWidth=1; ctx.stroke();
      if(out){ E3.label3(ctx,'₹99k outlier',sp.x,sp.y-12*u,'#ffbe55',8.4); }
    });
  }});
  Array.prototype.slice.call(document.querySelectorAll('[data-smode]')).forEach(function(b){
    b.onclick=function(){
      sMode=b.dataset.smode;
      Array.prototype.slice.call(document.querySelectorAll('[data-smode]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('scPill')||{}).textContent=SINFO[sMode][0];
      (document.getElementById('scTip')||{}).textContent=SINFO[sMode][1];
      cS.redraw(); C.award('explorer');
    };
  });
})();
