(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var SMART = [
    {n:'L1 · python:3.12-slim', cached:true,  t:'0s'},
    {n:'L2 · COPY req.txt',     cached:true,  t:'0s'},
    {n:'L3 · RUN pip install',  cached:true,  t:'0s'},
    {n:'L4 · COPY app.py',      cached:false, t:'1.8s'},
    {n:'Container (R/W thin)',  cached:false, t:'live'}
  ];
  var SLOW = [
    {n:'L1 · python:3.12-slim', cached:true,  t:'0s'},
    {n:'L2 · COPY . . (EDITED)',cached:false, t:'3s'},
    {n:'L3 · RUN pip install',  cached:false, t:'42s!'},
    {n:'L4 · CMD streamlit',    cached:false, t:'0.2s'},
    {n:'Container (R/W thin)',  cached:false, t:'live'}
  ];
  var dkm = 'smart';

  function drawStack(ctx, proj, u, mode, t){
    var arr = mode === 'smart' ? SMART : SLOW;
    var base = 66;
    arr.forEach(function(ly, i){
      var y = base - i*32 + Math.sin(t*1.6 + i*0.5)*1.6;
      var isLive = (i === arr.length - 1);
      var colTop = isLive ? '#38bdf8dd' : (ly.cached ? '#10b981dd' : '#f43f5edd');
      var colSide = isLive ? '#0284c788' : (ly.cached ? '#05966988' : '#e11d4888');
      var h = isLive ? 14 : 20;
      E3.box3(ctx, proj, 0, y*u, 0, 148*u, h*u, 82*u, colTop, colSide, colSide, '#fff7');
      var lblP = proj(88*u, y*u, 0);
      E3.label3(ctx, ly.n + '  [' + (isLive ? 'R/W' : (ly.cached ? 'HIT' : 'REBUILD ' + ly.t)) + ']', lblP.x, lblP.y + 3*u, isLive ? '#7dd3fc' : (ly.cached ? '#6ee7b7' : '#fda4af'), 8.2, 'left');
    });
    var hp = proj(0, -90*u, 0);
    E3.label3(ctx, mode === 'smart' ? 'REBUILD: 1.8 s (3/4 cached)' : 'REBUILD: 45.2 s (CACHE BUSTED!)', hp.x, hp.y, mode === 'smart' ? '#34d399' : '#fb7185', 9.6);
  }

  E3.make3D('canvas-p142-hero', {yaw:0.55, pitch:0.26, orbit:0.16, cy:0.54, zoom:0.95, render:function(ctx,st,proj,u){ drawStack(ctx,proj,u,'smart',st.time); }});
  var cD = E3.make3D('canvas-docker-3d', {yaw:0.46, pitch:0.26, orbit:0.06, cy:0.54, zoom:0.98, render:function(ctx,st,proj,u){ drawStack(ctx,proj,u,dkm,st.time); }});

  Array.prototype.slice.call(document.querySelectorAll('[data-dkm]')).forEach(function(b){
    b.onclick = function(){
      dkm = b.dataset.dkm;
      Array.prototype.slice.call(document.querySelectorAll('[data-dkm]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      (document.getElementById('dkPill')||{}).textContent= dkm === 'smart'
        ? 'Smart Order · pip install CACHED (0s) → Rebuild = 1.8 s!'
        : 'Slow Order · Editing app.py invalidates pip install → Rebuild = 45.2 s!';
      (cD&&cD.redraw()); C.award('explorer');
    };
  });

  var checks = ['dkSlim','dkOrder','dkIgnore','dkUser'].map(function(id){ return document.getElementById(id); });
  function updOpt(){
    var slim = checks[0].checked, ord = checks[1].checked, ign = checks[2].checked, usr = checks[3].checked;
    var mb = (slim ? 160 : 980) + 190 + (ign ? 8 : 420);
    var sec = ord ? 1.8 : 45.2;
    var risk = usr ? 'LOW (non-root appuser)' : 'HIGH (running as root!)';
    document.getElementById('dkStats').textContent =
      'Estimated image size : ' + mb + ' MB\n' +
      'Code-edit rebuild    : ' + sec.toFixed(1) + ' s\n' +
      'Secrets / bloat risk : ' + (ign ? 'Clean (.dockerignore active)' : 'WARNING: .env / .git / data/ copied!') + '\n' +
      'Runtime privilege    : ' + risk;
  }
  if(checks[0]){ checks.forEach(function(el){ el.onchange = updOpt; }); updOpt(); }
})();
