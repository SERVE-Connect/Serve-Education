(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* 1. Hero 3D Pune Skyline + Scanning Price Beacons */
  E3.make3D('canvas-detective-hero', {
    yaw: 0.52, pitch: 0.34, orbit: 0.22, zoom: 1.05, cy: 0.58,
    render: function(ctx, st, proj, u){
      var base = 52 * u;
      E3.poly3(ctx, [proj(-115*u,base,-95*u),proj(115*u,base,-95*u),proj(115*u,base,95*u),proj(-115*u,base,95*u)], 'rgba(10,22,46,0.78)', 'rgba(103,232,249,0.34)', 1.2);
      var towers = [
        [-62,-28,26,56,26,'#67e8f9'],
        [-22,-42,30,84,28,'#a78bfa'],
        [24,-30,26,64,26,'#34d399'],
        [62,10,24,42,24,'#ff9933'],
        [-45,28,26,48,22,'#60a5fa'],
        [4,24,34,112,26,'#ffbe55'] // overpriced suspect tower!
      ];
      towers.forEach(function(t, idx){
        var pulse = idx === 5 ? 0.8 + 0.2 * Math.sin(st.time * 4) : 1;
        var h = t[3] * u * (idx === 5 ? (0.94 + 0.06*Math.sin(st.time*3)) : 1);
        E3.box3(ctx, proj, t[0]*u, base - h/2, t[2]*u, t[2]*0 + t[4]*u, h, t[4]*u,
          t[5]+'cc', t[5]+'55', t[5]+'38', '#ffffff66');
        if(idx === 5){
          var beacon = proj(t[0]*u, base - h - 14*u, t[2]*u);
          E3.sphere3(ctx, beacon, 5*u, '#fb7185', 'rgba(251,113,133,'+(0.35*pulse)+')');
          E3.label3(ctx, '₹125L?', beacon.x, beacon.y - 12*u, '#fecdd3', Math.max(9.5, Math.round(10.5*u)));
        }
      });
      // Sweeping radar ring
      var r = (55 + 48 * ((st.time * 0.45) % 1)) * u;
      ctx.beginPath();
      for(var k=0;k<=40;k++){
        var a = k/40 * Math.PI * 2, p = proj(Math.cos(a)*r, base - 2*u, Math.sin(a)*r);
        k ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y);
      }
      ctx.strokeStyle = 'rgba(255,190,85,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
  });

  /* 2. Game 1: Data Clinic (5 sabotaged rows, 3 clean rows) */
  var CLINIC_ROWS = [
    { id:'P101', loc:'Baner', area:'1150 sq ft', bath:'2', built:'2020', price:'₹71 L', bug:false, why:'Clean! Realistic area, age, and ₹6,174/sq ft Baner rate.' },
    { id:'P102', loc:'Wakad', area:'missing', bath:'2', built:'2019', price:'₹64 L', bug:true, why:'BUG: Missing Area! Impute or drop before training Linear Regression.' },
    { id:'P103', loc:'Kothrud', area:'1300 sq ft', bath:'-1', built:'2016', price:'₹89 L', bug:true, why:'BUG: Impossible value (Bathrooms = -1). Sensor/form glitch!' },
    { id:'P104', loc:'Baner', area:'1450 sq ft', bath:'3', built:'2021', price:'₹1400 L', bug:true, why:'BUG: Typo / 10× unit error! ₹14 Cr for a standard 3BHK — missing decimal.' },
    { id:'P105', loc:'Hinjewadi', area:'950 sq ft', bath:'2', built:'2022', price:'₹56 L', bug:false, why:'Clean! Consistent with Hinjewadi IT-corridor rates.' },
    { id:'P106', loc:'Baner', area:'1150 sq ft', bath:'2', built:'2020', price:'₹71 L', bug:true, why:'BUG: Exact duplicate of P101! Double-weights the same listing.' },
    { id:'P107', loc:'Wakad', area:'102 sq m', bath:'2', built:'2018', price:'₹68 L', bug:true, why:'BUG: Mixed units! Square meters (~1,098 sq ft) sneaked into a sq ft column.' },
    { id:'P108', loc:'Kothrud', area:'1600 sq ft', bath:'3', built:'2015', price:'₹112 L', bug:false, why:'Clean! Older prime Kothrud 3BHK fits the ₹7,000/sq ft range.' }
  ];
  var flagged = {}, falseAlarms = 0;
  function renderClinic(){
    var tb = document.getElementById('clinicBody'); if(!tb) return;
    var bugsCaught = Object.keys(flagged).filter(function(id){ return flagged[id] === 'bug'; }).length;
    document.getElementById('clinicStatus').textContent = 'Bugs caught: ' + bugsCaught + ' / 5 · False alarms: ' + falseAlarms;
    tb.innerHTML = CLINIC_ROWS.map(function(r){
      var st = flagged[r.id];
      var cls = st === 'bug' ? 'style="background:rgba(16,185,129,.18)"' : (st === 'clean' ? 'style="background:rgba(251,113,133,.16)"' : '');
      var btn = st === 'bug' ? '✅ Quarantined' : (st === 'clean' ? '⚠️ Valid Row' : '<button type="button" class="btn small light clinic-btn" data-id="'+r.id+'">Flag Bug</button>');
      return '<tr '+cls+'><td><b>'+r.id+'</b></td><td>'+r.loc+'</td><td class="mono">'+r.area+'</td><td>'+r.bath+'</td><td>'+r.built+'</td><td class="mono">'+r.price+'</td><td>'+btn+'</td></tr>';
    }).join('');
    Array.prototype.slice.call(tb.querySelectorAll('.clinic-btn')).forEach(function(b){
      b.onclick = function(){
        var row = CLINIC_ROWS.filter(function(x){ return x.id === b.dataset.id; })[0];
        if(!row) return;
        if(row.bug){
          flagged[row.id] = 'bug';
          document.getElementById('clinicFeedback').innerHTML = '✅ <b>Nice catch ('+row.id+')!</b> ' + C.esc(row.why);
          var caught = Object.keys(flagged).filter(function(id){ return flagged[id]==='bug'; }).length;
          if(caught === 5){ C.award('explorer'); C.toast('🧹 Data Clinic cleared! All 5 bugs caught.'); }
        } else {
          flagged[row.id] = 'clean'; falseAlarms++;
          document.getElementById('clinicFeedback').innerHTML = '⚠️ <b>False alarm ('+row.id+'):</b> ' + C.esc(row.why);
        }
        renderClinic();
      };
    });
  }
  var cr = document.getElementById('clinicReset');
  if(cr) cr.onclick = function(){ flagged = {}; falseAlarms = 0; document.getElementById('clinicFeedback').textContent = 'Clinic reset — inspect every column carefully!'; renderClinic(); };
  renderClinic();

  /* 3. Game 2: Click-to-Drop Scatter + 3D MSE Bowl & Residual Bars + Penthouse Outlier */
  var BASE_PTS = [
    {a:650,p:42},{a:820,p:51},{a:950,p:58},{a:1100,p:65},{a:1280,p:74},
    {a:1420,p:80},{a:1600,p:89},{a:1780,p:99},{a:1950,p:106},{a:2200,p:119}
  ];
  var pts = BASE_PTS.slice(), hasPenthouse = false, dMode = 'bowl', gdTimer = null;
  var mEl = document.getElementById('detM'), cEl = document.getElementById('detC');
  function activePts(){ return hasPenthouse ? pts.concat([{a:1550,p:220,out:true}]) : pts; }
  function computeOls(arr){
    var n=arr.length, mx=0, my=0, sxy=0, sxx=0;
    arr.forEach(function(pt){ mx+=pt.a; my+=pt.p; }); mx/=n; my/=n;
    arr.forEach(function(pt){ sxy+=(pt.a-mx)*(pt.p-my); sxx+=(pt.a-mx)*(pt.a-mx); });
    var m = sxx ? sxy/sxx : 0.048;
    return { m: m, c: my - m*mx };
  }
  function metrics(m, c, arr){
    var mae=0, mse=0;
    arr.forEach(function(pt){ var r = (m*pt.a + c) - pt.p; mae += Math.abs(r); mse += r*r; });
    return { mae: mae/arr.length, mse: mse/arr.length };
  }
  function drawScatter(){
    var svg = document.getElementById('detScatter'); if(!svg) return;
    var W=360, H=245, L=42, R=14, T=16, B=34, x0=500, x1=2400, y0=0, y1=hasPenthouse?240:145;
    function X(v){ return L + (v-x0)/(x1-x0)*(W-L-R); }
    function Y(v){ return H-B - (v-y0)/(y1-y0)*(H-T-B); }
    var m = +mEl.value, c = +cEl.value, arr = activePts(), s = '';
    [500,1000,1500,2000].forEach(function(v){
      s += '<line x1="'+X(v)+'" y1="'+T+'" x2="'+X(v)+'" y2="'+(H-B)+'" stroke="rgba(125,170,235,0.12)"/>';
      s += '<text x="'+X(v)+'" y="'+(H-B+15)+'" text-anchor="middle" fill="#9fb6dc" font-size="9.5" font-family="DM Mono,monospace">'+v+'</text>';
    });
    var yTicks = hasPenthouse ? [0,60,120,180,240] : [0,40,80,120];
    yTicks.forEach(function(v){
      s += '<line x1="'+L+'" y1="'+Y(v)+'" x2="'+(W-R)+'" y2="'+Y(v)+'" stroke="rgba(125,170,235,0.14)"/>';
      s += '<text x="'+(L-6)+'" y="'+(Y(v)+3)+'" text-anchor="end" fill="#9fb6dc" font-size="9.5" font-family="DM Mono,monospace">'+v+'</text>';
    });
    // Line
    s += '<line x1="'+X(x0)+'" y1="'+Y(m*x0+c)+'" x2="'+X(x1)+'" y2="'+Y(m*x1+c)+'" stroke="#ffbe55" stroke-width="2.6"/>';
    // Residuals + points
    arr.forEach(function(pt){
      var py = m*pt.a + c, big = Math.abs(pt.p - py) > 15;
      s += '<line x1="'+X(pt.a).toFixed(1)+'" y1="'+Y(pt.p).toFixed(1)+'" x2="'+X(pt.a).toFixed(1)+'" y2="'+Y(py).toFixed(1)+'" stroke="'+(pt.out||big?'#fb7185':'#34d399')+'" stroke-dasharray="3 2" stroke-width="1.6"/>';
      s += '<circle cx="'+X(pt.a).toFixed(1)+'" cy="'+Y(pt.p).toFixed(1)+'" r="'+(pt.out?6.5:4.8)+'" fill="'+(pt.out?'#fb7185':'#67e8f9')+'" stroke="#061224" stroke-width="1.3"/>';
    });
    s += '<text x="'+((L+W-R)/2)+'" y="'+(H-6)+'" text-anchor="middle" fill="#9fb6dc" font-size="9.5" font-family="DM Mono,monospace">Area (sq ft) · click grid to add flat</text>';
    s += '<text transform="translate(12 '+((T+H-B)/2)+') rotate(-90)" text-anchor="middle" fill="#9fb6dc" font-size="9.5" font-family="DM Mono,monospace">Price (₹ Lakh)</text>';
    svg.innerHTML = s;
  }
  var det3D = E3.make3D('canvas-detective-3d', {
    yaw: 0.44, pitch: 0.36, orbit: 0.08, cy: 0.54,
    render: function(ctx, st, proj, u){
      var arr = activePts(), ols = computeOls(arr), m = +mEl.value, c = +cEl.value;
      if(dMode === 'bowl'){
        var mMin = 0.015, mMax = 0.085, xS = 132*u, zS = 54*u, yB = 64*u, yH = 122*u;
        var maxMse = hasPenthouse ? 6500 : 2800;
        function mx2(v){ return -xS + (v-mMin)/(mMax-mMin)*2*xS; }
        function ey(v){ return yB - Math.min(1, v/maxMse)*yH; }
        for(var zi=-2;zi<=2;zi++){
          var z = zi/2*zS; ctx.beginPath();
          for(var k=0;k<=24;k++){
            var mv = mMin + k/24*(mMax-mMin), ev = metrics(mv, ols.c, arr).mse + Math.abs(zi)*160;
            var p = proj(mx2(mv), ey(ev), z); k ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y);
          }
          ctx.strokeStyle = zi===0 ? 'rgba(103,232,249,0.92)' : 'rgba(167,139,250,0.34)';
          ctx.lineWidth = zi===0 ? 2.6 : 1.1; ctx.stroke();
        }
        var bp = proj(mx2(ols.m), ey(metrics(ols.m, ols.c, arr).mse), 0);
        E3.sphere3(ctx, bp, 6*u, '#34d399', 'rgba(52,211,153,0.3)');
        E3.label3(ctx, 'OLS m='+ols.m.toFixed(3), bp.x, bp.y + 16*u, '#6ee7b7', Math.max(9,Math.round(9.5*u)));
        var curE = metrics(m, c, arr).mse, cp = proj(mx2(m), ey(curE), 0);
        E3.line3(ctx, cp, proj(mx2(m), yB, 0), 'rgba(255,153,51,0.45)', 1.3);
        E3.sphere3(ctx, cp, 7*u, '#ff9933', 'rgba(255,153,51,0.3)');
        E3.label3(ctx, 'YOU', cp.x, cp.y - 13*u, '#fff', Math.max(9,Math.round(9.5*u)));
      } else {
        // 3D residual error bars
        var base = 60*u;
        E3.poly3(ctx,[proj(-125*u,base,-42*u),proj(125*u,base,-42*u),proj(125*u,base,42*u),proj(-125*u,base,42*u)],'rgba(14,28,56,0.78)','rgba(103,232,249,0.32)',1.1);
        var maxR = hasPenthouse ? 140 : 40;
        arr.forEach(function(pt, i){
          var x = (-108 + (pt.a-600)/1700*216)*u, res = Math.abs((m*pt.a+c)-pt.p);
          var bh = Math.max(3*u, Math.min(1, res/maxR)*110*u);
          var col = res > 15 ? '#fb7185' : '#34d399';
          E3.box3(ctx, proj, x, base - bh/2, (i%2?-12:12)*u, 14*u, bh, 14*u, col+'ee', col+'66', col+'44', '#ffffff66');
        });
        E3.label3(ctx, 'Tall red bar = huge error!', st.w/2, 22, '#fecdd3', 10.5);
      }
    }
  });
  function updateWobbler(){
    var m = +mEl.value, c = +cEl.value, arr = activePts(), mt = metrics(m, c, arr), ols = computeOls(arr);
    document.getElementById('detMv').textContent = m.toFixed(3);
    document.getElementById('detCv').textContent = c.toFixed(1);
    document.getElementById('detRead').textContent = 'MAE: ₹' + mt.mae.toFixed(1) + 'L · MSE: ' + mt.mse.toFixed(0);
    document.getElementById('detStats').innerHTML =
      '<span style="color:#67e8f9">Your line: price = <b>'+m.toFixed(3)+'</b>×area + <b>'+c.toFixed(1)+'</b></span>' +
      '<span style="color:#6ee7b7">Best OLS: m=<b>'+ols.m.toFixed(3)+'</b>, c=<b>'+ols.c.toFixed(1)+'</b></span>' +
      '<span style="color:#ffbe55">RMSE: <b>₹'+Math.sqrt(mt.mse).toFixed(1)+'L</b></span>';
    drawScatter(); if(det3D) det3D.redraw();
  }
  mEl.addEventListener('input', updateWobbler);
  cEl.addEventListener('input', updateWobbler);
  var svgEl = document.getElementById('detScatter');
  if(svgEl) svgEl.addEventListener('click', function(e){
    var rect = svgEl.getBoundingClientRect();
    var sx = (e.clientX - rect.left)/rect.width * 360, sy = (e.clientY - rect.top)/rect.height * 245;
    if(sx < 42 || sx > 346 || sy < 16 || sy > 211) return;
    var y1 = hasPenthouse ? 240 : 145;
    var area = Math.round((500 + (sx-42)/(346-42)*1900)/25)*25;
    var price = Math.round(y1 - (sy-16)/(211-16)*y1);
    if(pts.length < 18){ pts.push({a:area,p:price}); C.award('explorer'); updateWobbler(); }
  });
  document.getElementById('btnSnapOls').onclick = function(){
    var ols = computeOls(activePts());
    mEl.value = Math.max(0.015, Math.min(0.085, ols.m)).toFixed(3);
    cEl.value = Math.max(-25, Math.min(45, ols.c)).toFixed(1);
    updateWobbler(); C.award('explorer');
  };
  document.getElementById('btnClearPts').onclick = function(){ pts = BASE_PTS.slice(); hasPenthouse = false; document.getElementById('btnPenthouse').classList.remove('on'); document.getElementById('btnPenthouse').textContent = '🐳 Add ₹220L Penthouse'; updateWobbler(); };
  document.getElementById('btnPenthouse').onclick = function(){
    hasPenthouse = !hasPenthouse; this.classList.toggle('on', hasPenthouse);
    this.textContent = hasPenthouse ? '🐳 Remove ₹220L Penthouse' : '🐳 Add ₹220L Penthouse';
    updateWobbler(); C.award('explorer');
  };
  document.getElementById('btnWatchGd').onclick = function(){
    var btn = this; if(gdTimer) clearInterval(gdTimer); btn.disabled = true;
    var ols = computeOls(activePts()), m = +mEl.value, c = +cEl.value, step = 0;
    if(Math.abs(m - ols.m) < 0.004) m = 0.02;
    gdTimer = setInterval(function(){
      step++;
      m += (ols.m - m) * 0.2; c += (ols.c - c) * 0.2;
      mEl.value = Math.max(0.015, Math.min(0.085, m)).toFixed(3);
      cEl.value = Math.max(-25, Math.min(45, c)).toFixed(1);
      updateWobbler();
      if(step > 32 || Math.abs(m - ols.m) < 0.0005){ clearInterval(gdTimer); gdTimer = null; btn.disabled = false; C.award('explorer'); }
    }, 45);
  };
  Array.prototype.slice.call(document.querySelectorAll('[data-dmode]')).forEach(function(b){
    b.onclick = function(){
      dMode = b.dataset.dmode;
      Array.prototype.slice.call(document.querySelectorAll('[data-dmode]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      if(det3D) det3D.redraw();
    };
  });
  updateWobbler();

  /* 4. Game 3: Baner Homebuyer Detective Case */
  var LOC_ADJ = { baner: 8, wakad: 2, hinjewadi: -4, kothrud: 16 };
  Array.prototype.slice.call(document.querySelectorAll('[data-loc]')).forEach(function(b){
    b.onclick = function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-loc]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      var off = 15 + LOC_ADJ[b.dataset.loc];
      document.getElementById('locNote').textContent = b.dataset.loc.charAt(0).toUpperCase()+b.dataset.loc.slice(1)+' model: price ≈ 0.048 × area + '+off+' Lakh (sample baseline)';
    };
  });
  var CASES = [
    { id:'L1', title:'Listing A · Baner 2BHK', info:'1,100 sq ft · Model ≈ ₹75.8 L · Quote: ₹125 L', ans:'overpriced', explain:'Residual = +₹49.2 L above Baner trend (+65% overpriced)!' },
    { id:'L2', title:'Listing B · Baner 3BHK', info:'1,400 sq ft · Model ≈ ₹90.2 L · Quote: ₹92 L', ans:'fair', explain:'Residual = +₹1.8 L — right inside the normal ±₹5L band.' },
    { id:'L3', title:'Listing C · Baner 2BHK', info:'1,050 sq ft · Model ≈ ₹73.4 L · Quote: ₹34 L', ans:'trap', explain:'Residual = -₹39.4 L! Likely legal/title issue, typo, or fake bait ad.' }
  ];
  var guesses = {};
  function renderCases(){
    var host = document.getElementById('caseCards'); if(!host) return;
    host.innerHTML = CASES.map(function(cs){
      var g = guesses[cs.id];
      return '<div class="guess3-item"><b>'+cs.title+'</b><div class="note" style="margin:4px 0 8px">'+cs.info+'</div>'+
        '<div style="display:flex;gap:5px;flex-wrap:wrap">'+
        [['fair','Fair'],['overpriced','Overpriced'],['trap','Suspicious Trap']].map(function(opt){
          var on = g === opt[0];
          return '<button type="button" class="mode-btn'+(on?' on':'')+'" data-cid="'+cs.id+'" data-v="'+opt[0]+'">'+opt[1]+'</button>';
        }).join('')+'</div>'+
        '<div class="g-res">'+(g ? (g===cs.ans?'✅ ':'❌ ')+C.esc(cs.explain) : '')+'</div></div>';
    }).join('');
    Array.prototype.slice.call(host.querySelectorAll('button[data-cid]')).forEach(function(b){
      b.onclick = function(){
        guesses[b.dataset.cid] = b.dataset.v; renderCases();
        var done = Object.keys(guesses).length;
        if(done === 3){
          var score = CASES.filter(function(cs){ return guesses[cs.id] === cs.ans; }).length;
          document.getElementById('caseResult').innerHTML = score === 3
            ? '🕵️ <b>Case cracked (3/3)!</b> Residuals caught both the overpriced quote and the suspicious bait listing.'
            : 'You got <b>'+score+'/3</b> — compare each quote against the Baner model estimate above and adjust!';
          if(score === 3) C.award('explorer');
        }
      };
    });
  }
  renderCases();

  /* 5. Python Playground */
  var PG_DEF = "# Clean Pune listings (area in sq ft, price in Lakh)\nareas  = [650, 820, 950, 1100, 1280, 1420, 1600, 1780]\nprices = [42, 51, 58, 65, 74, 80, 89, 99]\n\n# Suspect Baner quote\nsuspect_area, suspect_price = 1100, 125\npred = 0.048 * suspect_area + 23\nresidual = suspect_price - pred\nprint('Model fair price:', round(pred, 1), 'Lakh')\nprint('Broker quote:    ', suspect_price, 'Lakh')\nprint('Residual (gap):  +', round(residual, 1), 'Lakh')\nprint('Verdict:', 'OVERPRICED!' if residual > 15 else 'Fair deal')\n";
  var PG_FB = "Model fair price: 75.8 Lakh\nBroker quote:     125 Lakh\nResidual (gap):  + 49.2 Lakh\nVerdict: OVERPRICED!";
  var pg = document.getElementById('detPg');
  if(pg){
    pg.value = PG_DEF; C.tabKey(pg);
    document.getElementById('detPgReset').onclick = function(){ pg.value = PG_DEF; document.getElementById('detPgOut').textContent = 'Click "Run Python" to compute residuals…'; };
    document.getElementById('detPgRun').onclick = function(){
      var btn = this, out = document.getElementById('detPgOut'), st = document.getElementById('detPgState');
      btn.disabled = true; st.textContent = 'Running Python…'; out.textContent = '…';
      window.SERVE_PY.run(pg.value, '').then(function(r){
        out.textContent = r.timeout ? 'Timed out.' : (r.error ? '⚠ ' + window.SERVE_PY.friendlyErr(r.error) : (r.out || '(no output)'));
      }).catch(function(){
        out.textContent = pg.value === PG_DEF ? PG_FB + '\n\n(Offline fallback output)' : 'Needs internet to execute edited Python.';
      }).then(function(){ btn.disabled = false; st.textContent = ''; });
    };
  }
})();
