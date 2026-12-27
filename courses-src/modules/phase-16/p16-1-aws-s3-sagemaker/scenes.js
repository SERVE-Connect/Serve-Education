(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var MODES = {
    rt:    {pill:'Real-Time · Always-on low latency (<20 ms) · Best for UPI fraud & live search', endLbl:'REAL-TIME API', endSub:'24/7 warm', col:'#34d399'},
    srv:   {pill:'Serverless · Auto-scales to 0 when idle (cold-start ~1–3s) · Great for spiky traffic!', endLbl:'SERVERLESS', endSub:'Scale to 0', col:'#38bdf8'},
    batch: {pill:'Batch Transform · Spins up for nightly S3 scoring → stops to ₹0!', endLbl:'BATCH JOB', endSub:'Stop → ₹0', col:'#facc15'}
  };
  var mode = 'rt';
  var NODES = [
    {n:'IAM ROLE',  sub:'Least-Priv', x:-112, c:'#f43f5e'},
    {n:'AMAZON S3', sub:'ap-south-1', x: -56, c:'#f59e0b'},
    {n:'SAGEMAKER', sub:'Spot Train', x:   0, c:'#a78bfa'},
    {n:'ECR HUB',   sub:'Container',  x:  56, c:'#60a5fa'},
    {n:'ENDPOINT',  sub:'HTTPS',      x: 112, c:'#34d399'}
  ];

  function drawAws(ctx, proj, u, mk, t){
    var M = MODES[mk];
    for(var i=0; i<NODES.length-1; i++){
      E3.line3(ctx, proj(NODES[i].x*u, 0, 0), proj(NODES[i+1].x*u, 0, 0), M.col+'bb', 2.6);
    }
    NODES.forEach(function(nd, i){
      var isEnd = (i === 4);
      var bob = Math.sin(t*2 + i*0.9)*2.5;
      var col = isEnd ? M.col : nd.c;
      E3.box3(ctx, proj, nd.x*u, bob*u, 0, 28*u, 22*u, 24*u, col+'ee', col+'77', col+'77', '#fff8');
      var tp = proj(nd.x*u, (bob-20)*u, 0), bp = proj(nd.x*u, (bob+22)*u, 0);
      E3.label3(ctx, isEnd ? M.endLbl : nd.n, tp.x, tp.y, '#e2eeff', 7.8);
      E3.label3(ctx, isEnd ? M.endSub : nd.sub, bp.x, bp.y, '#94a3b8', 7.0);
    });
    var frac = (t * 0.45) % 1;
    var px = NODES[0].x + (NODES[4].x - NODES[0].x) * frac;
    E3.sphere3(ctx, proj(px*u, -4*u, 14*u), 4.6*u, M.col, M.col+'44');
  }

  E3.make3D('canvas-p161-hero', {yaw:0.25, pitch:0.24, orbit:0.10, cy:0.55, render:function(ctx,st,proj,u){ drawAws(ctx,proj,u,'rt',st.time); }});
  var cW = E3.make3D('canvas-aws-3d', {yaw:0.20, pitch:0.22, orbit:0.05, cy:0.55, zoom:1.06, render:function(ctx,st,proj,u){ drawAws(ctx,proj,u,mode,st.time); }});

  Array.prototype.slice.call(document.querySelectorAll('[data-awsm]')).forEach(function(b){
    b.onclick = function(){
      mode = b.dataset.awsm;
      Array.prototype.slice.call(document.querySelectorAll('[data-awsm]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      (document.getElementById('awsPill')||{}).textContent= MODES[mode].pill;
      cW.redraw(); C.award('explorer');
    };
  });

  var RATES = {standard:0.025, ia:0.0138, glacier:0.002};
  var gbEl = document.getElementById('awsGb'), tierEl = document.getElementById('awsTier'), hrsEl = document.getElementById('awsHrs'), spotEl = document.getElementById('awsSpot');
  function updCost(){
    if(!gbEl) return;
    var gb = +gbEl.value, hrs = +hrsEl.value, tier = tierEl.value, spot = spotEl.checked;
    document.getElementById('awsGbV').textContent = gb;
    document.getElementById('awsHrsV').textContent = hrs;
    var s3 = gb * RATES[tier];
    var gpuFull = hrs * 1.21;
    var gpu = spot ? gpuFull * 0.30 : gpuFull;
    var tot = s3 + gpu;
    var saved = gpuFull - gpu;
    document.getElementById('awsCostOut').textContent =
      'S3 Storage (' + tier + ') : $' + s3.toFixed(2) + ' / mo  (₹' + Math.round(s3*84).toLocaleString() + ')\n' +
      'Training GPU (ml.g5.xl): $' + gpu.toFixed(2) + ' / mo  (₹' + Math.round(gpu*84).toLocaleString() + ')' + (spot ? '  [Spot -70%!]' : '  [On-Demand]') + '\n' +
      '--------------------------------------------\n' +
      'TOTAL ESTIMATE         : $' + tot.toFixed(2) + ' / mo  (₹' + Math.round(tot*84).toLocaleString() + ')' + (spot ? '  (saved ₹'+Math.round(saved*84).toLocaleString()+'!)' : '');
  }
  if(gbEl){ gbEl.oninput = updCost; hrsEl.oninput = updCost; tierEl.onchange = updCost; spotEl.onchange = updCost; updCost(); }
})();
