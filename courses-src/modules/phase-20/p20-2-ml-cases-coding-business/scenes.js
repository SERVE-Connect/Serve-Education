(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var STEPS=[
    {n:'1 CLARIFY', c:'#60a5fa', p:'1. Clarify · User flow, latency SLA, offline vs online decision & asymmetric error costs!'},
    {n:'2 METRIC',  c:'#a78bfa', p:'2. Metric · Choose 1 north-star offline/online KPI + 1 guardrail protecting user experience!'},
    {n:'3 BASELINE',c:'#38bdf8', p:'3. Baseline · Ship heuristic → LightGBM first; earn complexity only if CV beats baseline!'},
    {n:'4 RISKS',   c:'#fb7185', p:'4. Risks · Call out leakage, cold-start, festive drift, delayed labels & fairness upfront!'},
    {n:'5 ROLLOUT', c:'#34d399', p:'5. Rollout · Shadow test → 5% canary → randomized A/B test with clear stop conditions!'}
  ];
  var sel=0;
  function draw(ctx,proj,u,si,t){
    STEPS.forEach(function(st,i){
      var hi=(i===si);
      var y=60-i*30+Math.sin(t*1.8+i*0.6)*1.4;
      E3.box3(ctx,proj,0,y*u,0,(148-i*14)*u,18*u,(76-i*6)*u,hi?st.c+'ff':st.c+'66',hi?st.c+'bb':st.c+'44',hi?st.c+'99':st.c+'33',hi?'#fff':'#fff4');
      E3.label3(ctx,st.n,proj(0,y*u,42*u).x,proj(0,y*u,42*u).y,hi?'#fff':'#cbd5e1',hi?8.8:7.4);
    });
  }
  E3.make3D('canvas-p202-hero',{yaw:0.46,pitch:0.26,orbit:0.14,cy:0.54,zoom:0.95,render:function(ctx,st,proj,u){draw(ctx,proj,u,2,st.time);}});
  var cC=E3.make3D('canvas-case-3d',{yaw:0.42,pitch:0.24,orbit:0.06,cy:0.54,zoom:0.98,render:function(ctx,st,proj,u){draw(ctx,proj,u,sel,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-csm]')).forEach(function(b){
    b.onclick=function(){
      sel=+b.dataset.csm;
      Array.prototype.slice.call(document.querySelectorAll('[data-csm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('csPill')||{}).textContent=STEPS[sel].p;
      (cC&&cC.redraw()); C.award('explorer');
    };
  });
  var CASES={
    eta:'CASE: Food-Delivery ETA (Swiggy/Zomato)\n• Primary Metric  : Pinball / Quantile Loss (late hurts 3× more than early!)\n• Guardrail       : Order cancellation rate & support tickets\n• Key Features    : Kitchen prep lag, distance, rain flag, rider density, hour sin/cos\n• Baseline → Best : City-hour median → LightGBM quantile (P50 & P90)\n• Biggest Risk    : Monsoon traffic drift & restaurant batch-marking orders "ready"',
    upi:'CASE: Real-Time UPI Fraud Scoring\n• Primary Metric  : PR-AUC offline, ₹ fraud saved net of OTP cost online\n• Guardrail       : Legit payment decline rate (< 0.1%) & p95 latency < 30 ms\n• Key Features    : 60s velocity, new-device flag, payee graph age, geo-jump km\n• Baseline → Best : Rule engine → Calibrated XGBoost (scale_pos_weight)\n• Biggest Risk    : 30-day chargeback label delay & adversarial drift',
    ott:'CASE: OTT Churn Retention Campaign\n• Primary Metric  : Incremental retained revenue (Uplift / net ₹ ROI)\n• Guardrail       : Discount budget cap & unsubscribe rate\n• Key Features    : Watch-hours delta (last 14d vs 60d), pause/search ratio, billing fails\n• Baseline → Best : Time-split LightGBM → Two-model uplift targeting\n• Biggest Risk    : Paying discounts to "sure things" who would have stayed anyway!'
  };
  var out=document.getElementById('bkOut');
  Array.prototype.slice.call(document.querySelectorAll('[data-bk]')).forEach(function(b){
    b.onclick=function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-bk]')).forEach(function(x){x.classList.toggle('light',x!==b);});
      out.textContent=CASES[b.dataset.bk];
      C.award('explorer');
    };
  });
  if(out) out.textContent=CASES.eta;
})();
