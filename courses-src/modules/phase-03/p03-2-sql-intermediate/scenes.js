(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* Hero: Connected relational tables with glowing join bridges */
  E3.make3D('canvas-p032-hero', {yaw:0.52, pitch:0.32, orbit:0.20, cy:0.54, render:function(ctx,st,proj,u){
    var nodes = [
      {n:'customers', x:-82, y:-6, z:18, c:'#67e8f9', s:42},
      {n:'orders',    x:0,   y:0,  z:0,  c:'#34d399', s:48},
      {n:'products',  x:82,  y:-6, z:18, c:'#ffbe55', s:42},
      {n:'payments',  x:0,   y:42, z:-52,c:'#a78bfa', s:38}
    ];
    var links = [[0,1,'customer_id'],[1,2,'product_id'],[1,3,'order_id']];
    links.forEach(function(lk, idx){
      var a = nodes[lk[0]], b = nodes[lk[1]];
      var ya = Math.sin(st.time*2+lk[0])*5*u, yb = Math.sin(st.time*2+lk[1])*5*u;
      var p1 = proj(a.x*u, a.y*u+ya, a.z*u), p2 = proj(b.x*u, b.y*u+yb, b.z*u);
      E3.line3(ctx, p1, p2, '#ffffffaa', 2.4);
      var t = (st.time*0.7 + idx*0.33) % 1;
      var mx = p1.x + (p2.x - p1.x)*t, my = p1.y + (p2.y - p1.y)*t;
      ctx.beginPath(); ctx.arc(mx, my, 4.2*u, 0, Math.PI*2); ctx.fillStyle='#ffbe55'; ctx.fill();
    });
    nodes.forEach(function(nd, i){
      var y = nd.y*u + Math.sin(st.time*2+i)*5*u;
      E3.box3(ctx, proj, nd.x*u, y, nd.z*u, nd.s*u, 36*u, 28*u, nd.c+'dd', nd.c+'66', nd.c+'44', '#fff8');
      var lp = proj(nd.x*u, y, (nd.z+16)*u);
      E3.label3(ctx, nd.n, lp.x, lp.y+3, '#041226', 8.8);
    });
  }});

  /* Interactive 3D Join Multiplier & Row-Match Visualizer */
  var jMode = 'inner';
  var JINFO = {
    inner: ['Output: 30 matched order rows', 'INNER JOIN keeps only customers who actually placed orders (Arjun & Ishaan are dropped).'],
    left:  ['Output: 32 rows (30 + 2 NULL-padded)', 'LEFT JOIN keeps ALL 15 customers! Arjun & Ishaan get NULL order columns — spot silent users easily.'],
    self:  ['Output: 9 employee → manager pairs', 'SELF JOIN links employees.manager_id back to employees.emp_id (VP Kavita Rao has manager_id = NULL).'],
    cross: ['Output: 15 × 30 = 450 rows! (BOOM)', 'CROSS JOIN without an ON clause multiplies EVERY left row by EVERY right row — accidental Cartesian bomb!']
  };
  var cJ = E3.make3D('canvas-join-3d', {yaw:0.44, pitch:0.32, orbit:0.10, cy:0.55, render:function(ctx,st,proj,u){
    if(jMode === 'cross'){
      for(var gx=0; gx<6; gx++){
        for(var gz=0; gz<5; gz++){
          var x = (-75 + gx*30)*u, z = (-60 + gz*30)*u;
          var h = (18 + ((gx*7+gz*11+Math.floor(st.time*2))%5)*16)*u;
          E3.box3(ctx, proj, x, 54*u-h/2, z, 18*u, h, 18*u, '#fb7185dd', '#e11d4855', '#be123c44', '#fff4');
        }
      }
      var tp = proj(0, -68*u, 0);
      E3.label3(ctx, '15 × 30 = 450 CARTESIAN ROWS!', tp.x, tp.y, '#fda4af', 11);
      return;
    }
    if(jMode === 'self'){
      var org = [
        {n:'Kavita (VP)', x:0, y:-48, z:0, c:'#ffbe55', p:-1},
        {n:'Rahul', x:-56, y:-8, z:12, c:'#67e8f9', p:0},
        {n:'Sneha', x:56, y:-8, z:-8, c:'#34d399', p:0},
        {n:'Amit', x:-82, y:34, z:20, c:'#67e8f9', p:1},
        {n:'Nisha', x:-30, y:34, z:20, c:'#67e8f9', p:1},
        {n:'Tanvi', x:30, y:34, z:-8, c:'#34d399', p:2},
        {n:'Farhan', x:82, y:34, z:-8, c:'#34d399', p:2}
      ];
      org.forEach(function(o){
        if(o.p >= 0){
          var par = org[o.p];
          E3.line3(ctx, proj(par.x*u,par.y*u,par.z*u), proj(o.x*u,o.y*u,o.z*u), '#ffffffaa', 1.8);
        }
      });
      org.forEach(function(o, i){
        var dy = Math.sin(st.time*2 + i)*2*u;
        E3.box3(ctx, proj, o.x*u, o.y*u+dy, o.z*u, 36*u, 22*u, 18*u, o.c+'dd', o.c+'55', o.c+'44', '#fff7');
        var lp = proj(o.x*u, o.y*u+dy-16*u, o.z*u);
        E3.label3(ctx, o.n, lp.x, lp.y, '#e2e8f0', 8.5);
      });
      return;
    }
    var leftLbls = ['Aarav','Diya','Rohan','Arjun*','Meera','Ishaan*'];
    var rightCounts = [4,4,3,0,3,0];
    leftLbls.forEach(function(nm, i){
      var z = (-75 + i*30)*u;
      var matched = rightCounts[i] > 0;
      var col = matched ? '#67e8f9' : (jMode==='left' ? '#fbbf24' : '#475569');
      var alpha = (!matched && jMode==='inner') ? '44' : 'cc';
      E3.box3(ctx, proj, -80*u, 26*u, z, 42*u, 24*u, 20*u, col+alpha, col+'55', col+'44', '#fff6');
      var lp = proj(-80*u, 4*u, z);
      E3.label3(ctx, nm, lp.x, lp.y, matched?'#e0f2fe':(jMode==='left'?'#fde68a':'#64748b'), 8.2);
      if(matched){
        var h = (14 + rightCounts[i]*16)*u;
        E3.box3(ctx, proj, 76*u, 38*u-h/2, z, 40*u, h, 20*u, '#34d399dd', '#10b98155', '#05966944', '#fff7');
        var rp = proj(76*u, 38*u-h-10*u, z);
        E3.label3(ctx, rightCounts[i]+' ord', rp.x, rp.y, '#6ee7b7', 8.2);
        var p1 = proj(-58*u, 26*u, z), p2 = proj(55*u, 26*u, z);
        E3.line3(ctx, p1, p2, '#34d399cc', 2.0);
        var pulse = (st.time*0.9 + i*0.18)%1;
        ctx.beginPath(); ctx.arc(p1.x+(p2.x-p1.x)*pulse, p1.y+(p2.y-p1.y)*pulse, 3.3*u, 0, Math.PI*2);
        ctx.fillStyle='#ffbe55'; ctx.fill();
      } else if(jMode === 'left'){
        E3.box3(ctx, proj, 76*u, 30*u, z, 40*u, 14*u, 20*u, '#fbbf2466', '#fbbf2433', '#fbbf2422', '#fbbf24cc');
        var np = proj(76*u, 12*u, z);
        E3.label3(ctx, 'NULL', np.x, np.y, '#fde68a', 8.2);
        E3.line3(ctx, proj(-58*u, 26*u, z), proj(55*u, 30*u, z), '#fbbf24aa', 1.4);
      }
    });
  }});

  Array.prototype.slice.call(document.querySelectorAll('[data-jmode]')).forEach(function(b){
    b.onclick = function(){
      jMode = b.dataset.jmode;
      Array.prototype.slice.call(document.querySelectorAll('[data-jmode]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      (document.getElementById('jOutRows')||{}).textContent= JINFO[jMode][0];
      (document.getElementById('jInfo')||{}).textContent= JINFO[jMode][1];
      cJ.redraw(); C.award('explorer');
    };
  });

  /* Preset SQL queries */
  var PRESETS = {
    rev: "SELECT c.city,\n       COUNT(*) AS orders_cnt,\n       ROUND(SUM(o.qty * p.price_inr), 2) AS gross_rev\nFROM orders o\nJOIN customers c ON o.customer_id = c.customer_id\nJOIN products p  ON o.product_id = p.product_id\nWHERE o.status = 'Delivered'\nGROUP BY c.city\nHAVING SUM(o.qty * p.price_inr) >= 4000\nORDER BY gross_rev DESC;",
    silent: "SELECT c.customer_id, c.name, c.city, c.tier\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id\nWHERE o.order_id IS NULL\nORDER BY c.name;",
    mgr: "SELECT e.name AS employee,\n       e.role,\n       COALESCE(m.name, '(CEO / Board)') AS manager\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.emp_id\nORDER BY e.emp_id;",
    sla: "SELECT CASE\n         WHEN delivery_mins IS NULL THEN 'Not Delivered'\n         WHEN delivery_mins <= 13  THEN '1. Superfast (<=13m)'\n         WHEN delivery_mins <= 18  THEN '2. Standard (14-18m)'\n         ELSE '3. Delayed (>18m)'\n       END AS sla_bucket,\n       COUNT(*) AS orders_count\nFROM orders\nGROUP BY sla_bucket\nORDER BY sla_bucket;",
    union: "SELECT city, 'Customer' AS src FROM customers\nUNION\nSELECT city, 'Employee' AS src FROM employees\nORDER BY city, src;",
    pay: "SELECT o.order_id, c.name, o.status, py.amount_inr, py.paid_status\nFROM orders o\nJOIN customers c ON o.customer_id = c.customer_id\nJOIN payments py ON o.order_id = py.order_id\nWHERE py.paid_status != 'Success'\nORDER BY o.order_id;"
  };
  var ed = document.getElementById('sqlEd1');
  Array.prototype.slice.call(document.querySelectorAll('[data-sqlpre]')).forEach(function(b){
    b.onclick = function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-sqlpre]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      if(ed) ed.value = PRESETS[b.dataset.sqlpre] || '';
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
