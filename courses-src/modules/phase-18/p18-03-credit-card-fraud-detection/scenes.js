(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var MODES={
    bal:    {tp:91, fn:9,  fp:24, pill:'t = 0.20 · Catches 91% Fraud · Low OTP friction · Total Loss ₹1.9L/day'},
    strict: {tp:98, fn:2,  fp:88, pill:'t = 0.05 · Catches 98% Fraud · Angry users (heavy FP OTPs!) · Loss ₹3.1L/day'},
    loose:  {tp:48, fn:52, fp:4,  pill:'t = 0.70 · Very few OTPs · Misses 52% of real fraud! · Loss ₹7.6L/day'}
  };
  var fm='bal';
  function draw(ctx,proj,u,mk,t){
    var M=MODES[mk];
    var bars=[
      {n:'TP CAUGHT', v:M.tp, x:-72, c:'#34d399'},
      {n:'FN MISSED', v:M.fn, x:  0, c:'#ef4444'},
      {n:'FP OTP',    v:M.fp, x: 72, c:'#f59e0b'}
    ];
    bars.forEach(function(b,i){
      var h = Math.max(8, b.v * 1.15) + Math.sin(t*2+i)*1.5;
      var cy = 54 - h/2;
      E3.box3(ctx,proj,b.x*u,cy*u,0,36*u,h*u,36*u,b.c+'ee',b.c+'88',b.c+'66','#fff8');
      var tp = proj(b.x*u,(54-h-14)*u,0), bp = proj(b.x*u,68*u,0);
      E3.label3(ctx,b.v+'%',tp.x,tp.y,b.c,9.2);
      E3.label3(ctx,b.n,bp.x,bp.y,'#cbd5e1',7.6);
    });
  }
  E3.make3D('canvas-p183-hero',{yaw:0.42,pitch:0.24,orbit:0.16,cy:0.55,render:function(ctx,st,proj,u){draw(ctx,proj,u,'bal',st.time);}});
  var cF=E3.make3D('canvas-fraud-3d',{yaw:0.36,pitch:0.22,orbit:0.06,cy:0.55,zoom:1.06,render:function(ctx,st,proj,u){draw(ctx,proj,u,fm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-frm]')).forEach(function(b){
    b.onclick=function(){
      fm=b.dataset.frm;
      Array.prototype.slice.call(document.querySelectorAll('[data-frm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('frPill')||{}).textContent=MODES[fm].pill;
      cF.redraw(); C.award('explorer');
    };
  });
  var fnEl=document.getElementById('frFn'), fpEl=document.getElementById('frFp'), amtEl=document.getElementById('frAmt');
  function updL(){
    if(!fnEl) return;
    var fn=+fnEl.value, fp=+fpEl.value, amt=+amtEl.value;
    document.getElementById('frFnV').textContent=fn;
    document.getElementById('frFpV').textContent=fp;
    document.getElementById('frAmtV').textContent=amt;
    var fnCost = fn * amt, fpCost = fp * 50, tot = fnCost + fpCost;
    document.getElementById('frLossOut').textContent =
      'Missed Fraud Loss (FN × ₹'+amt.toLocaleString()+') : ₹' + fnCost.toLocaleString() + '\n' +
      'OTP Friction Cost (FP × ₹50)        : ₹' + fpCost.toLocaleString() + '\n' +
      '--------------------------------------------\n' +
      'TOTAL DAILY RISK LOSS               : ₹' + tot.toLocaleString();
  }
  if(fnEl){ fnEl.oninput=updL; fpEl.oninput=updL; amtEl.oninput=updL; updL(); }
})();
