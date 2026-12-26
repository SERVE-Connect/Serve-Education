(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* Hero: Floating glass window frame hovering over city skyline bars */
  E3.make3D('canvas-p033-hero', {yaw:0.50, pitch:0.32, orbit:0.18, cy:0.56, render:function(ctx,st,proj,u){
    var vals = [30,52,44,68,85,60,48,74];
    var cols = ['#67e8f9','#34d399','#2dd4bf','#ffbe55','#67e8f9','#a78bfa','#34d399','#ff9933'];
    var winX = Math.sin(st.time*0.9)*66*u;
    vals.forEach(function(v, i){
      var x = (-105 + i*30)*u, h = v*0.95*u;
      E3.box3(ctx, proj, x, 50*u-h/2, 0, 20*u, h, 20*u, cols[i]+'cc', cols[i]+'55', cols[i]+'44', '#fff6');
    });
    E3.box3(ctx, proj, winX, 12*u, 0, 82*u, 78*u, 36*u, '#2dd4bf28', '#2dd4bf18', '#2dd4bf18', '#2dd4bfff');
    var lp = proj(winX, -38*u, 18*u);
    E3.label3(ctx, 'OVER (WINDOW)', lp.x, lp.y, '#5eead4', 9.5);
  }});

  /* Real Top 8 successful payments from quickcommerce_db.py */
  var DATA = [
    {id:1006, city:'Pune', amt:4248.3, rn:1, rnk:1, dr:1, run:4248.3},
    {id:1009, city:'Mumbai', amt:2550.0, rn:2, rnk:2, dr:2, run:6798.3},
    {id:1011, city:'Pune', amt:2468.1, rn:3, rnk:3, dr:3, run:9266.4},
    {id:1002, city:'Mumbai', amt:2249.1, rn:4, rnk:4, dr:4, run:11515.5},
    {id:1013, city:'Delhi', amt:2249.1, rn:5, rnk:4, dr:4, run:13764.6},
    {id:1024, city:'Pune', amt:2249.1, rn:6, rnk:4, dr:4, run:16013.7},
    {id:1026, city:'Delhi', amt:1767.0, rn:7, rnk:7, dr:5, run:17780.7},
    {id:1015, city:'Bengaluru', amt:1707.15, rn:8, rnk:8, dr:6, run:19487.85}
  ];
  var wMode = 'rank', activeIdx = 3;
  var CITY_COL = {Pune:'#34d399', Mumbai:'#67e8f9', Delhi:'#ffbe55', Bengaluru:'#a78bfa'};

  function updateHud(){
    var d = DATA[activeIdx];
    document.getElementById('winRowLbl').textContent = '#' + (activeIdx+1) + ' (Order ' + d.id + ' · ' + d.city + ' · ₹' + d.amt + ')';
    var m = document.getElementById('winMetric'), n = document.getElementById('winNote');
    if(wMode === 'rank'){
      m.textContent = 'ROW_NUMBER=' + d.rn + ' · RANK=' + d.rnk + ' · DENSE_RANK=' + d.dr;
      n.textContent = d.amt===2249.1
        ? 'TIE ZONE! Orders 1002, 1013 & 1024 all tie at ₹2,249.1 — RANK stays 4, DENSE stays 4!'
        : (activeIdx===6 ? 'Look! RANK jumped 4 → 7 (gap of 2), while DENSE_RANK went smoothly 4 → 5.' : 'Slide to #4–#7 to see the 3-way tie gap live!');
    } else if(wMode === 'running'){
      m.textContent = 'Running SUM (rows 1..' + (activeIdx+1) + ') = ₹' + d.run.toFixed(2);
      n.textContent = 'UNBOUNDED PRECEDING TO CURRENT ROW highlights every glowing bar from #1 up to #' + (activeIdx+1) + '.';
    } else if(wMode === 'lag'){
      var prev = activeIdx>0 ? DATA[activeIdx-1].amt : null;
      var nxt = activeIdx<DATA.length-1 ? DATA[activeIdx+1].amt : null;
      m.textContent = 'LAG=' + (prev===null?'NULL':'₹'+prev) + ' · CURR=₹'+d.amt + ' · LEAD=' + (nxt===null?'NULL':'₹'+nxt);
      n.textContent = prev===null ? 'First row has LAG = NULL (use COALESCE(LAG(...), 0) to avoid NULL math).' : 'Delta vs previous row: ₹' + (d.amt - prev).toFixed(2);
    } else {
      var peers = DATA.filter(function(r){ return r.city === d.city; });
      m.textContent = 'PARTITION BY city = ' + d.city + ' (' + peers.length + ' of 8 orders)';
      n.textContent = 'Window sees ONLY ' + d.city + ' rows — all other cities are dimmed outside the partition!';
    }
  }

  var cW = E3.make3D('canvas-win-3d', {yaw:0.42, pitch:0.32, orbit:0.06, cy:0.58, render:function(ctx,st,proj,u){
    var cur = DATA[activeIdx];
    DATA.forEach(function(d, i){
      var x = (-112 + i*32)*u;
      var h = (18 + (d.amt/4300)*88)*u;
      var inWin = false, col = '#475569';
      if(wMode === 'rank'){
        inWin = (i === activeIdx) || (d.amt === cur.amt);
        col = i===activeIdx ? '#ff9933' : (d.amt===cur.amt ? '#fbbf24' : '#334155');
      } else if(wMode === 'running'){
        inWin = i <= activeIdx;
        col = i===activeIdx ? '#ff9933' : (inWin ? '#2dd4bf' : '#334155');
      } else if(wMode === 'lag'){
        inWin = Math.abs(i - activeIdx) <= 1;
        col = i===activeIdx ? '#ff9933' : (i===activeIdx-1 ? '#67e8f9' : (i===activeIdx+1 ? '#a78bfa' : '#334155'));
      } else {
        inWin = d.city === cur.city;
        col = inWin ? (CITY_COL[d.city]||'#34d399') : '#334155';
      }
      var alpha = inWin ? 'dd' : '55';
      E3.box3(ctx, proj, x, 50*u-h/2, 0, 22*u, h, 22*u, col+alpha, col+'55', col+'44', inWin?'#fff':'#fff3');
      var tp = proj(x, 50*u-h-11*u, 0), bp = proj(x, 63*u, 14*u);
      var topTxt = wMode==='rank' ? ('R'+d.rnk+'/D'+d.dr) : (wMode==='running' ? ('₹'+Math.round(d.run/1000)+'k') : ('#'+(i+1)));
      E3.label3(ctx, topTxt, tp.x, tp.y, inWin?'#f8fafc':'#64748b', 8.0);
      E3.label3(ctx, String(d.id), bp.x, bp.y, inWin?'#cbd5e1':'#475569', 7.5);
    });
    if(wMode === 'running'){
      var leftX = -126*u, rightX = (-112 + activeIdx*32 + 14)*u, w = rightX - leftX;
      E3.box3(ctx, proj, leftX+w/2, 6*u, 0, w, 96*u, 32*u, '#2dd4bf18', '#2dd4bf10', '#2dd4bf10', '#2dd4bfcc');
    } else if(wMode === 'lag'){
      var lx = (-112 + Math.max(0,activeIdx-1)*32)*u, rx = (-112 + Math.min(7,activeIdx+1)*32)*u;
      E3.box3(ctx, proj, (lx+rx)/2, 6*u, 0, (rx-lx)+32*u, 96*u, 32*u, '#67e8f918', '#67e8f910', '#67e8f910', '#ff9933cc');
    } else {
      var ax = (-112 + activeIdx*32)*u;
      E3.box3(ctx, proj, ax, 6*u, 0, 30*u, 98*u, 34*u, '#ff993318', '#ff993310', '#ff993310', '#ffbe55dd');
    }
  }});

  updateHud();
  Array.prototype.slice.call(document.querySelectorAll('[data-wmode]')).forEach(function(b){
    b.onclick = function(){
      wMode = b.dataset.wmode;
      Array.prototype.slice.call(document.querySelectorAll('[data-wmode]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      updateHud(); cW.redraw(); C.award('explorer');
    };
  });
  var sl = document.getElementById('winSlider');
  if(sl) sl.oninput = function(){ activeIdx = +sl.value; updateHud(); cW.redraw(); };

  /* Case studies SQL presets */
  var CASES = {
    c1: "WITH city_stats AS (\n  SELECT c.city,\n         COUNT(*) AS delivered_orders,\n         ROUND(AVG(o.delivery_mins), 1) AS avg_mins,\n         ROUND(SUM(o.qty * p.price_inr), 2) AS revenue_inr\n  FROM orders o\n  JOIN customers c ON o.customer_id = c.customer_id\n  JOIN products p  ON o.product_id = p.product_id\n  WHERE o.status = 'Delivered'\n  GROUP BY c.city\n)\nSELECT city, delivered_orders, avg_mins, revenue_inr,\n       RANK() OVER (ORDER BY revenue_inr DESC) AS rev_rank,\n       CASE WHEN avg_mins > 18 THEN 'Needs Dark Store' ELSE 'SLA Healthy' END AS action\nFROM city_stats\nORDER BY revenue_inr DESC;",
    c2: "WITH prod_rev AS (\n  SELECT p.product_name, p.category,\n         ROUND(SUM(o.qty * p.price_inr), 2) AS rev\n  FROM orders o\n  JOIN products p ON o.product_id = p.product_id\n  WHERE o.status = 'Delivered'\n  GROUP BY p.product_id, p.product_name, p.category\n)\nSELECT product_name, category, rev,\n       ROUND(100.0 * SUM(rev) OVER (ORDER BY rev DESC) / SUM(rev) OVER (), 1) AS cum_share_pct\nFROM prod_rev\nORDER BY rev DESC;",
    c3: "WITH RECURSIVE ref_tree AS (\n  SELECT customer_id, name, city, 0 AS gen, name AS path\n  FROM customers WHERE referred_by IS NULL\n  UNION ALL\n  SELECT c.customer_id, c.name, c.city, t.gen + 1, t.path || ' → ' || c.name\n  FROM customers c\n  JOIN ref_tree t ON c.referred_by = t.customer_id\n)\nSELECT gen, name, city, path\nFROM ref_tree\nORDER BY gen, name;",
    c4: "SELECT o.order_id, c.city, py.amount_inr,\n       ROW_NUMBER() OVER (ORDER BY py.amount_inr DESC, o.order_id) AS row_num,\n       RANK()       OVER (ORDER BY py.amount_inr DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY py.amount_inr DESC) AS dense_rnk\nFROM payments py\nJOIN orders o ON py.order_id = o.order_id\nJOIN customers c ON o.customer_id = c.customer_id\nWHERE py.paid_status = 'Success'\nORDER BY py.amount_inr DESC, o.order_id\nLIMIT 8;"
  };
  var ed = document.getElementById('sqlEd1');
  Array.prototype.slice.call(document.querySelectorAll('[data-case]')).forEach(function(b){
    b.onclick = function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-case]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      if(ed) ed.value = CASES[b.dataset.case] || '';
      var rb = document.getElementById('sqlRun1');
      if(rb && window.SERVE_PY && window.SERVE_PY.ready) rb.click();
    };
  });

  var runBtn = document.getElementById('sqlRun1');
  if(runBtn) runBtn.onclick = function(){
    var q = ed.value, out = document.getElementById('sqlOut1'), st = document.getElementById('sqlState1');
    runBtn.disabled = true; st.textContent = 'Running SQLite…';
    window.SERVE_SQL.run('qc_db', q).then(function(r){
      if(r.error) out.innerHTML = '<p class="msg bad">⚠ ' + C.esc(r.error) + '</p>';
      else out.innerHTML = '<p class="note">' + r.rows.length + ' row(s) in ' + r.ms + ' ms</p>' + r.html;
    }).catch(function(){ out.innerHTML = '<p class="msg bad">Needs internet to initialize SQLite/Pyodide engine.</p>'; })
      .then(function(){ runBtn.disabled = false; st.textContent = ''; });
  };
})();
