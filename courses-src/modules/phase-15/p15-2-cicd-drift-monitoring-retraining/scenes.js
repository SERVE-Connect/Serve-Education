(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  function gauss(x, mu, sig){ var z = (x - mu) / sig; return Math.exp(-0.5*z*z); }
  function computePsi(shift){
    var bins = [-3,-2,-1,0,1,2,3,4], e = [], a = [], te = 0, ta = 0;
    bins.forEach(function(b){ var ve = gauss(b, 0, 1)+0.001, va = gauss(b, shift, 1.05)+0.001; e.push(ve); a.push(va); te+=ve; ta+=va; });
    var psi = 0;
    for(var i=0; i<bins.length; i++){
      var pe = e[i]/te, pa = a[i]/ta;
      psi += (pa - pe) * Math.log(pa / pe);
    }
    return psi;
  }

  var shift = 0.3;
  function drawDrift(ctx, proj, u, sh, t){
    // Base grid
    for(var gx=-120; gx<=120; gx+=40){
      E3.line3(ctx, proj(gx*u, 52*u, -60*u), proj(gx*u, 52*u, 60*u), '#33415555', 0.9);
    }
    E3.line3(ctx, proj(-120*u, 52*u, -60*u), proj(120*u, 52*u, -60*u), '#47556966', 1.1);
    E3.line3(ctx, proj(-120*u, 52*u,  60*u), proj(120*u, 52*u,  60*u), '#47556966', 1.1);

    // Draw two 3D ridges: Training Baseline (z = -28, cyan) and Serving Live (z = +28, coral)
    function drawRidge(mu, z, col, fillCol){
      var pts = [];
      for(var i=-24; i<=24; i++){
        var xval = i / 6.0;
        var h = gauss(xval, mu, 1.0) * 86 + Math.sin(t*2 + i*0.2)*1.2;
        pts.push(proj((i*4.6)*u, (52 - h)*u, z*u));
      }
      var poly = pts.slice();
      poly.push(proj(24*4.6*u, 52*u, z*u));
      poly.push(proj(-24*4.6*u, 52*u, z*u));
      E3.poly3(ctx, poly, fillCol, col, 2.2);
    }
    drawRidge(0, -26, '#38bdf8', 'rgba(56,189,248,0.28)');
    var psi = computePsi(sh);
    var sev = psi >= 0.25 ? '#fb7185' : (psi >= 0.10 ? '#facc15' : '#34d399');
    var sevF = psi >= 0.25 ? 'rgba(251,113,133,0.34)' : (psi >= 0.10 ? 'rgba(250,204,21,0.28)' : 'rgba(52,211,153,0.28)');
    drawRidge(sh, 26, sev, sevF);

    var p1 = proj(0, -48*u, -26*u), p2 = proj(sh*26*u, -48*u, 26*u);
    E3.label3(ctx, 'TRAIN BASELINE', p1.x, p1.y, '#7dd3fc', 8.2);
    E3.label3(ctx, 'LIVE SERVING', p2.x, p2.y, sev, 8.2);
    var pGap = proj((sh*13)*u, -64*u, 0);
    E3.label3(ctx, 'PSI = ' + psi.toFixed(2), pGap.x, pGap.y, sev, 10.2);
  }

  E3.make3D('canvas-p152-hero', {yaw:0.42, pitch:0.28, orbit:0.12, cy:0.56, render:function(ctx,st,proj,u){ drawDrift(ctx,proj,u,1.1+Math.sin(st.time*0.7)*0.4,st.time); }});
  var cDr = E3.make3D('canvas-drift-3d', {yaw:0.32, pitch:0.30, orbit:0.04, cy:0.56, zoom:1.06, render:function(ctx,st,proj,u){ drawDrift(ctx,proj,u,shift,st.time); }});

  var sl = document.getElementById('drShift');
  function updD(){
    if(!sl) return;
    shift = +sl.value;
    (document.getElementById('drShiftV')||{}).textContent= shift.toFixed(2);
    var psi = computePsi(shift);
    var msg = psi >= 0.25 ? 'MAJOR DRIFT (≥ 0.25) — Trigger Retrain Check!' : (psi >= 0.10 ? 'MODERATE SHIFT (0.10–0.25) — Monitor Closely' : 'HEALTHY (< 0.10) — Keep Serving!');
    (document.getElementById('drPill')||{}).textContent= 'PSI = ' + psi.toFixed(2) + ' · ' + msg;
    (cDr&&cDr.redraw());
  }
  if(sl){ sl.oninput = function(){ updD(); C.award('explorer'); }; updD(); }

  var EVENTS = [
    {day:'Day 3',  name:'UPI order size tiny blip', psi:0.08, daysSince:10, note:'Normal noise'},
    {day:'Day 12', name:'Diwali weekend surge',     psi:0.29, daysSince:9,  note:'Real shift!'},
    {day:'Day 15', name:'Post-Diwali aftershock',   psi:0.27, daysSince:3,  note:'Inside cooldown if ≥ 4d'},
    {day:'Day 28', name:'Permanent inflation drift',psi:0.36, daysSince:16, note:'Retrain + validate'}
  ];
  var rPsi = document.getElementById('retPsi'), rCool = document.getElementById('retCool'), rOut = document.getElementById('retOut');
  function updRet(){
    if(!rPsi || !rCool || !rOut) return;
    var thr = +rPsi.value, cool = +rCool.value;
    document.getElementById('retPsiV').textContent = thr.toFixed(2);
    document.getElementById('retCoolV').textContent = cool;
    rOut.innerHTML = '<table><thead><tr><th>Day</th><th>Production Event</th><th>PSI</th><th>Days Since Retrain</th><th>Action</th></tr></thead><tbody>' +
      EVENTS.map(function(e){
        var trig = e.psi >= thr && e.daysSince >= cool;
        var act = e.psi < thr ? 'No action' : (e.daysSince < cool ? '⏳ Cooldown Skip' : '🚀 AUTO-RETRAIN + GATE');
        return '<tr><td>'+e.day+'</td><td>'+e.name+'</td><td><b>'+e.psi.toFixed(2)+'</b></td><td>'+e.daysSince+'d</td><td><b>'+act+'</b></td></tr>';
      }).join('') + '</tbody></table>';
  }
  if(rPsi){ rPsi.oninput = updRet; rCool.oninput = updRet; updRet(); }
})();
