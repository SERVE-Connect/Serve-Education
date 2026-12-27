(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var MODES = {
    ok:     {pill:'200 OK · Client → Gateway → Pydantic ✓ → Joblib (3 ms) → {"price_lakh": 96.4}', stopAt:4, col:'#34d399', lbl:'200 OK'},
    bad:    {pill:'422 Unprocessable · Stopped at Pydantic Validator! Model untouched (0.4 ms)', stopAt:2, col:'#fb7185', lbl:'422 BLOCKED'},
    health: {pill:'200 OK · GET /health checks RAM model version — skips inference (0.2 ms)', stopAt:1, col:'#38bdf8', lbl:'HEALTH OK'}
  };
  var mode = 'ok';
  var NODES = [
    {n:'CLIENT',   sub:'App / Web',   x:-110, c:'#60a5fa'},
    {n:'GATEWAY',  sub:'REST / HTTP', x: -55, c:'#38bdf8'},
    {n:'PYDANTIC', sub:'Schema',      x:   0, c:'#facc15'},
    {n:'JOBLIB',   sub:'Model RAM',   x:  55, c:'#a78bfa'},
    {n:'JSON OUT', sub:'Response',    x: 110, c:'#34d399'}
  ];

  function drawPipe(ctx, proj, u, mk, t){
    var M = MODES[mk];
    var stopX = NODES[M.stopAt].x;
    for(var i=0; i<NODES.length-1; i++){
      var a = proj(NODES[i].x*u, 0, 0), b = proj(NODES[i+1].x*u, 0, 0);
      var active = i < M.stopAt;
      E3.line3(ctx, a, b, active ? M.col+'cc' : '#47556966', active ? 3.2 : 1.5);
    }
    NODES.forEach(function(nd, idx){
      var hit = idx <= M.stopAt;
      var bob = Math.sin(t*2.4 + idx*0.7) * 3;
      var isFail = (mk === 'bad' && idx === 2);
      var top = isFail ? '#fb7185ee' : (hit ? nd.c+'ee' : '#33415599');
      var sd  = isFail ? '#e11d4888' : (hit ? nd.c+'77' : '#1e293b88');
      E3.box3(ctx, proj, nd.x*u, bob*u, 0, 28*u, 22*u, 24*u, top, sd, sd, hit?'#fff8':'#64748b44');
      var p = proj(nd.x*u, (bob-20)*u, 0);
      E3.label3(ctx, nd.n, p.x, p.y, hit ? '#e2eeff' : '#64748b', 8.2);
      var pb = proj(nd.x*u, (bob+22)*u, 0);
      E3.label3(ctx, nd.sub, pb.x, pb.y, hit ? '#94a3b8' : '#475569', 7.2);
    });
    // Animated request packet traveling from Client to stopX
    var span = Math.max(1, stopX - NODES[0].x);
    var frac = (t * 0.55) % 1;
    var px = NODES[0].x + span * frac;
    var pp = proj(px*u, -4*u, 14*u);
    E3.sphere3(ctx, pp, 5.2*u, M.col, M.col+'44');
    var lp = proj(0, -48*u, 0);
    E3.label3(ctx, M.lbl, lp.x, lp.y, M.col, 10.2);
  }

  E3.make3D('canvas-p141-hero', {yaw:0.26, pitch:0.24, orbit:0.10, cy:0.55, render:function(ctx,st,proj,u){ drawPipe(ctx,proj,u,'ok',st.time); }});
  var cA = E3.make3D('canvas-api-3d', {yaw:0.20, pitch:0.22, orbit:0.05, cy:0.55, zoom:1.08, render:function(ctx,st,proj,u){ drawPipe(ctx,proj,u,mode,st.time); }});

  Array.prototype.slice.call(document.querySelectorAll('[data-apim]')).forEach(function(b){
    b.onclick = function(){
      mode = b.dataset.apim;
      Array.prototype.slice.call(document.querySelectorAll('[data-apim]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      (document.getElementById('apiPill')||{}).textContent= MODES[mode].pill;
      if(cA) cA.redraw();
      C.award('explorer');
    };
  });

  var areaEl = document.getElementById('apiArea'), bhkEl = document.getElementById('apiBhk'), cityEl = document.getElementById('apiCity');
  var outEl = document.getElementById('apiOut'), noteEl = document.getElementById('apiStatusNote');
  function runReq(){
    if(!areaEl || !bhkEl || !cityEl || !outEl) return;
    var area = +areaEl.value, bhk = +bhkEl.value, city = cityEl.value;
    document.getElementById('apiAreaV').textContent = area;
    document.getElementById('apiBhkV').textContent = bhk;
    var errs = [];
    if(area <= 100) errs.push({loc:['body','area_sqft'], msg:'Input should be greater than 100'});
    if(bhk < 1 || bhk > 6) errs.push({loc:['body','bedrooms'], msg:'Input should be between 1 and 6'});
    if(!city || city.trim().length < 2) errs.push({loc:['body','city'], msg:'String should have at least 2 characters'});
    if(errs.length){
      noteEl.textContent = 'HTTP 422 Unprocessable Entity (model NOT called!)';
      outEl.textContent = JSON.stringify({status:422, detail:errs}, null, 2);
      mode = 'bad';
    } else {
      var mult = city === 'Mumbai' ? 0.0155 : (city === 'Bengaluru' ? 0.0088 : 0.0074);
      var pred = +(area * mult + bhk * 4.2 + 8.5).toFixed(2);
      noteEl.textContent = 'HTTP 200 OK · latency 3.1 ms';
      outEl.textContent = JSON.stringify({status:200, request:{area_sqft:area, bedrooms:bhk, city:city}, response:{price_lakh:pred, currency:'INR', model_version:'1.2.0'}}, null, 2);
      mode = 'ok';
    }
    Array.prototype.slice.call(document.querySelectorAll('[data-apim]')).forEach(function(x){ x.classList.toggle('on', x.dataset.apim===mode); });
    (document.getElementById('apiPill')||{}).textContent= MODES[mode].pill;
    if(cA) cA.redraw();
  }
  if(areaEl){
    areaEl.oninput = runReq; bhkEl.oninput = runReq; cityEl.onchange = runReq;
    document.getElementById('apiSendBtn').onclick = function(){ runReq(); C.award('explorer'); };
    document.getElementById('apiBadBtn').onclick = function(){ areaEl.value = -100; bhkEl.value = 0; cityEl.value = ''; runReq(); C.award('explorer'); };
    runReq();
  }
})();
