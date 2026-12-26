(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var SALES = [120,132,145,160,178,155,168,182,210,295,340,315];

  function drawMonths(ctx, proj, u, helix, t){
    var pts = [];
    for(var i=0;i<12;i++){
      var ang = (i/12)*Math.PI*2 - Math.PI/2;
      var x, y, z;
      if(helix){
        x = Math.cos(ang)*94*u;
        z = Math.sin(ang)*94*u;
        y = (46 - ((SALES[i]-110)/240)*104)*u;
      } else {
        x = (-125 + i*22.7)*u;
        z = 0;
        y = (46 - ((SALES[i]-110)/240)*104)*u;
      }
      pts.push({x:x,y:y,z:z,m:MONTHS[i],s:SALES[i],fest:(i===9||i===10)});
    }
    for(var k=0;k<11;k++){
      E3.line3(ctx, proj(pts[k].x,pts[k].y,pts[k].z), proj(pts[k+1].x,pts[k+1].y,pts[k+1].z), '#60a5faaa', 2.2);
    }
    // Bridge Dec -> Jan!
    E3.line3(ctx, proj(pts[11].x,pts[11].y,pts[11].z), proj(pts[0].x,pts[0].y,pts[0].z), helix?'#34d399ee':'#fb7185cc', helix?3.2:2.0);
    pts.forEach(function(p, i){
      var dy = Math.sin(t*2 + i*0.5)*1.5*u;
      var sp = proj(p.x, p.y+dy, p.z);
      ctx.beginPath(); ctx.arc(sp.x, sp.y, (p.fest?7.6:5.6)*u, 0, Math.PI*2);
      ctx.fillStyle = p.fest ? '#facc15' : (i===0||i===11 ? '#34d399' : '#60a5fa');
      ctx.fill(); ctx.strokeStyle='#fff8'; ctx.lineWidth=1; ctx.stroke();
      E3.label3(ctx, p.m, sp.x, sp.y - 12*u, p.fest?'#fde047':'#e2e8f0', 9.2);
    });
  }

  E3.make3D('canvas-p062-hero', {yaw:0.45, pitch:0.34, orbit:0.22, cy:0.54, zoom:0.9, render:function(ctx,st,proj,u){
    drawMonths(ctx, proj, u, true, st.time);
  }});

  var tMode='helix';
  var cH = E3.make3D('canvas-helix-3d', {yaw:0.40, pitch:0.42, orbit:0.10, cy:0.56, zoom:1.25, render:function(ctx,st,proj,u){
    drawMonths(ctx, proj, u, tMode==='helix', st.time);
    var lp = proj(0, -78*u, 0);
    E3.label3(ctx, tMode==='helix'?'Green link: Dec ↔ Jan = 0.52 (Adjacent!)':'Red link: Dec(12) ↔ Jan(1) = 11 units apart!', lp.x, lp.y, tMode==='helix'?'#6ee7b7':'#fda4af', 10.0);
  }});
  Array.prototype.slice.call(document.querySelectorAll('[data-tmode]')).forEach(function(b){
    b.onclick=function(){
      tMode=b.dataset.tmode;
      Array.prototype.slice.call(document.querySelectorAll('[data-tmode]')).forEach(function(x){x.classList.toggle('on',x===b);});
      document.getElementById('hlxPill').textContent = tMode==='helix'
        ? 'Distance(Dec, Jan) on circle = 0.52 units (TRUE neighbor!)'
        : 'Distance(Dec, Jan) on line = 11.0 units (BROKEN wrap-around!)';
      cH.redraw(); C.award('explorer');
    };
  });

  /* Leakage toggle */
  Array.prototype.slice.call(document.querySelectorAll('[data-lmode]')).forEach(function(b){
    b.onclick=function(){
      var safe = b.dataset.lmode==='safe';
      Array.prototype.slice.call(document.querySelectorAll('[data-lmode]')).forEach(function(x){x.classList.toggle('on',x===b);});
      document.getElementById('lagCode').innerHTML = '<code>' + (safe
        ? '# Safe: ONLY uses yesterday &amp; earlier!\ndf["lag_1"] = df["sales"].shift(1)\ndf["roll_3_prev"] = df["sales"].shift(1).rolling(3).mean()'
        : '# 🚨 LEAKY! Includes TODAY\'S target inside the average!\ndf["roll_3_bad"] = df["sales"].rolling(3).mean()') + '</code>';
      document.getElementById('lagExplain').textContent = safe
        ? 'Row t only sees sales from [t-3, t-2, t-1] — 100% realistic at prediction time!'
        : 'BIG BUG: At prediction time you DO NOT know today\'s sales yet! CV looks magical, live prod fails.';
      C.award('explorer');
    };
  });

  /* Live text feature extractor */
  var inp=document.getElementById('txtFeatIn'), out=document.getElementById('txtFeatOut');
  function updTxt(){
    if(!inp || !out) return;
    var s=inp.value || '';
    var clean=s.toLowerCase().replace(/[^a-z0-9\s]/g,'').trim();
    var toks=clean?clean.split(/\s+/):[];
    var bigrams=[];
    for(var i=0;i<toks.length-1;i++) bigrams.push(toks[i]+' '+toks[i+1]);
    var excl=(s.match(/!/g)||[]).length;
    var neg=/\b(not|no|never|bad|late)\b/i.test(s);
    out.innerHTML =
      '<div class="card"><b>char_len / word_count</b><p class="note">'+s.length+' chars · '+toks.length+' words</p></div>'+
      '<div class="card"><b>exclamation_count / has_negation</b><p class="note">'+excl+' "!" · has_neg = '+(neg?'1':'0')+'</p></div>'+
      '<div class="card"><b>Bigrams ('+bigrams.length+')</b><p class="note">'+C.esc(bigrams.slice(0,5).join(' | ') || '(none)')+'</p></div>';
  }
  if(inp){ inp.oninput=updTxt; updTxt(); }
})();
