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

  /* 2D SQL Window Function Explorer handled by engine-widgets.js [data-viz2d="window"] */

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
