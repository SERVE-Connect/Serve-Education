(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var STAGES = [
    {n:'RAW DATA', x:-120, y:  0, c:'#60a5fa'},
    {n:'VALIDATE', x: -65, y:-26, c:'#facc15'},
    {n:'FEATURES', x: -10, y:  8, c:'#a78bfa'},
    {n:'TRAIN',    x:  42, y:-20, c:'#38bdf8'},
    {n:'EVAL GATE',x:  90, y: 12, c:'#f97316'},
    {n:'REGISTRY', x: 132, y:-10, c:'#34d399'}
  ];
  var DAGS = {
    pass: {okTo:5, failAt:-1, col:'#34d399', pill:'Run B · F1 = 0.89, p95 = 14 ms → Gate PASSED → Promoted to Production v2.1.0!'},
    base: {okTo:4, failAt: 4, col:'#fbbf24', pill:'Run A · Baseline LogReg F1 = 0.78 < 0.85 gate → Logged to MLflow, NOT promoted.'},
    fail: {okTo:1, failAt: 1, col:'#fb7185', pill:'Run C · Data Validation FAILED (missing plan_type column) → Stopped early!'}
  };
  var dmode = 'pass';

  function drawDag(ctx, proj, u, mk, t){
    var D = DAGS[mk];
    for(var i=0; i<STAGES.length-1; i++){
      var a = proj(STAGES[i].x*u, STAGES[i].y*u, 0);
      var b = proj(STAGES[i+1].x*u, STAGES[i+1].y*u, 0);
      var live = (D.failAt < 0) || (i < D.failAt);
      E3.line3(ctx, a, b, live ? D.col+'cc' : '#47556955', live ? 2.6 : 1.3);
    }
    STAGES.forEach(function(st, i){
      var isFail = (i === D.failAt);
      var done = (D.failAt < 0) || (i < D.failAt);
      var z = (i % 2 === 0 ? -12 : 12);
      var by = st.y + Math.sin(t*2 + i*0.8)*2.5;
      var top = isFail ? '#fb7185ee' : (done ? st.c+'ee' : '#33415599');
      var sd  = isFail ? '#e11d4888' : (done ? st.c+'77' : '#1e293b88');
      E3.box3(ctx, proj, st.x*u, by*u, z*u, 26*u, 18*u, 22*u, top, sd, sd, done||isFail?'#fff8':'#64748b44');
      var lp = proj(st.x*u, (by-18)*u, z*u);
      E3.label3(ctx, st.n, lp.x, lp.y, isFail ? '#fda4af' : (done ? '#e2eeff' : '#64748b'), 7.6);
    });
    var idx = Math.min(D.okTo, Math.floor((t*1.1) % (D.okTo + 1)));
    var p = proj(STAGES[idx].x*u, STAGES[idx].y*u, (idx%2===0?-12:12)*u);
    E3.sphere3(ctx, p, 4.8*u, D.col, D.col+'44');
  }

  E3.make3D('canvas-p151-hero', {yaw:0.24, pitch:0.24, orbit:0.10, cy:0.54, render:function(ctx,st,proj,u){ drawDag(ctx,proj,u,'pass',st.time); }});
  var cG = E3.make3D('canvas-mlops-dag', {yaw:0.18, pitch:0.22, orbit:0.05, cy:0.54, zoom:1.05, render:function(ctx,st,proj,u){ drawDag(ctx,proj,u,dmode,st.time); }});

  Array.prototype.slice.call(document.querySelectorAll('[data-dag]')).forEach(function(b){
    b.onclick = function(){
      dmode = b.dataset.dag;
      Array.prototype.slice.call(document.querySelectorAll('[data-dag]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      (document.getElementById('dagPill')||{}).textContent= DAGS[dmode].pill;
      (cG&&cG.redraw()); C.award('explorer');
    };
  });

  var RUNS = [
    {id:'run-01', model:'LogReg (baseline)', f1:0.78, auc:0.84, lat:4,  stage:'Archived'},
    {id:'run-02', model:'RandomForest-200',  f1:0.86, auc:0.91, lat:28, stage:'Staging'},
    {id:'run-03', model:'LightGBM-tuned',    f1:0.89, auc:0.94, lat:14, stage:'Production'},
    {id:'run-04', model:'MegaStack-500',     f1:0.90, auc:0.95, lat:135,stage:'Rejected (SLA)'}
  ];
  var tblWrap = document.getElementById('mlfTblWrap'), gateOut = document.getElementById('mlfGateOut');
  function renderRuns(key, desc){
    if(!tblWrap) return;
    var rows = RUNS.slice().sort(function(a,b){ return desc ? (b[key]-a[key]) : (a[key]-b[key]); });
    tblWrap.innerHTML = '<table><thead><tr><th>Run ID</th><th>Model</th><th>Val F1</th><th>ROC-AUC</th><th>p95 Latency</th><th>Gate</th><th></th></tr></thead><tbody>' +
      rows.map(function(r){
        var ok = r.f1 >= 0.85 && r.lat <= 50;
        return '<tr><td><code>'+r.id+'</code></td><td>'+r.model+'</td><td><b>'+r.f1.toFixed(2)+'</b></td><td>'+r.auc.toFixed(2)+'</td><td>'+r.lat+' ms</td><td>'+(ok?'✅ PASS':'❌ BLOCK')+'</td><td><button type="button" class="btn light small" data-prom="'+r.id+'">Promote</button></td></tr>';
      }).join('') + '</tbody></table>';
    Array.prototype.slice.call(tblWrap.querySelectorAll('[data-prom]')).forEach(function(btn){
      btn.onclick = function(){
        var r = RUNS.filter(function(x){ return x.id===btn.dataset.prom; })[0];
        if(r.f1 >= 0.85 && r.lat <= 50){
          gateOut.textContent = 'PROMOTED ' + r.id + ' (' + r.model + ') → Production!\nPassed both gates: F1 ' + r.f1 + ' ≥ 0.85 AND latency ' + r.lat + ' ms ≤ 50 ms.';
        } else {
          gateOut.textContent = 'BLOCKED ' + r.id + ' (' + r.model + ')!\n' + (r.f1 < 0.85 ? 'F1 too low ('+r.f1+' < 0.85). ' : '') + (r.lat > 50 ? 'Latency SLA violated ('+r.lat+' ms > 50 ms)!' : '');
        }
        C.award('explorer');
      };
    });
  }
  if(tblWrap){
    document.getElementById('mlfSortF1').onclick = function(){ renderRuns('f1', true); };
    document.getElementById('mlfSortLat').onclick = function(){ renderRuns('lat', false); };
    document.getElementById('mlfSortAuc').onclick = function(){ renderRuns('auc', true); };
    renderRuns('f1', true);
    gateOut.textContent = 'Click "Promote" on any run to test the F1 ≥ 0.85 & latency ≤ 50 ms gate!';
  }
})();
