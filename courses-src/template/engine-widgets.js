/* Shared zero-dependency interactive widget kit for Margdarshak e-book modules:
   1. Animated 2D Memory Container Visualizer (List / Tuple / Set / Dict)
   2. Canvas Scratch Cards (swipe/click-to-reveal clues & output guesses)
   3. 3D-Flip Flashcards (keyboard & touch accessible)
   4. Per-Section "Try It Yourself" micro-sandboxes (shared lazy Pyodide runner)
*/
(function(){
  'use strict';
  var C = window.SERVE_CORE || {};
  function $$(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
  function esc(s){ return C.esc ? C.esc(s) : String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  /* 1. Animated 2D Container Slot Visualizer (List / Tuple / Set / Dict) */
  $$('[data-mem-viz]').forEach(function(root){
    var mode = 'list';
    var pool = ['"Pune"', '"Mumbai"', '42', '"Pune"', '99', '"Delhi"', '42'];
    var pi = 0;
    var state = {
      list: ['"Pune"', '"Mumbai"', '42'],
      tuple: ['18.52', '73.85'],
      set: ['"IN"', '"US"'],
      dict: [['"city"', '"Pune"'], ['"bhk"', '2']]
    };
    var INFO = {
      list:  {badges:[['Ordered','yes'],['Mutable','yes'],['Duplicates','yes'],['Index O(1)','yes']], note:'List [ ]: Ordered, changeable slots — push adds at the end, duplicates are welcome!'},
      tuple: {badges:[['Ordered','yes'],['Mutable','no'],['Duplicates','yes'],['Safe Hashable','yes']], note:'Tuple ( ): Locked coordinates — trying to push/edit raises TypeError!'},
      set:   {badges:[['Ordered','no'],['Mutable','yes'],['Duplicates','no'],['Lookup O(1)','yes']], note:'Set { }: Hash buckets auto-reject duplicate values with a shake!'},
      dict:  {badges:[['Insertion Order','yes'],['Mutable','yes'],['Unique Keys','no'],['Key O(1)','yes']], note:'Dict {k:v}: Every key points straight to its value — duplicate keys overwrite!'}
    };
    var stage = root.querySelector('.mem-stage');
    var badges = root.querySelector('.mem-badges');
    var info = root.querySelector('.mem-info');
    var btnPush = root.querySelector('[data-mem-push]');
    var btnPop = root.querySelector('[data-mem-pop]');
    var btnReset = root.querySelector('[data-mem-reset]');

    function render(flashMsg){
      if(!stage) return;
      stage.classList.toggle('locked', mode === 'tuple');
      var html = '';
      if(mode === 'list'){
        html = state.list.map(function(v, i){
          return '<div class="mem-slot"><span class="mem-idx">[' + i + '] / [' + (i - state.list.length) + ']</span><span class="mem-val">' + esc(v) + '</span></div>';
        }).join('') || '<span class="note">Empty list [ ]</span>';
      } else if(mode === 'tuple'){
        html = state.tuple.map(function(v, i){
          return '<div class="mem-slot tuple"><span class="mem-idx">🔒 [' + i + ']</span><span class="mem-val">' + esc(v) + '</span></div>';
        }).join('');
      } else if(mode === 'set'){
        html = state.set.map(function(v){
          return '<div class="mem-slot set"><span class="mem-idx">hash</span><span class="mem-val">' + esc(v) + '</span></div>';
        }).join('') || '<span class="note">Empty set()</span>';
      } else {
        html = state.dict.map(function(kv){
          return '<div class="mem-slot dict"><span class="mem-val">' + esc(kv[0]) + '</span><span class="mem-arrow">→</span><span class="mem-val">' + esc(kv[1]) + '</span></div>';
        }).join('') || '<span class="note">Empty dict { }</span>';
      }
      stage.innerHTML = html;
      var meta = INFO[mode];
      if(badges) badges.innerHTML = meta.badges.map(function(b){ return '<span class="' + b[1] + '">' + (b[1]==='yes'?'✓ ':'✗ ') + esc(b[0]) + '</span>'; }).join('');
      if(info) info.textContent = flashMsg || meta.note;
      if(btnPop) btnPop.disabled = (mode === 'tuple');
    }
    function shake(msg){
      if(!stage) return;
      stage.classList.remove('shake');
      void stage.offsetWidth;
      stage.classList.add('shake');
      if(info) info.textContent = msg;
    }

    $$('[data-mem-mode]', root).forEach(function(b){
      b.onclick = function(){
        mode = b.dataset.memMode;
        $$('[data-mem-mode]', root).forEach(function(x){ x.classList.toggle('on', x === b); });
        render();
        if(C.award) C.award('explorer');
      };
    });
    if(btnPush) btnPush.onclick = function(){
      var val = pool[pi++ % pool.length];
      if(mode === 'tuple'){
        shake('TypeError: tuple object does not support item assignment! (Immutable)');
      } else if(mode === 'list'){
        if(state.list.length >= 7) state.list.shift();
        state.list.push(val);
        render('Appended ' + val + ' to list (duplicates allowed!).');
      } else if(mode === 'set'){
        if(state.set.indexOf(val) >= 0){
          shake('Duplicate ' + val + ' ignored automatically by hash set!');
        } else {
          if(state.set.length >= 7) state.set.shift();
          state.set.push(val);
          render('Inserted unique ' + val + ' into set { }.');
        }
      } else {
        var keys = ['"city"', '"bhk"', '"metro"', '"score"'];
        var k = keys[pi % keys.length];
        var hit = false;
        state.dict.forEach(function(kv){ if(kv[0] === k){ kv[1] = val; hit = true; } });
        if(!hit) state.dict.push([k, val]);
        render(hit ? 'Key ' + k + ' already existed — updated value to ' + val + '!' : 'Added new pair ' + k + ' → ' + val + '.');
      }
      if(C.award) C.award('explorer');
    };
    if(btnPop) btnPop.onclick = function(){
      if(mode === 'tuple') return shake('Cannot pop from an immutable tuple!');
      if(mode === 'list' && state.list.length){ var r = state.list.pop(); render('Popped ' + r + ' from end.'); }
      else if(mode === 'set' && state.set.length){ var s = state.set.pop(); render('Removed ' + s + ' from set.'); }
      else if(mode === 'dict' && state.dict.length){ var d = state.dict.pop(); render('Removed key ' + d[0] + '.'); }
    };
    if(btnReset) btnReset.onclick = function(){
      state = { list: ['"Pune"', '"Mumbai"', '42'], tuple: ['18.52', '73.85'], set: ['"IN"', '"US"'], dict: [['"city"', '"Pune"'], ['"bhk"', '2']] };
      render('Reset container to starter items.');
    };
    render();
  });

  /* 2. Scratch Cards (pointer swipe + instant tap button) */
  $$('.scratch-card').forEach(function(card){
    var cv = card.querySelector('.scratch-canvas');
    var revBtn = card.querySelector('.scratch-btn');
    if(!cv) return;
    var ctx = cv.getContext && cv.getContext('2d');
    if(!ctx) return;
    var cleared = false, down = false;
    function paintFoil(){
      var w = card.clientWidth || 320, h = card.clientHeight || 96;
      cv.width = w; cv.height = h;
      var g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#64748b'); g.addColorStop(0.5, '#94a3b8'); g.addColorStop(1, '#475569');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 13px "Manrope",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(card.dataset.foil || '🪙 Scratch or tap to reveal!', w/2, h/2 + 4);
      ctx.globalCompositeOperation = 'destination-out';
    }
    paintFoil();
    function clear(){
      if(cleared) return;
      cleared = true;
      cv.classList.add('cleared');
      if(revBtn) revBtn.hidden = true;
      if(C.award) C.award('explorer');
    }
    function scratch(e){
      var rect = cv.getBoundingClientRect();
      var x = e.clientX - rect.left, y = e.clientY - rect.top;
      ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI*2); ctx.fill();
    }
    cv.addEventListener('pointerdown', function(e){ down = true; scratch(e); });
    cv.addEventListener('pointermove', function(e){ if(down) scratch(e); });
    cv.addEventListener('pointerup', function(){ down = false; clear(); });
    cv.addEventListener('click', clear);
    if(revBtn) revBtn.onclick = clear;
    if(window.ResizeObserver) new ResizeObserver(function(){ if(!cleared) paintFoil(); }).observe(card);
  });

  /* 3. 3D-Flip Flashcards */
  $$('.flip-card').forEach(function(fc){
    fc.setAttribute('aria-pressed', 'false');
    fc.onclick = function(){
      var on = fc.classList.toggle('flipped');
      fc.setAttribute('aria-pressed', on ? 'true' : 'false');
      if(on && C.award) C.award('explorer');
    };
  });

  /* 4. Per-Section "Try It Yourself" Micro-Sandboxes (shared lazy Pyodide runner) */
  $$('.try-it').forEach(function(box){
    var ed = box.querySelector('.try-ed');
    var out = box.querySelector('.try-out');
    var runBtn = box.querySelector('[data-try-run]');
    var rstBtn = box.querySelector('[data-try-reset]');
    var hintBtn = box.querySelector('[data-try-hint]');
    var hintEl = box.querySelector('.try-hint');
    var sosBtn = box.querySelector('[data-try-sos]');
    var sosEl = box.querySelector('.try-sos');
    if(!ed || !out || !runBtn) return;
    var starter = ed.value;
    if(C.tabKey) C.tabKey(ed);
    if(rstBtn) rstBtn.onclick = function(){
      ed.value = starter;
      out.className = 'try-out';
      out.textContent = 'Reset to starter snippet. Click ▶ Run to execute!';
    };
    if(hintBtn && hintEl) hintBtn.onclick = function(){ hintEl.hidden = !hintEl.hidden; };
    if(sosBtn && sosEl){
      sosBtn.onclick = function(){
        var open = sosEl.hidden;
        sosEl.hidden = !open;
        sosBtn.classList.toggle('on', open);
        sosBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if(open && C.award) C.award('explorer');
      };
    }
    runBtn.onclick = function(){
      if(!window.SERVE_PY){
        out.className = 'try-out err';
        out.textContent = 'Python runtime unavailable offline.';
        return;
      }
      var mode = box.dataset.tryMode || 'python';
      var preludeKey = box.dataset.prelude || '';
      var prelude = (window.SERVE_PRELUDES && preludeKey) ? (window.SERVE_PRELUDES[preludeKey] || '') : '';
      var pkgs = box.dataset.packages ? box.dataset.packages.split(',').map(function(s){ return s.trim(); }).filter(Boolean) : [];
      var code = ed.value;
      if(mode === 'sql'){
        code = 'import json\n__q__ = ' + JSON.stringify(code) + '\n__cur__ = __con__.execute(__q__)\n__rows__ = __cur__.fetchall()\nif __cur__.description:\n    print(" | ".join(d[0] for d in __cur__.description))\n    for r in __rows__[:15]: print(" | ".join(str(x) for x in r))\nelse:\n    print("OK —", __cur__.rowcount, "row(s) affected")';
      }
      runBtn.disabled = true;
      out.className = 'try-out';
      out.textContent = pkgs.length ? 'Loading ' + pkgs.join(', ') + ' & running…' : 'Running in browser… (first run warms up Python once)';
      window.SERVE_PY.run(code, '', { prelude: prelude, packages: pkgs }).then(function(res){
        runBtn.disabled = false;
        if(res.timeout){ out.className = 'try-out err'; out.textContent = 'Timed out — check for infinite loops.'; }
        else if(res.error){ out.className = 'try-out err'; out.textContent = window.SERVE_PY.friendlyErr(res.error) + '\nTip: ' + window.SERVE_PY.tipForError(res.error); }
        else { out.className = 'try-out'; out.textContent = res.out || '(ran cleanly with no print output)'; }
        if(C.award) C.award('explorer');
      }).catch(function(err){
        runBtn.disabled = false;
        out.className = 'try-out err';
        out.textContent = 'Could not start Python: ' + err.message;
      });
    };
  });

  /* 5. Shared Data-Driven 2D Interactive Infographics & Diagrams (data-viz2d) */
  function dprCanvas(cv, w, h){
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr;
    cv.style.width = '100%'; cv.style.maxWidth = w + 'px'; cv.style.height = 'auto';
    var ctx = cv.getContext('2d');
    if(ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }
  function erf(x){
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429*t - 1.453152027)*t) + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t*Math.exp(-x*x);
    return s * y;
  }
  function normPdf(x, mu, sd){ var z = (x - mu) / sd; return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI)); }
  function normCdf(x){ return 0.5 * (1 + erf(x / Math.SQRT2)); }
  function btnBar(items, activeIdx, onPick){
    var bar = document.createElement('div'); bar.className = 'viz2d-modes';
    items.forEach(function(lbl, idx){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mode-btn' + (idx === activeIdx ? ' on' : '');
      b.textContent = lbl;
      b.onclick = function(){
        Array.prototype.forEach.call(bar.children, function(x, k){ x.classList.toggle('on', k === idx); });
        onPick(idx);
        if(C.award) C.award('explorer');
      };
      bar.appendChild(b);
    });
    return bar;
  }
  function sliderRow(lbl, min, max, step, val, fmt, onChange){
    var wrap = document.createElement('div'); wrap.className = 'slider';
    var l = document.createElement('label');
    var b = document.createElement('b'); b.textContent = lbl;
    var v = document.createElement('span'); v.className = 'mono'; v.textContent = fmt ? fmt(val) : val;
    l.appendChild(b); l.appendChild(v);
    var inp = document.createElement('input');
    inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
    inp.oninput = function(){ var num = +inp.value; v.textContent = fmt ? fmt(num) : num; onChange(num); };
    wrap.appendChild(l); wrap.appendChild(inp);
    return wrap;
  }
  function mkInfo(txt){ var p = document.createElement('p'); p.className = 'viz2d-read'; p.setAttribute('aria-live','polite'); p.textContent = txt || ''; return p; }
  function mkCv(w, h, aria){ var c = document.createElement('canvas'); c.className = 'viz2d-cv'; c.width = w; c.height = h; c.setAttribute('aria-label', aria); return c; }

  var VIZ = {
    stack: function(root){
      var frames = [
        {fn:'main()', vars:'orders = [400, 1200, 250]', note:'Program starts in global frame. Ready to call apply_gst(1200).'},
        {fn:'apply_gst(amt=1200)', vars:'rate = 0.18', note:'PUSH! New stack frame created for apply_gst() with local var amt=1200.'},
        {fn:'round_inr(val=1416.0)', vars:'digits = 2', note:'PUSH! Nested call adds round_inr() on TOP of the LIFO stack.'},
        {fn:'apply_gst(amt=1200)', vars:'total = 1416.0 ← returned', note:'POP! round_inr() returns 1416.0 and vanishes from memory.'},
        {fn:'main()', vars:'bill = 1416.0 (safe!)', note:'POP! apply_gst() finishes and hands 1416.0 back to main().'}
      ];
      var step = 0, box = document.createElement('div'), info = mkInfo(), stage = document.createElement('div');
      stage.className = 'viz2d-stage';
      function draw(){
        var active = step <= 2 ? frames.slice(0, step + 1) : (step === 3 ? [frames[0], frames[3]] : [frames[4]]);
        stage.innerHTML = '<div class="stk-col">' + active.slice().reverse().map(function(f, idx){
          return '<div class="stk-frame' + (idx===0?' top':'') + '"><span class="stk-tag">' + (idx===0?'TOP FRAME':'WAITING') + '</span><b>' + esc(f.fn) + '</b><code>' + esc(f.vars) + '</code></div>';
        }).join('') + '</div>';
        info.textContent = 'Step ' + (step+1) + '/' + frames.length + ': ' + frames[step].note;
      }
      var top = document.createElement('div'); top.className = 'viz2d-top';
      top.appendChild(btnBar(['1. Start','2. Call GST','3. Nested Call','4. Return Inner','5. Return Main'], 0, function(i){ step=i; draw(); }));
      var nxt = document.createElement('button'); nxt.type='button'; nxt.className='gd-btn'; nxt.textContent='Next Step →';
      nxt.onclick = function(){ step=(step+1)%frames.length; Array.prototype.forEach.call(top.querySelectorAll('.mode-btn'), function(b,k){ b.classList.toggle('on', k===step); }); draw(); };
      top.appendChild(nxt); box.appendChild(top); box.appendChild(stage); box.appendChild(info); root.appendChild(box); draw();
    },

    uml: function(root){
      var objs = [{name:'acc1', holder:'Asha', bal:2500}];
      var pool = ['Rohan','Meera','Kabir','Neha'];
      var top = document.createElement('div'); top.className = 'viz2d-top';
      var addB = document.createElement('button'); addB.type='button'; addB.className='gd-btn'; addB.textContent='+ New Account()';
      var rstB = document.createElement('button'); rstB.type='button'; rstB.className='btn light small'; rstB.textContent='Reset';
      var wrap = document.createElement('div'); wrap.className = 'uml-wrap';
      var info = mkInfo('Class is the blueprint (written once). Click + New Account() to stamp out independent objects!');
      function draw(){
        wrap.innerHTML = '<div class="uml-cls"><div class="uml-hdr">class WalletAccount</div><div class="uml-sec"><small>ATTRIBUTES</small><code>self.holder: str</code><code>self.balance: int</code></div><div class="uml-sec"><small>METHODS</small><code>deposit(amt)</code><code>withdraw(amt)</code></div></div>' +
          '<div class="uml-insts">' + objs.map(function(o, i){
            return '<div class="uml-obj"><div class="uml-ohdr">' + esc(o.name) + ' · <i>WalletAccount</i></div><code>holder = "' + esc(o.holder) + '"</code><code>balance = ₹' + o.bal + '</code><div class="uml-acts"><button type="button" class="btn small" data-dep="' + i + '">+₹500</button><button type="button" class="btn light small" data-wd="' + i + '">−₹300</button></div></div>';
          }).join('') + '</div>';
        Array.prototype.forEach.call(wrap.querySelectorAll('[data-dep]'), function(b){
          b.onclick = function(){ var o=objs[+b.dataset.dep]; o.bal+=500; info.textContent=o.name+'.deposit(500) → only '+o.name+' changed! Other instances untouched.'; draw(); };
        });
        Array.prototype.forEach.call(wrap.querySelectorAll('[data-wd]'), function(b){
          b.onclick = function(){ var o=objs[+b.dataset.wd]; if(o.bal>=300){ o.bal-=300; info.textContent=o.name+'.withdraw(300) → balance is now ₹'+o.bal+'.'; } else { info.textContent='Guard caught low balance on '+o.name+'!'; } draw(); };
        });
      }
      addB.onclick = function(){
        if(objs.length >= 4) return;
        var n = pool[objs.length - 1] || ('User'+objs.length);
        objs.push({name:'acc'+(objs.length+1), holder:n, bal:1000 + objs.length*500});
        info.textContent='Instantiated acc'+objs.length+' = WalletAccount("'+n+'") in its own memory slot!'; draw();
      };
      rstB.onclick = function(){ objs=[{name:'acc1', holder:'Asha', bal:2500}]; info.textContent='Reset to 1 object instance.'; draw(); };
      var rg = document.createElement('div'); rg.className='row'; rg.style.margin='0'; rg.appendChild(addB); rg.appendChild(rstB);
      top.appendChild(rg); root.appendChild(top); root.appendChild(wrap); root.appendChild(info); draw();
    },

    clt: function(root){
      var dist = 0, n = 5, samples = [];
      var cv = mkCv(640, 230, 'Central Limit Theorem sampling histogram');
      var info = mkInfo();
      function sampleOne(){
        if(dist === 0) return Math.pow(Math.random(), 2.4) * 100; // right-skewed
        if(dist === 1) return Math.random() * 100; // uniform
        return (Math.random() < 0.5 ? 20 : 80) + (Math.random() - 0.5) * 22; // bimodal
      }
      function resample(){
        samples = [];
        for(var i=0;i<600;i++){ var s=0; for(var k=0;k<n;k++) s+=sampleOne(); samples.push(s/n); }
        draw();
      }
      function draw(){
        var ctx = dprCanvas(cv, 640, 230); if(!ctx) return;
        ctx.fillStyle = '#091020'; ctx.fillRect(0,0,640,230);
        var bins = new Array(24).fill(0);
        samples.forEach(function(v){ var b = Math.min(23, Math.max(0, Math.floor(v / 100 * 24))); bins[b]++; });
        var mx = Math.max.apply(null, bins) || 1;
        var mu = samples.reduce(function(a,b){return a+b;},0)/samples.length;
        var sd = Math.sqrt(samples.reduce(function(a,b){return a+(b-mu)*(b-mu);},0)/samples.length) || 1;
        var pw = 560, ph = 158, ox = 42, oy = 186;
        ctx.strokeStyle = 'rgba(148,163,184,.25)'; ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+pw,oy); ctx.stroke();
        bins.forEach(function(c, i){
          var bh = (c / mx) * ph;
          ctx.fillStyle = n >= 10 ? 'rgba(52,211,153,.72)' : 'rgba(56,189,248,.72)';
          ctx.fillRect(ox + i*(pw/24)+2, oy - bh, pw/24 - 4, bh);
        });
        ctx.strokeStyle = '#ffbe55'; ctx.lineWidth = 2.6; ctx.beginPath();
        for(var x=0;x<=100;x+=1){
          var yVal = normPdf(x, mu, sd) * samples.length * (100/24);
          var py = oy - (yVal / mx) * ph;
          var px = ox + (x/100)*pw;
          if(x===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
        }
        ctx.stroke();
        ctx.fillStyle='#cbd5e1'; ctx.font='700 12px "DM Mono",monospace';
        ctx.fillText('600 Sample Means (n=' + n + ')  |  mean=' + mu.toFixed(1) + '  SD=' + sd.toFixed(1), ox, 20);
        ctx.fillStyle='#94a3b8'; ctx.fillText('0', ox, oy+16); ctx.fillText('50', ox+pw/2-8, oy+16); ctx.fillText('100', ox+pw-18, oy+16);
        info.textContent = n===1 ? 'Raw source shape (n=1): clearly non-normal!' : (n>=15 ? 'CLT magic! Even from a skewed/bimodal source, the distribution of sample means forms a tight Normal bell!' : 'Already smoothing out — raise n to 20+ to watch SD shrink as σ/√n!');
      }
      var top = document.createElement('div'); top.className = 'viz2d-top';
      top.appendChild(btnBar(['Right-Skewed','Uniform','Bimodal'], 0, function(i){ dist=i; resample(); }));
      var rb = document.createElement('button'); rb.type='button'; rb.className='btn light small'; rb.textContent='↻ Resample 600'; rb.onclick=resample;
      top.appendChild(rb);
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Sample size (n)', 1, 30, 1, 5, function(v){ return 'n = '+v; }, function(v){ n=v; resample(); }));
      root.appendChild(top); root.appendChild(sg); root.appendChild(cv); root.appendChild(info); resample();
    },

    abtest: function(root){
      var eff = 1.8, alpha = 0.05;
      var cv = mkCv(640, 220, 'A/B hypothesis test normal curves and p-value');
      var info = mkInfo();
      function draw(){
        var ctx = dprCanvas(cv, 640, 220); if(!ctx) return;
        ctx.fillStyle = '#091020'; ctx.fillRect(0,0,640,220);
        var ox=36, pw=568, oy=180, ph=135;
        var zCrit = alpha <= 0.01 ? 2.576 : alpha <= 0.05 ? 1.96 : 1.645;
        var pVal = 2 * (1 - normCdf(Math.abs(eff)));
        function px(z){ return ox + (z + 4) / 10 * pw; }
        function py(y){ return oy - y / 0.42 * ph; }
        // Shade alpha tail on H0
        ctx.fillStyle = 'rgba(251,113,133,.36)';
        ctx.beginPath(); ctx.moveTo(px(zCrit), oy);
        for(var z=zCrit; z<=6; z+=0.08) ctx.lineTo(px(z), py(normPdf(z,0,1)));
        ctx.lineTo(px(6), oy); ctx.closePath(); ctx.fill();
        // H0 curve
        ctx.strokeStyle='#67e8f9'; ctx.lineWidth=2.5; ctx.beginPath();
        for(var z0=-4; z0<=6; z0+=0.08){ if(z0===-4) ctx.moveTo(px(z0),py(normPdf(z0,0,1))); else ctx.lineTo(px(z0),py(normPdf(z0,0,1))); }
        ctx.stroke();
        // H1 curve shifted by eff
        ctx.strokeStyle='#34d399'; ctx.lineWidth=2.5; ctx.beginPath();
        for(var z1=-4; z1<=6; z1+=0.08){ if(z1===-4) ctx.moveTo(px(z1),py(normPdf(z1,eff,1))); else ctx.lineTo(px(z1),py(normPdf(z1,eff,1))); }
        ctx.stroke();
        // Observed z marker
        ctx.strokeStyle='#ffbe55'; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(px(eff), 26); ctx.lineTo(px(eff), oy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='#cbd5e1'; ctx.font='700 12px "DM Mono",monospace';
        ctx.fillText('H0 (Control, cyan)  vs  H1 (Variant, green)  |  p ≈ ' + pVal.toFixed(4) + '  α = ' + alpha.toFixed(2), ox, 20);
        var rej = pVal < alpha;
        ctx.fillStyle = rej ? '#34d399' : '#fda4af';
        ctx.fillText(rej ? '✓ Statistically Significant (Reject H0)' : '✗ Not Significant (Fail to Reject H0)', ox, 206);
        info.textContent = rej ? 'Variant signal cleared the red α=' + alpha.toFixed(2) + ' critical fence (z=' + eff.toFixed(1) + ' > ' + zCrit.toFixed(2) + '). Safe to ship A/B winner!' : 'Overlap is still too large (p=' + pVal.toFixed(3) + ' ≥ α=' + alpha.toFixed(2) + '). Collect more users or test a stronger change!';
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Observed Effect (z)', 0, 4.2, 0.1, 1.8, function(v){ return 'z = '+v.toFixed(1); }, function(v){ eff=v; draw(); }));
      sg.appendChild(sliderRow('Significance (α)', 0.01, 0.10, 0.04, 0.05, function(v){ return 'α = '+(v<=0.02?'0.01':v<=0.07?'0.05':'0.10'); }, function(v){ alpha=(v<=0.02?0.01:v<=0.07?0.05:0.10); draw(); }));
      root.appendChild(sg); root.appendChild(cv); root.appendChild(info); draw();
    },

    bayes: function(root){
      var prev = 5, sens = 90, fpr = 10;
      var grid = document.createElement('div'); grid.className = 'bayes-grid';
      var info = mkInfo();
      function draw(){
        var realPos = Math.round(prev);
        var realNeg = 100 - realPos;
        var tp = Math.round(realPos * sens / 100);
        var fn = realPos - tp;
        var fp = Math.round(realNeg * fpr / 100);
        var tn = Math.max(0, realNeg - fp);
        var post = (tp + fp) ? (tp / (tp + fp) * 100) : 0;
        var cells = [];
        for(var i=0;i<tp;i++) cells.push(['tp','TP']);
        for(var j=0;j<fn;j++) cells.push(['fn','FN']);
        for(var k=0;k<fp;k++) cells.push(['fp','FP']);
        for(var m=0;m<tn;m++) cells.push(['tn','']);
        grid.innerHTML = cells.slice(0,100).map(function(c){ return '<i class="bg-cell '+c[0]+'" title="'+c[1]+'"></i>'; }).join('');
        info.textContent = 'Out of 100 cases: ' + tp + ' True Pos (green) vs ' + fp + ' False Alarms (red) → P(Disease | Positive Test) = ' + tp + '/(' + tp + '+' + fp + ') = ' + post.toFixed(1) + '%!';
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Prevalence (%)', 1, 40, 1, 5, function(v){ return v+'%'; }, function(v){ prev=v; draw(); }));
      sg.appendChild(sliderRow('Sensitivity (%)', 50, 100, 5, 90, function(v){ return v+'%'; }, function(v){ sens=v; draw(); }));
      sg.appendChild(sliderRow('False Alarm Rate (%)', 1, 25, 1, 10, function(v){ return v+'%'; }, function(v){ fpr=v; draw(); }));
      var leg = document.createElement('div'); leg.className='mem-badges';
      leg.innerHTML='<span class="yes">■ True Pos (TP)</span><span class="no">■ False Alarm (FP)</span><span>■ Missed (FN)</span><span>■ True Neg (TN)</span>';
      root.appendChild(sg); root.appendChild(grid); root.appendChild(leg); root.appendChild(info); draw();
    },

    mat2d: function(root){
      var M = [1.2, 0.4, 0.0, 1.0];
      var cv = mkCv(640, 240, '2D linear transformation matrix grid');
      var info = mkInfo();
      function draw(){
        var ctx = dprCanvas(cv, 640, 240); if(!ctx) return;
        ctx.fillStyle='#091020'; ctx.fillRect(0,0,640,240);
        var cx=320, cy=125, s=46;
        function tx(x,y){ return [cx + (M[0]*x + M[1]*y)*s, cy - (M[2]*x + M[3]*y)*s]; }
        // Base axes
        ctx.strokeStyle='rgba(148,163,184,.25)'; ctx.lineWidth=1;
        for(var g=-4;g<=4;g++){
          ctx.beginPath(); ctx.moveTo(cx+g*s,0); ctx.lineTo(cx+g*s,240); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0,cy+g*s); ctx.lineTo(640,cy+g*s); ctx.stroke();
        }
        // Transformed unit square
        var p0=tx(0,0), p1=tx(1,0), p2=tx(1,1), p3=tx(0,1);
        ctx.fillStyle='rgba(124,58,237,.32)'; ctx.strokeStyle='#a78bfa'; ctx.lineWidth=2;
        ctx.beginPath(); ctx.moveTo(p0[0],p0[1]); ctx.lineTo(p1[0],p1[1]); ctx.lineTo(p2[0],p2[1]); ctx.lineTo(p3[0],p3[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Basis arrows i-hat, j-hat
        function arrow(p,col,lbl){
          ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(p[0],p[1]); ctx.stroke();
          ctx.fillStyle=col; ctx.beginPath(); ctx.arc(p[0],p[1],4.5,0,Math.PI*2); ctx.fill();
          ctx.font='800 12px "DM Mono",monospace'; ctx.fillText(lbl, p[0]+7, p[1]-6);
        }
        arrow(p1,'#67e8f9','î'); arrow(p3,'#34d399','ĵ');
        var det = M[0]*M[3] - M[1]*M[2];
        ctx.fillStyle='#cbd5e1'; ctx.font='700 12px "DM Mono",monospace';
        ctx.fillText('A = [['+M[0].toFixed(1)+', '+M[1].toFixed(1)+'], ['+M[2].toFixed(1)+', '+M[3].toFixed(1)+']]   det(A) = '+det.toFixed(2), 18, 22);
        info.textContent = Math.abs(det) < 0.05 ? 'Singular matrix (det ≈ 0)! Area collapsed onto a flat line — inverse does NOT exist!' : 'Area of the purple unit square scaled by |det(A)| = ' + Math.abs(det).toFixed(2) + '×. Trace = ' + (M[0]+M[3]).toFixed(2) + '.';
      }
      var presets = [
        ['Shear', [1.2,0.7,0.0,1.0]],
        ['Scale 1.5×', [1.5,0,0,1.5]],
        ['Rotate 45°', [0.71,-0.71,0.71,0.71]],
        ['Collapse det=0', [1.2,0.6,0.6,0.3]],
        ['Identity', [1,0,0,1]]
      ];
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(presets.map(function(p){return p[0];}), 0, function(i){ M=presets[i][1].slice(); draw(); }));
      root.appendChild(top); root.appendChild(cv); root.appendChild(info); draw();
    },

    sqlpipe: function(root){
      var stages = [
        {k:'1. FROM', d:'Load all 6 raw order rows from table orders.', rows:[['Pune',1200,'paid'],['Mumbai',400,'fail'],['Pune',800,'paid'],['Delhi',1500,'paid'],['Mumbai',2100,'paid'],['Delhi',300,'paid']]},
        {k:'2. WHERE', d:'Filter rows BEFORE grouping: keep status = "paid" (drops Mumbai ₹400).', rows:[['Pune',1200,'paid'],['Pune',800,'paid'],['Delhi',1500,'paid'],['Mumbai',2100,'paid'],['Delhi',300,'paid']]},
        {k:'3. GROUP BY', d:'Collapse rows into one bucket per city & sum amount.', rows:[['Pune',2000,'2 orders'],['Mumbai',2100,'1 order'],['Delhi',1800,'2 orders']]},
        {k:'4. HAVING', d:'Filter groups AFTER aggregation: keep total ≥ ₹1900 (drops Delhi).', rows:[['Pune',2000,'2 orders'],['Mumbai',2100,'1 order']]},
        {k:'5. ORDER BY', d:'Sort winners descending by revenue.', rows:[['Mumbai',2100,'1 order'],['Pune',2000,'2 orders']]},
        {k:'6. LIMIT 1', d:'Return only the top 1 winning city!', rows:[['Mumbai',2100,'WINNER']]}
      ];
      var idx=0, tbl=document.createElement('div'), info=mkInfo();
      var top=document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(stages.map(function(s){return s.k;}), 0, function(i){ idx=i; draw(); }));
      function draw(){
        var s = stages[idx];
        tbl.innerHTML = '<div class="tw" style="margin:6px 0"><table><thead><tr><th>City</th><th>Amount</th><th>Status / Note</th></tr></thead><tbody>' +
          s.rows.map(function(r){ return '<tr><td><b>'+esc(r[0])+'</b></td><td class="mono">₹'+r[1]+'</td><td>'+esc(r[2])+'</td></tr>'; }).join('') +
          '</tbody></table></div>';
        info.textContent = s.k + ' — ' + s.d;
      }
      root.appendChild(top); root.appendChild(tbl); root.appendChild(info); draw();
    },

    join: function(root){
      var modes = ['INNER JOIN','LEFT JOIN','RIGHT JOIN','FULL OUTER'];
      var cust = [[1,'Asha'],[2,'Rohan'],[3,'Meera']];
      var ord = [[1,950],[1,420],[4,700]];
      var m=0, out=document.createElement('div'), info=mkInfo();
      function rowsFor(mode){
        if(mode===0) return [[1,'Asha',950],[1,'Asha',420]];
        if(mode===1) return [[1,'Asha',950],[1,'Asha',420],[2,'Rohan','NULL'],[3,'Meera','NULL']];
        if(mode===2) return [[1,'Asha',950],[1,'Asha',420],[4,'NULL',700]];
        return [[1,'Asha',950],[1,'Asha',420],[2,'Rohan','NULL'],[3,'Meera','NULL'],[4,'NULL',700]];
      }
      var MSG = [
        'INNER JOIN keeps ONLY matching customer_id keys (id=1).',
        'LEFT JOIN keeps ALL customers — Rohan & Meera get NULL orders.',
        'RIGHT JOIN keeps ALL orders — orphan order id=4 gets NULL customer.',
        'FULL OUTER keeps EVERY row from both tables (NULLs fill gaps).'
      ];
      function draw(){
        var rs = rowsFor(m);
        var svg = '<svg viewBox="0 0 260 110" class="join-svg" aria-hidden="true">' +
          '<circle cx="95" cy="55" r="44" fill="' + (m===1||m===3?'rgba(56,189,248,.42)':'rgba(56,189,248,.12)') + '" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<circle cx="165" cy="55" r="44" fill="' + (m===2||m===3?'rgba(255,153,51,.42)':'rgba(255,153,51,.12)') + '" stroke="#ff9933" stroke-width="2.5"/>' +
          '<clipPath id="jclip"><circle cx="95" cy="55" r="44"/></clipPath>' +
          '<circle cx="165" cy="55" r="44" clip-path="url(#jclip)" fill="rgba(52,211,153,.55)"/>' +
          '<text x="58" y="59" fill="#e2e8f0" font-size="11" font-weight="800">CUST</text>' +
          '<text x="172" y="59" fill="#e2e8f0" font-size="11" font-weight="800">ORD</text></svg>';
        out.innerHTML = '<div class="join-grid">' + svg + '<div class="tw" style="margin:0"><table><thead><tr><th>id</th><th>name</th><th>amount</th></tr></thead><tbody>' +
          rs.map(function(r){ return '<tr><td>'+r[0]+'</td><td class="'+(r[1]==='NULL'?'null-v':'')+'">'+r[1]+'</td><td class="'+(r[2]==='NULL'?'null-v':'')+'">'+r[2]+'</td></tr>'; }).join('') +
          '</tbody></table></div></div>';
        info.textContent = modes[m] + ': ' + MSG[m] + ' (' + rs.length + ' rows)';
      }
      var top=document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(modes, 0, function(i){ m=i; draw(); }));
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    window: function(root){
      var fns = ['ROW_NUMBER()','RANK()','DENSE_RANK()','LAG(amt)','SUM() OVER'];
      var data = [['Asha',900],['Kabir',900],['Meera',700],['Rohan',500]];
      var m=0, out=document.createElement('div'), info=mkInfo();
      var vals = [
        [1,2,3,4],
        [1,1,3,4],
        [1,1,2,3],
        ['NULL',900,900,700],
        [900,1800,2500,3000]
      ];
      var desc = [
        'Always assigns unique sequential integers 1, 2, 3, 4 even on a tie!',
        'Ties share rank 1, then SKIPS rank 2 → jumps straight to 3.',
        'Ties share rank 1 with NO gap → next rank is 2.',
        'Peeks 1 row backward without collapsing rows (ideal for day-over-day delta!).',
        'Running cumulative total — keeps all 4 detail rows intact!'
      ];
      function draw(){
        out.innerHTML = '<div class="tw" style="margin:6px 0"><table><thead><tr><th>Rep</th><th>Sales (₹)</th><th>' + esc(fns[m]) + '</th></tr></thead><tbody>' +
          data.map(function(r,i){ return '<tr><td><b>'+r[0]+'</b></td><td class="mono">₹'+r[1]+'</td><td class="mono" style="color:var(--saffron);font-weight:800">'+vals[m][i]+'</td></tr>'; }).join('') +
          '</tbody></table></div>';
        info.textContent = fns[m] + ': ' + desc[m];
      }
      var top=document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(fns, 0, function(i){ m=i; draw(); }));
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    bcast: function(root){
      var cases = [
        {lbl:'(3,1) + (1,4) ✓', a:[[10],[20],[30]], b:[[1,2,3,4]], ok:true, note:'Both dimensions stretch along axis of size 1 → clean (3, 4) output with ZERO memory copy!'},
        {lbl:'(2,3) + (3,) ✓', a:[[1,2,3],[4,5,6]], b:[[10,20,30]], ok:true, note:'Right-aligned: (3,) broadcasts to (1,3) then stretches across 2 rows → (2, 3)!'},
        {lbl:'(2,3) + (2,) ✗', a:[[1,2,3],[4,5,6]], b:[[10,20]], ok:false, note:'ValueError! Right-most dimensions 3 vs 2 do NOT match and neither is 1.'}
      ];
      var c=0, out=document.createElement('div'), info=mkInfo();
      function grid(mat, cls){
        return '<div class="bc-mat '+cls+'">' + mat.map(function(r){ return '<div class="bc-row">' + r.map(function(v){ return '<span>'+v+'</span>'; }).join('') + '</div>'; }).join('') + '</div>';
      }
      function draw(){
        var cs = cases[c];
        var res = cs.ok ? cs.a.map(function(row){ return cs.b[0].map(function(bv){ return row[0] + bv; }); }) : null;
        if(cs.ok && cs.a[0].length===3){
          res = cs.a.map(function(row){ return row.map(function(av,j){ return av + cs.b[0][j]; }); });
        }
        out.innerHTML = '<div class="bc-wrap">' + grid(cs.a,'') + '<b class="bc-op">+</b>' + grid(cs.b,'ghost') + '<b class="bc-op">=</b>' +
          (cs.ok ? grid(res,'ok') : '<div class="bc-err">ValueError:<br>operands could not be broadcast together</div>') + '</div>';
        info.textContent = cs.note;
      }
      var top=document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(cases.map(function(x){return x.lbl;}), 0, function(i){ c=i; draw(); }));
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    groupby: function(root){
      var fns = ['SUM','MEAN','COUNT','MAX'];
      var raw = [['Pune',400],['Mumbai',900],['Pune',600],['Delhi',500],['Mumbai',300]];
      var m=0, out=document.createElement('div'), info=mkInfo();
      function agg(vals){
        if(m===0) return '₹' + vals.reduce(function(a,b){return a+b;},0);
        if(m===1) return '₹' + (vals.reduce(function(a,b){return a+b;},0)/vals.length).toFixed(0);
        if(m===2) return vals.length + ' rows';
        return '₹' + Math.max.apply(null, vals);
      }
      function draw(){
        var groups = {Pune:[400,600], Mumbai:[900,300], Delhi:[500]};
        out.innerHTML = '<div class="gb-wrap">' +
          '<div class="gb-col"><small>1. SPLIT</small>' + Object.keys(groups).map(function(k){ return '<div class="gb-box"><b>'+k+'</b><code>['+groups[k].join(', ')+']</code></div>'; }).join('') + '</div>' +
          '<div class="gb-arrow">→ ' + fns[m] + ' →</div>' +
          '<div class="gb-col"><small>2. APPLY + COMBINE</small>' + Object.keys(groups).map(function(k){ return '<div class="gb-box ok"><b>'+k+'</b><span class="mono">'+agg(groups[k])+'</span></div>'; }).join('') + '</div></div>';
        info.textContent = 'df.groupby("city")["amt"].' + fns[m].toLowerCase() + '() — splits into 3 buckets, applies ' + fns[m] + ', combines back into a neat Series!';
      }
      var top=document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(fns, 0, function(i){ m=i; draw(); }));
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    heatmap: function(root){
      var labels = ['Area','BHK','Price','Age','Metro_km'];
      var M = [
        [ 1.00, 0.84, 0.91,-0.18,-0.25],
        [ 0.84, 1.00, 0.79,-0.12,-0.19],
        [ 0.91, 0.79, 1.00,-0.32,-0.58],
        [-0.18,-0.12,-0.32, 1.00, 0.22],
        [-0.25,-0.19,-0.58, 0.22, 1.00]
      ];
      var out=document.createElement('div'), info=mkInfo('Tap any cell to inspect correlation strength & feature multicollinearity!');
      function col(v){
        if(v>=0) return 'rgba(52,211,153,'+(0.12 + v*0.72)+')';
        return 'rgba(251,113,133,'+(0.12 + Math.abs(v)*0.72)+')';
      }
      var html='<div class="hm-grid" style="grid-template-columns:68px repeat(5,1fr)"><div></div>'+labels.map(function(l){return '<div class="hm-lbl">'+l+'</div>';}).join('');
      M.forEach(function(row,i){
        html += '<div class="hm-lbl">'+labels[i]+'</div>' + row.map(function(v,j){
          return '<button type="button" class="hm-cell" style="background:'+col(v)+'" data-r="'+i+'" data-c="'+j+'">'+v.toFixed(2)+'</button>';
        }).join('');
      });
      html += '</div>'; out.innerHTML = html;
      Array.prototype.forEach.call(out.querySelectorAll('.hm-cell'), function(b){
        b.onclick = function(){
          var i=+b.dataset.r, j=+b.dataset.c, v=M[i][j];
          var txt = i===j ? 'Self-correlation is always +1.00.' : (Math.abs(v)>=0.8 ? 'Very strong linear link ('+v.toFixed(2)+') — check for multicollinearity!' : (v<=-0.5 ? 'Strong negative link ('+v.toFixed(2)+'): farther from Metro lowers flat price!' : 'Moderate/weak linear link ('+v.toFixed(2)+').'));
          info.textContent = labels[i] + ' vs ' + labels[j] + ' → r = ' + v.toFixed(2) + '. ' + txt;
          if(C.award) C.award('explorer');
        };
      });
      root.appendChild(out); root.appendChild(info);
    },

    boxplot: function(root){
      var outlier = 140;
      var cv = mkCv(640, 175, 'IQR box plot with outlier fence');
      var info = mkInfo();
      function draw(){
        var base = [24, 30, 34, 38, 42, 46, 52, outlier];
        var s = base.slice().sort(function(a,b){return a-b;});
        var q1 = 32, med = 40, q3 = 49, iqr = q3 - q1;
        var fence = q3 + 1.5 * iqr; // 74.5
        var mean = s.reduce(function(a,b){return a+b;},0) / s.length;
        var ctx = dprCanvas(cv, 640, 175); if(!ctx) return;
        ctx.fillStyle='#091020'; ctx.fillRect(0,0,640,175);
        function px(v){ return 42 + (v / 170) * 560; }
        // Axis
        ctx.strokeStyle='rgba(148,163,184,.3)'; ctx.beginPath(); ctx.moveTo(42,135); ctx.lineTo(602,135); ctx.stroke();
        [0,40,80,120,160].forEach(function(t){ ctx.fillStyle='#94a3b8'; ctx.font='700 11px "DM Mono",monospace'; ctx.fillText('₹'+t+'L', px(t)-14, 154); });
        // Upper 1.5*IQR fence
        ctx.strokeStyle='#fb7185'; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(px(fence), 28); ctx.lineTo(px(fence), 135); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='#fda4af'; ctx.font='700 11px "DM Mono",monospace'; ctx.fillText('1.5×IQR fence (₹'+fence.toFixed(1)+'L)', px(fence)+6, 38);
        // Whiskers + IQR box
        ctx.strokeStyle='#67e8f9'; ctx.lineWidth=2.5;
        ctx.beginPath(); ctx.moveTo(px(24),82); ctx.lineTo(px(q1),82); ctx.moveTo(px(q3),82); ctx.lineTo(px(Math.min(outlier,52)),82); ctx.stroke();
        ctx.fillStyle='rgba(14,165,233,.28)'; ctx.fillRect(px(q1), 58, px(q3)-px(q1), 48); ctx.strokeRect(px(q1), 58, px(q3)-px(q1), 48);
        // Median & Mean markers
        ctx.strokeStyle='#34d399'; ctx.lineWidth=3.5; ctx.beginPath(); ctx.moveTo(px(med),54); ctx.lineTo(px(med),110); ctx.stroke();
        ctx.fillStyle='#ffbe55'; ctx.beginPath(); ctx.moveTo(px(mean),50); ctx.lineTo(px(mean)-6,38); ctx.lineTo(px(mean)+6,38); ctx.closePath(); ctx.fill();
        // Outlier dot
        var isOut = outlier > fence;
        ctx.fillStyle = isOut ? '#fb7185' : '#67e8f9';
        ctx.beginPath(); ctx.arc(px(outlier), 82, 7.5, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle='#cbd5e1'; ctx.font='700 11.5px "DM Mono",monospace';
        ctx.fillText('Median = ₹'+med+'L (green)  |  Mean = ₹'+mean.toFixed(1)+'L (gold ▲)', 42, 20);
        info.textContent = isOut ? '₹'+outlier+'L crossed the 1.5×IQR fence! Notice Mean jumped to ₹'+mean.toFixed(1)+'L while Median stayed anchored at ₹'+med+'L.' : '₹'+outlier+'L sits safely inside the fence — Mean and Median closely agree!';
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Top flat price (₹L)', 50, 165, 5, 140, function(v){ return '₹'+v+'L'; }, function(v){ outlier=v; draw(); }));
      root.appendChild(sg); root.appendChild(cv); root.appendChild(info); draw();
    },

    scaler: function(root){
      var mode = 0, withOut = true;
      var modes = ['Raw','StandardScaler','MinMax [0,1]','RobustScaler'];
      var out = document.createElement('div'), info = mkInfo();
      function vals(){
        var raw = withOut ? [12, 18, 22, 28, 120] : [12, 18, 22, 28, 34];
        if(mode===0) return raw;
        if(mode===1){
          var mu = raw.reduce(function(a,b){return a+b;},0)/raw.length;
          var sd = Math.sqrt(raw.reduce(function(a,b){return a+(b-mu)*(b-mu);},0)/raw.length) || 1;
          return raw.map(function(x){return (x-mu)/sd;});
        }
        if(mode===2){
          var mn=Math.min.apply(null,raw), mx=Math.max.apply(null,raw);
          return raw.map(function(x){return (x-mn)/(mx-mn || 1);});
        }
        var s=raw.slice().sort(function(a,b){return a-b;}), med=s[2], iqr=(s[3]-s[1])||1;
        return raw.map(function(x){return (x-med)/iqr;});
      }
      function draw(){
        var vs = vals(), mn = Math.min.apply(null,vs), mx = Math.max.apply(null,vs), span = (mx-mn)||1;
        out.innerHTML = '<div class="sc-bars">' + vs.map(function(v,i){
          var w = Math.max(8, ((v-mn)/span)*100);
          return '<div class="sc-row"><span class="mono">x'+i+'</span><div class="sc-track"><i style="width:'+w.toFixed(1)+'%;background:'+(i===4&&withOut?'#fb7185':'#38bdf8')+'"></i></div><b class="mono">'+v.toFixed(2)+'</b></div>';
        }).join('') + '</div>';
        var NOTES = [
          'Raw features span wild scales — distance models (KNN/SVM/GD) get dominated by huge numbers.',
          'StandardScaler centers mean=0, SD=1 — sensitive if a massive outlier (₹120L) pulls the mean!',
          'MinMax squashes strictly into [0,1] — one ₹120L outlier crushes all normal flats near 0.0–0.2!',
          'RobustScaler uses Median & IQR — keeps normal points well-separated even WITH the ₹120L outlier!'
        ];
        info.textContent = NOTES[mode];
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(modes, 0, function(i){ mode=i; draw(); }));
      var ob = document.createElement('button'); ob.type='button'; ob.className='btn light small';
      ob.textContent = 'Outlier: ON';
      ob.onclick = function(){ withOut = !withOut; ob.textContent = 'Outlier: ' + (withOut?'ON':'OFF'); draw(); };
      top.appendChild(ob); root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    poly: function(root){
      var deg = 3;
      var pts = [[-1.0,1.02],[-0.75,0.45],[-0.5,0.28],[-0.25,0.02],[0.0,0.08],[0.25,0.04],[0.5,0.34],[0.75,0.52],[1.0,0.95]];
      var cv = mkCv(640, 220, 'Polynomial degree underfitting vs overfitting');
      var info = mkInfo();
      function fitPoly(d){
        var m = d + 1, A = [], b = [];
        for(var i=0;i<m;i++){
          A.push(new Array(m).fill(0)); b.push(0);
          pts.forEach(function(p){
            for(var j=0;j<m;j++) A[i][j] += Math.pow(p[0], i+j);
            b[i] += p[1] * Math.pow(p[0], i);
          });
          A[i][i] += 1e-6;
        }
        // Gaussian elimination
        for(var k=0;k<m;k++){
          var piv = A[k][k] || 1e-9;
          for(var j=k;j<m;j++) A[k][j] /= piv; b[k] /= piv;
          for(var r=0;r<m;r++){
            if(r===k) continue;
            var f = A[r][k];
            for(var j2=k;j2<m;j2++) A[r][j2] -= f*A[k][j2]; b[r] -= f*b[k];
          }
        }
        return b;
      }
      function evalP(w, x){ return w.reduce(function(acc,c,i){ return acc + c*Math.pow(x,i); }, 0); }
      function draw(){
        var w = fitPoly(deg);
        var ctx = dprCanvas(cv, 640, 220); if(!ctx) return;
        ctx.fillStyle='#091020'; ctx.fillRect(0,0,640,220);
        function px(x){ return 48 + (x + 1.08)/2.16 * 544; }
        function py(y){ return 190 - (y + 0.15)/1.4 * 158; }
        // True curve dashed
        ctx.strokeStyle='rgba(52,211,153,.45)'; ctx.setLineDash([5,4]); ctx.lineWidth=2; ctx.beginPath();
        for(var x=-1;x<=1.01;x+=0.05){ if(x===-1) ctx.moveTo(px(x),py(x*x)); else ctx.lineTo(px(x),py(x*x)); }
        ctx.stroke(); ctx.setLineDash([]);
        // Fitted curve
        ctx.strokeStyle = deg===1 ? '#fb7185' : (deg>=7 ? '#ffbe55' : '#67e8f9'); ctx.lineWidth=2.8; ctx.beginPath();
        for(var x2=-1;x2<=1.01;x2+=0.02){ var yy=Math.max(-0.4,Math.min(1.5,evalP(w,x2))); if(x2===-1) ctx.moveTo(px(x2),py(yy)); else ctx.lineTo(px(x2),py(yy)); }
        ctx.stroke();
        // Points
        var mse=0;
        pts.forEach(function(p){
          mse += Math.pow(evalP(w,p[0]) - p[1], 2);
          ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(px(p[0]), py(p[1]), 4.5, 0, Math.PI*2); ctx.fill();
        });
        mse /= pts.length;
        var tag = deg===1 ? 'UNDERFIT (high bias)' : (deg>=7 ? 'OVERFIT (high variance!)' : 'SWEET SPOT ✓');
        ctx.fillStyle='#cbd5e1'; ctx.font='700 12px "DM Mono",monospace';
        ctx.fillText('degree = ' + deg + '  |  Train MSE = ' + mse.toFixed(4) + '  |  ' + tag, 42, 20);
        info.textContent = deg===1 ? 'A straight line misses the U-curve completely (High Bias / Underfitting).' : (deg>=7 ? 'Degree '+deg+' memorizes every tiny wobble — Train MSE is near 0, yet wild swings crush test accuracy!' : 'Smooth curve tracks the dashed true parabola closely without chasing noise!');
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Polynomial Degree', 1, 8, 1, 3, function(v){ return 'deg = '+v; }, function(v){ deg=v; draw(); }));
      root.appendChild(sg); root.appendChild(cv); root.appendChild(info); draw();
    },

    sigmoid: function(root){
      var w = 1.6, b = 0, xVal = 0.5;
      var cv = mkCv(640, 210, 'Logistic sigmoid curve');
      var info = mkInfo();
      function sig(z){ return 1 / (1 + Math.exp(-z)); }
      function draw(){
        var ctx = dprCanvas(cv, 640, 210); if(!ctx) return;
        ctx.fillStyle='#091020'; ctx.fillRect(0,0,640,210);
        function px(x){ return 48 + (x+5)/10*550; }
        function py(y){ return 182 - y*140; }
        // Threshold 0.5 line
        ctx.strokeStyle='rgba(255,153,51,.55)'; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(48,py(0.5)); ctx.lineTo(598,py(0.5)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle='#67e8f9'; ctx.lineWidth=3; ctx.beginPath();
        for(var x=-5;x<=5.01;x+=0.1){ var p=sig(w*x+b); if(x===-5) ctx.moveTo(px(x),py(p)); else ctx.lineTo(px(x),py(p)); }
        ctx.stroke();
        var curP = sig(w*xVal+b);
        ctx.fillStyle = curP >= 0.5 ? '#34d399' : '#fb7185';
        ctx.beginPath(); ctx.arc(px(xVal), py(curP), 7, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle='#cbd5e1'; ctx.font='700 12px "DM Mono",monospace';
        ctx.fillText('z = ' + w.toFixed(1) + '·(' + xVal.toFixed(1) + ') + (' + b.toFixed(1) + ') = ' + (w*xVal+b).toFixed(2) + '  →  p = ' + curP.toFixed(3), 48, 22);
        info.textContent = 'Predicted class: ' + (curP >= 0.5 ? '1 (YES — p ≥ 0.50)' : '0 (NO — p < 0.50)') + '. Sigmoid squashes ANY real score (-∞..+∞) smoothly into probability (0..1)!';
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Weight (w)', 0.4, 3.5, 0.2, 1.6, function(v){ return v.toFixed(1); }, function(v){ w=v; draw(); }));
      sg.appendChild(sliderRow('Bias (b)', -3, 3, 0.2, 0, function(v){ return v.toFixed(1); }, function(v){ b=v; draw(); }));
      sg.appendChild(sliderRow('Feature (x)', -4, 4, 0.2, 0.5, function(v){ return v.toFixed(1); }, function(v){ xVal=v; draw(); }));
      root.appendChild(sg); root.appendChild(cv); root.appendChild(info); draw();
    },

    tree2d: function(root){
      var cut = 1000;
      var data = [[600,0],[720,0],[850,0],[950,0],[1050,1],[1150,0],[1250,1],[1400,1],[1600,1],[1850,1]];
      var out = document.createElement('div'), info = mkInfo();
      function gini(arr){
        if(!arr.length) return 0;
        var p1 = arr.filter(function(x){return x[1]===1;}).length / arr.length;
        return 1 - p1*p1 - (1-p1)*(1-p1);
      }
      function draw(){
        var L = data.filter(function(d){return d[0]<=cut;}), R = data.filter(function(d){return d[0]>cut;});
        var g = (L.length*gini(L) + R.length*gini(R)) / data.length;
        function dots(arr){ return arr.map(function(x){ return '<span class="td-dot '+(x[1]?'y':'n')+'">'+x[0]+'</span>'; }).join('') || '<i>empty</i>'; }
        out.innerHTML = '<div class="td-tree"><div class="td-root"><b>area_sqft &lt;= ' + cut + ' ?</b><small>Weighted Gini = <b style="color:var(--saffron)">' + g.toFixed(3) + '</b> (lower = purer!)</small></div>' +
          '<div class="td-kids"><div class="td-leaf"><b>YES (≤ '+cut+') · Gini '+gini(L).toFixed(2)+'</b><div>'+dots(L)+'</div></div>' +
          '<div class="td-leaf"><b>NO (&gt; '+cut+') · Gini '+gini(R).toFixed(2)+'</b><div>'+dots(R)+'</div></div></div></div>';
        info.textContent = g < 0.17 ? 'Sharp split! Gini dropped near 0 — each child leaf is mostly one class (red=Budget, green=Premium).' : 'Mixed leaves! Slide the split threshold toward 950–1050 sqft to minimize Gini impurity!';
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Split threshold (sqft)', 650, 1750, 50, 1000, function(v){ return v+' sqft'; }, function(v){ cut=v; draw(); }));
      root.appendChild(sg); root.appendChild(out); root.appendChild(info); draw();
    },

    confmat: function(root){
      var th = 0.50;
      var probs = [
        [0.92,1],[0.85,1],[0.78,1],[0.64,1],[0.55,1],[0.42,1],[0.28,1],
        [0.81,0],[0.62,0],[0.48,0],[0.39,0],[0.31,0],[0.22,0],[0.14,0],[0.09,0],[0.05,0]
      ];
      var out = document.createElement('div'), info = mkInfo();
      function draw(){
        var tp=0,fp=0,fn=0,tn=0;
        probs.forEach(function(p){
          var pred = p[0] >= th ? 1 : 0;
          if(pred===1 && p[1]===1) tp++; else if(pred===1 && p[1]===0) fp++;
          else if(pred===0 && p[1]===1) fn++; else tn++;
        });
        var acc = (tp+tn)/probs.length, prec = tp/(tp+fp||1), rec = tp/(tp+fn||1), f1 = 2*prec*rec/(prec+rec||1);
        out.innerHTML = '<div class="cm2-wrap"><div class="cm2-grid">' +
          '<div class="cm2-cell ok"><b>TP = '+tp+'</b><small>Caught Fraud</small></div>' +
          '<div class="cm2-cell bad"><b>FP = '+fp+'</b><small>False Alarm</small></div>' +
          '<div class="cm2-cell warn"><b>FN = '+fn+'</b><small>Missed Fraud</small></div>' +
          '<div class="cm2-cell ok2"><b>TN = '+tn+'</b><small>Safe OK</small></div></div>' +
          '<div class="cm2-metrics"><span>Accuracy <b>'+(acc*100).toFixed(0)+'%</b></span><span>Precision <b>'+(prec*100).toFixed(0)+'%</b></span><span>Recall <b>'+(rec*100).toFixed(0)+'%</b></span><span>F1 Score <b>'+(f1*100).toFixed(0)+'%</b></span></div></div>';
        info.textContent = th < 0.35 ? 'Low threshold catches almost every positive (high Recall), yet triggers extra False Alarms (lower Precision)!' : (th > 0.65 ? 'Strict threshold keeps Precision high, yet misses real positives (lower Recall)!' : 'Balanced threshold — watch the Precision vs Recall tug-of-war as you slide!');
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Decision Threshold', 0.10, 0.90, 0.05, 0.50, function(v){ return v.toFixed(2); }, function(v){ th=v; draw(); }));
      root.appendChild(sg); root.appendChild(out); root.appendChild(info); draw();
    },

    kfold: function(root){
      var k = 5, active = 0, mode = 0;
      var out = document.createElement('div'), info = mkInfo();
      function draw(){
        var html = '<div class="kf-rows">';
        for(var r=0;r<k;r++){
          html += '<div class="kf-row' + (r===active?' cur':'') + '"><span class="mono">Fold '+(r+1)+'</span>';
          for(var c=0;c<k;c++) html += '<i class="'+(c===r?'val':'trn')+'">'+(c===r?'VAL':'TRN')+'</i>';
          html += '</div>';
        }
        html += '</div>';
        if(mode===1){
          var dots = '';
          for(var gx=0;gx<3;gx++) for(var gy=0;gy<3;gy++) dots += '<circle cx="'+(35+gx*55)+'" cy="'+(22+gy*30)+'" r="5.5" fill="#67e8f9"/>';
          var rpts = [[18,16],[72,42],[131,20],[48,68],[108,78],[156,55],[29,47],[96,12],[144,82]];
          var rdots = rpts.map(function(p){ return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5.5" fill="#ffbe55"/>'; }).join('');
          html += '<div class="gs-compare"><div><small>Grid Search (9 pts, repeats axes)</small><svg viewBox="0 0 180 100">'+dots+'</svg></div><div><small>Random Search (9 unique x & y!)</small><svg viewBox="0 0 180 100">'+rdots+'</svg></div></div>';
        }
        out.innerHTML = html;
        info.textContent = mode===0 ? 'In Fold ' + (active+1) + '/' + k + ', slice ' + (active+1) + ' validates while the other ' + (k-1) + ' slices train. Final CV score averages all ' + k + ' runs!' : 'Random Search covers 9 distinct values on EACH hyperparameter axis vs only 3 for a 3×3 Grid — huge win when one parameter matters most!';
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(['K-Fold CV Strip','Grid vs Random Search'], 0, function(i){ mode=i; draw(); }));
      var stp = document.createElement('button'); stp.type='button'; stp.className='gd-btn'; stp.textContent='Next Fold →';
      stp.onclick = function(){ active=(active+1)%k; draw(); };
      top.appendChild(stp);
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Folds (k)', 3, 7, 1, 5, function(v){ return 'k = '+v; }, function(v){ k=v; active=0; draw(); }));
      root.appendChild(top); root.appendChild(sg); root.appendChild(out); root.appendChild(info); draw();
    },

    /* PR-D Visualizers (Phases 9–20) */
    boost: function(root){
      var step = 1, mode = 0;
      var resid = [[42, -30, 18, -12, 26], [24, -17, 10, -7, 15], [13, -9, 6, -4, 8], [7, -5, 3, -2, 4]];
      var out = document.createElement('div'), info = mkInfo();
      function draw(){
        var rs = resid[step];
        var mae = rs.reduce(function(a,b){return a+Math.abs(b);},0)/rs.length;
        if(mode===1){
          out.innerHTML = '<div class="gb-wrap"><div class="gb-box"><b>Bagging (Random Forest)</b><span>Trees train <b>in parallel</b> on bootstrap copies → slashes <b>variance</b></span></div><div class="gb-arrow">vs</div><div class="gb-box ok"><b>Boosting (XGBoost / LGBM)</b><span>Trees train <b>sequentially</b> on residuals → slashes <b>bias</b></span></div></div>';
          info.textContent = 'Rule of thumb: Random Forest wins quickly on noisy data with minimal tuning; XGBoost/LightGBM/CatBoost win tabular leaderboards when tuned!';
          return;
        }
        out.innerHTML = '<div class="sc-bars">' + rs.map(function(r,i){
          var w = Math.max(6, Math.abs(r)/45*100);
          return '<div class="sc-row"><span class="mono">y'+i+'</span><div class="sc-track"><i style="width:'+w.toFixed(1)+'%;background:'+(r>=0?'#34d399':'#fb7185')+'"></i></div><b class="mono">'+(r>=0?'+':'')+r+'L</b></div>';
        }).join('') + '</div>';
        info.textContent = 'Round ' + step + ': Each new weak tree predicts the leftover residual errors (scaled by learning rate η=0.45). Mean |Error| dropped to ₹' + mae.toFixed(1) + 'L!';
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(['Sequential Boosting','Bagging vs Boosting'], 0, function(i){ mode=i; draw(); }));
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Boosting Rounds', 0, 3, 1, 1, function(v){ return 'Trees: '+(v===0?'Base':v); }, function(v){ step=v; draw(); }));
      root.appendChild(top); root.appendChild(sg); root.appendChild(out); root.appendChild(info); draw();
    },

    shap: function(root){
      var idx = 0;
      var cases = [
        {name:'Baner 3BHK (1450 sqft)', base:50, feats:[['area_sqft=1450',+18],['metro_km=0.4',+9],['bhk=3',+4],['age_yrs=12',-6],['floor=1',-3]]},
        {name:'Distant 1BHK (520 sqft)', base:50, feats:[['area_sqft=520',-16],['metro_km=6.2',-8],['bhk=1',-5],['age_yrs=1',+6],['parking=yes',+2]]}
      ];
      var out = document.createElement('div'), info = mkInfo();
      function draw(){
        var cs = cases[idx], tot = cs.base + cs.feats.reduce(function(a,b){return a+b[1];},0);
        out.innerHTML = '<div class="sc-bars"><div class="sc-row"><span class="mono">Base</span><div class="sc-track"><i style="width:55%;background:#94a3b8"></i></div><b class="mono">₹'+cs.base+'L</b></div>' +
          cs.feats.map(function(f){
            var w = Math.max(8, Math.abs(f[1])/20*100);
            return '<div class="sc-row"><span class="mono" style="grid-column:auto;font-size:10.5px">'+esc(f[0].split('=')[0])+'</span><div class="sc-track"><i style="width:'+w.toFixed(1)+'%;background:'+(f[1]>=0?'#34d399':'#fb7185')+'"></i></div><b class="mono">'+(f[1]>=0?'+':'')+f[1]+'L</b></div>';
          }).join('') +
          '<div class="sc-row"><span class="mono">Pred</span><div class="sc-track"><i style="width:'+Math.min(100,tot/85*100).toFixed(1)+'%;background:#ffbe55"></i></div><b class="mono">₹'+tot+'L</b></div></div>';
        info.textContent = cs.name + ': SHAP guarantees exact additivity — Base (₹' + cs.base + 'L) + sum of feature pushes = exact prediction ₹' + tot + 'L!';
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(cases.map(function(c){return c.name;}), 0, function(i){ idx=i; draw(); }));
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    tsdecomp: function(root){
      var view = 0, win = 4;
      var cv = mkCv(640, 220, 'Time series decomposition plot');
      var info = mkInfo();
      var raw = []; for(var t=0;t<24;t++) raw.push(100 + t*3.2 + Math.sin(t*Math.PI/3)*22 + ((t%3===0)?6:-4));
      function draw(){
        var ctx = dprCanvas(cv, 640, 220); if(!ctx) return;
        ctx.fillStyle='#091020'; ctx.fillRect(0,0,640,220);
        function px(i){ return 42 + i/23*556; }
        function py(v, lo, hi){ return 188 - (v-lo)/(hi-lo)*150; }
        var series = raw, col = '#67e8f9', lo = 75, hi = 205, lbl = 'Raw Sales + Moving Average (gold)';
        if(view===1){ series = raw.map(function(_,t){return 100+t*3.2;}); col='#34d399'; lbl='Trend Component (long-run growth)'; }
        if(view===2){ series = raw.map(function(_,t){return Math.sin(t*Math.PI/3)*22;}); col='#a78bfa'; lo=-30; hi=30; lbl='Seasonality Component (repeating cycle)'; }
        if(view===3){ series = raw.map(function(_,t){return (t%3===0)?6:-4;}); col='#fb7185'; lo=-12; hi=12; lbl='Residual Noise (random surprises)'; }
        ctx.strokeStyle=col; ctx.lineWidth=2.6; ctx.beginPath();
        series.forEach(function(v,i){ if(i===0) ctx.moveTo(px(i),py(v,lo,hi)); else ctx.lineTo(px(i),py(v,lo,hi)); });
        ctx.stroke();
        if(view===0){
          ctx.strokeStyle='#ffbe55'; ctx.lineWidth=2.2; ctx.beginPath();
          for(var j=win-1;j<24;j++){
            var s=0; for(var k=j-win+1;k<=j;k++) s+=raw[k];
            var ma=s/win;
            if(j===win-1) ctx.moveTo(px(j),py(ma,lo,hi)); else ctx.lineTo(px(j),py(ma,lo,hi));
          }
          ctx.stroke();
        }
        ctx.fillStyle='#cbd5e1'; ctx.font='700 12px "DM Mono",monospace'; ctx.fillText(lbl, 42, 20);
        info.textContent = view===0 ? 'Moving Average (window=' + win + ') smooths away seasonal spikes and noise so the upward trend pops out clearly!' : 'Additive decomposition splits every timestamp: y(t) = Trend(t) + Seasonality(t) + Residual(t).';
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(['Raw + MA','Trend','Seasonality','Noise'], 0, function(i){ view=i; draw(); }));
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('MA Window', 2, 8, 1, 4, function(v){ return v+' periods'; }, function(v){ win=v; draw(); }));
      root.appendChild(top); root.appendChild(sg); root.appendChild(cv); root.appendChild(info); draw();
    },

    forecast: function(root){
      var h = 6;
      var cv = mkCv(640, 210, 'Forecast horizon and confidence fan');
      var info = mkInfo();
      var hist = [102,108,116,112,124,132,129,140,148,144,158,166];
      function draw(){
        var ctx = dprCanvas(cv, 640, 210); if(!ctx) return;
        ctx.fillStyle='#091020'; ctx.fillRect(0,0,640,210);
        var tot = 12 + h;
        function px(i){ return 42 + i/(tot-1)*556; }
        function py(v){ return 188 - (v-90)/145*150; }
        // Fan
        ctx.fillStyle='rgba(255,153,51,.22)'; ctx.beginPath();
        for(var f=0;f<=h;f++){ var yhat=166+f*5.4, wid=f*4.2; var x=px(11+f); if(f===0) ctx.moveTo(x,py(yhat+wid)); else ctx.lineTo(x,py(yhat+wid)); }
        for(var f2=h;f2>=0;f2--){ var yhat2=166+f2*5.4, wid2=f2*4.2; ctx.lineTo(px(11+f2),py(yhat2-wid2)); }
        ctx.closePath(); ctx.fill();
        // History
        ctx.strokeStyle='#67e8f9'; ctx.lineWidth=2.8; ctx.beginPath();
        hist.forEach(function(v,i){ if(i===0) ctx.moveTo(px(i),py(v)); else ctx.lineTo(px(i),py(v)); });
        ctx.stroke();
        // Forecast line
        ctx.strokeStyle='#ffbe55'; ctx.setLineDash([6,4]); ctx.lineWidth=2.6; ctx.beginPath();
        ctx.moveTo(px(11),py(166));
        for(var f3=1;f3<=h;f3++) ctx.lineTo(px(11+f3),py(166+f3*5.4));
        ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='#cbd5e1'; ctx.font='700 12px "DM Mono",monospace';
        ctx.fillText('History (cyan)  →  Forecast +' + h + ' months (gold)  |  95% fan widens ±' + (h*4.2).toFixed(0), 42, 20);
        info.textContent = 'Further horizons compound uncertainty! Always validate ARIMA/SARIMA/Prophet using walk-forward time splits — never random train_test_split!';
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Forecast Horizon', 2, 10, 1, 6, function(v){ return '+'+v+' mo'; }, function(v){ h=v; draw(); }));
      root.appendChild(sg); root.appendChild(cv); root.appendChild(info); draw();
    },

    tfidf: function(root){
      var idx = 0;
      var docs = [
        {name:'Doc 1: Fast delivery', terms:[['the',0.00],['delivery',0.12],['was',0.00],['blazing',0.72],['fast',0.48]]},
        {name:'Doc 2: Late refund', terms:[['the',0.00],['refund',0.68],['delivery',0.12],['delayed',0.74],['days',0.41]]},
        {name:'Doc 3: Fresh mango', terms:[['fresh',0.63],['alphonso',0.89],['mango',0.76],['the',0.00],['best',0.32]]}
      ];
      var out = document.createElement('div'), info = mkInfo();
      function draw(){
        var d = docs[idx];
        out.innerHTML = '<div class="sc-bars">' + d.terms.map(function(t){
          return '<div class="sc-row"><span class="mono" style="width:auto">'+t[0]+'</span><div class="sc-track"><i style="width:'+Math.max(3,t[1]*100).toFixed(0)+'%;background:'+(t[1]>=0.6?'#34d399':t[1]===0?'#64748b':'#38bdf8')+'"></i></div><b class="mono">'+t[1].toFixed(2)+'</b></div>';
        }).join('') + '</div>';
        info.textContent = d.name + ': Common filler words ("the", "was") crush toward 0.00 via IDF, while rare topic keywords ("alphonso", "delayed") light up!';
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(docs.map(function(d){return d.name;}), 0, function(i){ idx=i; draw(); }));
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    mlp: function(root){
      var act = 0;
      var acts = ['ReLU: max(0,z)','Sigmoid: 1/(1+e^-z)','Tanh: [-1,+1]'];
      var cv = mkCv(640, 200, '2D MLP neural network diagram');
      var info = mkInfo();
      function draw(){
        var ctx = dprCanvas(cv, 640, 200); if(!ctx) return;
        ctx.fillStyle='#091020'; ctx.fillRect(0,0,640,200);
        var cols = [[110,[55,100,145]],[320,[40,80,120,160]],[530,[78,122]]];
        // Connections
        for(var l=0;l<2;l++){
          cols[l][1].forEach(function(y1,i){
            cols[l+1][1].forEach(function(y2,j){
              ctx.strokeStyle = (i+j)%2===0 ? 'rgba(56,189,248,.48)' : 'rgba(255,153,51,.36)';
              ctx.lineWidth = 1.4 + ((i+j)%3)*0.6;
              ctx.beginPath(); ctx.moveTo(cols[l][0],y1); ctx.lineTo(cols[l+1][0],y2); ctx.stroke();
            });
          });
        }
        var names=['Input (3)','Hidden (4 · '+acts[act].split(':')[0]+')','Output (2)'];
        cols.forEach(function(col, ci){
          col[1].forEach(function(y){
            ctx.fillStyle = ci===0?'#38bdf8':ci===1?'#a78bfa':'#34d399';
            ctx.beginPath(); ctx.arc(col[0], y, 13, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke();
          });
          ctx.fillStyle='#cbd5e1'; ctx.font='700 11.5px "DM Mono",monospace';
          ctx.fillText(names[ci], col[0]-36, 22);
        });
        info.textContent = act===0 ? 'ReLU kills negative activations cleanly and prevents vanishing gradients — default hidden-layer workhorse!' : (act===1 ? 'Sigmoid squashes into (0,1) — great for binary OUTPUT probabilities, slow inside deep hidden layers.' : 'Tanh centers around 0 in (-1,+1) — useful in RNN/LSTM gates.');
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(acts, 0, function(i){ act=i; draw(); }));
      root.appendChild(top); root.appendChild(cv); root.appendChild(info); draw();
    },

    attn: function(root){
      var words = ['The','flat','near','metro','was','quiet'];
      var W = [
        [0.4,0.4,0.1,0.05,0.03,0.02],
        [0.08,0.3,0.12,0.22,0.06,0.22],
        [0.04,0.25,0.2,0.45,0.02,0.04],
        [0.02,0.28,0.22,0.38,0.03,0.07],
        [0.03,0.36,0.05,0.1,0.16,0.3],
        [0.02,0.46,0.06,0.18,0.12,0.16]
      ];
      var sel = 5, out = document.createElement('div'), info = mkInfo();
      function draw(){
        var row = W[sel];
        out.innerHTML = '<div class="att-row">' + words.map(function(w,i){
          var a = row[i];
          return '<button type="button" class="att-tok'+(i===sel?' sel':'')+'" data-wi="'+i+'" style="background:rgba(56,189,248,'+(0.08+a*0.85).toFixed(2)+')"><b>'+w+'</b><small>'+(a*100).toFixed(0)+'%</small></button>';
        }).join('') + '</div>';
        Array.prototype.forEach.call(out.querySelectorAll('[data-wi]'), function(b){
          b.onclick = function(){ sel=+b.dataset.wi; draw(); if(C.award) C.award('explorer'); };
        });
        var best = 0; row.forEach(function(v,i){ if(i!==sel && v>row[best]) best=i; });
        info.textContent = 'Query "' + words[sel] + '" pays strongest attention to "' + words[best] + '" (' + (row[best]*100).toFixed(0) + '%) — softmax(QKᵀ / √d) lets every token read context directly!';
      }
      root.appendChild(out); root.appendChild(info); draw();
    },

    ragflow: function(root){
      var steps = [
        ['1. Chunk Docs','Split PDFs into 400-token overlapping chunks with page metadata so answers cite exact sources.'],
        ['2. Embed','Convert each chunk into a dense vector (e.g. 768–1536 floats) capturing semantic meaning.'],
        ['3. Vector Search','Embed the user question and fetch top-k closest chunks by cosine similarity in FAISS/Chroma/pgvector.'],
        ['4. Ground Prompt','Inject ONLY retrieved chunks into the prompt with rule: "Answer strictly from context or say I don\'t know."'],
        ['5. Cited Answer','LLM synthesizes a fresh answer citing [Doc p.4] — slashing hallucinations & keeping facts up-to-date!']
      ];
      var s = 0, out = document.createElement('div'), info = mkInfo();
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(steps.map(function(x){return x[0];}), 0, function(i){ s=i; draw(); }));
      function draw(){
        out.innerHTML = '<div class="pipe-strip">' + steps.map(function(x,i){ return '<div class="pipe-node'+(i===s?' on':i<s?' done':'')+'"><b>'+x[0]+'</b></div>'; }).join('') + '</div>';
        info.textContent = steps[s][0] + ' — ' + steps[s][1];
      }
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    agentloop: function(root){
      var steps = [
        ['Thought','User asks: "Compare Q3 revenue vs target." I need live DB numbers before answering.'],
        ['Tool Call','sql_query("SELECT SUM(amount_inr) FROM payments WHERE paid_status=\'Success\'")'],
        ['Observation','Tool returned: ₹48,200 (Target was ₹45,000 → +7.1% beat!).'],
        ['Final Answer','Q3 succeeded revenue hit ₹48,200 — beating the ₹45,000 target by ₹3,200 (+7.1%).']
      ];
      var s = 0, out = document.createElement('div'), info = mkInfo();
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(steps.map(function(x){return x[0];}), 0, function(i){ s=i; draw(); }));
      function draw(){
        out.innerHTML = '<div class="stk-col">' + steps.slice(0, s+1).map(function(x,i){
          return '<div class="stk-frame'+(i===s?' top':'')+'"><span class="stk-tag">'+x[0]+'</span><code style="margin-left:0">'+esc(x[1])+'</code></div>';
        }).join('') + '</div>';
        info.textContent = 'ReAct Pattern: Agents iterate Thought → Action → Observation until confident — always set max_steps & read-only tools!';
      }
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    apiflow: function(root){
      var ok = 0, out = document.createElement('div'), info = mkInfo();
      function draw(){
        var req = ok===0 ? '{"area_sqft": 1150, "bhk": 2, "city": "Pune"}' : '{"area_sqft": -50, "bhk": "two"}';
        var res = ok===0 ? 'HTTP 200 OK\n{"predicted_price_lakh": 74.2, "model_ver": "v3.1"}' : 'HTTP 422 Unprocessable Entity\n{"detail": "area_sqft must be > 0; bhk must be int"}';
        out.innerHTML = '<div class="gb-wrap"><div class="gb-box"><b>POST /predict</b><code>'+esc(req)+'</code></div><div class="gb-arrow">→ Pydantic + joblib →</div><div class="gb-box '+(ok===0?'ok':'')+'"><b>Response</b><code>'+esc(res)+'</code></div></div>';
        info.textContent = ok===0 ? 'Valid payload passes Pydantic schema validation, runs model.predict(), and returns fast JSON (<15 ms)!' : 'FastAPI rejects corrupt inputs at the door with HTTP 422 BEFORE they can crash your model!';
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(['Valid Request (200)','Bad Input (422)'], 0, function(i){ ok=i; draw(); }));
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    docker: function(root){
      var layers = [
        ['1. FROM python:3.12-slim','Base OS + Python (~130 MB) — cached across projects!'],
        ['2. COPY requirements.txt .','Put deps BEFORE app code so code edits keep pip cache!'],
        ['3. RUN pip install -r requirements.txt','Installs FastAPI/scikit-learn once (~200 MB layer).'],
        ['4. COPY app/ ./app','Copies your fast-changing code (rebuilds in <1 second!).'],
        ['5. CMD uvicorn app.main:app --port 8000','Starts reproducible API container identically on laptop & cloud!']
      ];
      var s = 1, out = document.createElement('div'), info = mkInfo();
      function draw(){
        out.innerHTML = '<div class="stk-col">' + layers.slice().reverse().map(function(l,i){
          var orig = layers.length - 1 - i;
          return '<div class="stk-frame'+(orig===s?' top':'')+'"><span class="stk-tag">'+(orig<=2?'CACHED':'LAYER')+'</span><b>'+esc(l[0])+'</b></div>';
        }).join('') + '</div>';
        info.textContent = layers[s][1];
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(['Base','Reqs','Pip','App','CMD'], 1, function(i){ s=i; draw(); }));
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    mlopsdag: function(root){
      var PRESETS = {
        mlops: [['1. Data Check','Validate schema & nulls'],['2. Pipeline Fit','ColumnTransformer + Model'],['3. MLflow Track','Log params, RMSE, artifact'],['4. Registry','Stage → Production gate'],['5. Serve & Watch','Monitor drift & latency']],
        aws: [['1. Amazon S3','Store raw CSV/Parquet & model.tar.gz'],['2. Glue / Athena','SQL prep over data lake'],['3. SageMaker Train','Managed GPU/CPU jobs'],['4. Endpoint','Auto-scaling HTTPS API'],['5. CloudWatch','Latency, 5xx & drift alarms']],
        lakehouse: [['1. Raw Bronze','Ingest raw JSON/CSV streams'],['2. Clean Silver','Deduplicate, validate, join'],['3. Gold Features','Feature tables & ML aggregates'],['4. Vertex / Azure ML','Train & register champion'],['5. Databricks SQL','BI dashboards + governance']]
      };
      var nodes = PRESETS[root.dataset.preset || 'mlops'] || PRESETS.mlops;
      var s = 0, out = document.createElement('div'), info = mkInfo();
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(nodes.map(function(n){return n[0];}), 0, function(i){ s=i; draw(); }));
      function draw(){
        out.innerHTML = '<div class="pipe-strip">' + nodes.map(function(n,i){ return '<div class="pipe-node'+(i===s?' on':i<s?' done':'')+'"><b>'+n[0]+'</b></div>'; }).join('') + '</div>';
        info.textContent = nodes[s][0] + ' — ' + nodes[s][1];
      }
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    drift: function(root){
      var shift = 0.6;
      var cv = mkCv(640, 210, 'Training vs live data drift curves');
      var info = mkInfo();
      function draw(){
        var ctx = dprCanvas(cv, 640, 210); if(!ctx) return;
        ctx.fillStyle='#091020'; ctx.fillRect(0,0,640,210);
        function px(x){ return 42 + (x+3)/9*556; }
        function py(y){ return 178 - y/0.44*140; }
        ctx.strokeStyle='#67e8f9'; ctx.lineWidth=2.6; ctx.beginPath();
        for(var x=-3;x<=6;x+=0.1){ if(x===-3) ctx.moveTo(px(x),py(normPdf(x,0,1))); else ctx.lineTo(px(x),py(normPdf(x,0,1))); }
        ctx.stroke();
        ctx.strokeStyle = shift >= 1.2 ? '#fb7185' : (shift >= 0.5 ? '#ffbe55' : '#34d399');
        ctx.lineWidth=2.6; ctx.beginPath();
        for(var x2=-3;x2<=6;x2+=0.1){ if(x2===-3) ctx.moveTo(px(x2),py(normPdf(x2,shift,1))); else ctx.lineTo(px(x2),py(normPdf(x2,shift,1))); }
        ctx.stroke();
        var psi = (shift * shift) * 0.25;
        var st = psi >= 0.25 ? '🚨 MAJOR DRIFT — RETRAIN!' : (psi >= 0.10 ? '⚠️ MODERATE DRIFT — WATCH' : '✅ STABLE (OK)');
        ctx.fillStyle='#cbd5e1'; ctx.font='700 12px "DM Mono",monospace';
        ctx.fillText('Train (cyan) vs Live (color)  |  PSI ≈ ' + psi.toFixed(2) + '  |  ' + st, 42, 22);
        info.textContent = psi >= 0.25 ? 'PSI ≥ 0.25 means real-world user behavior shifted heavily since training — trigger your automated retraining pipeline!' : (psi >= 0.10 ? 'PSI between 0.10 and 0.25 signals mild covariate drift — inspect top drifted features.' : 'Live distribution closely matches training baseline (PSI < 0.10). Keep serving!');
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow('Live Mean Shift (σ)', 0, 2.2, 0.1, 0.6, function(v){ return '+'+v.toFixed(1)+'σ'; }, function(v){ shift=v; draw(); }));
      root.appendChild(sg); root.appendChild(cv); root.appendChild(info); draw();
    },

    gitgraph: function(root){
      var s = 2;
      var msgs = [
        'Start on clean main branch with baseline model (v1.0).',
        'git checkout -b feat/xgboost — isolate experiments safely off main!',
        'Commit feature engineering & CV results onto feature branch.',
        'Open Pull Request → CI runs pytest + lint + review check!',
        'Merge PR into main & delete branch — clean linear history!'
      ];
      var out = document.createElement('div'), info = mkInfo();
      function draw(){
        var svg = '<svg viewBox="0 0 420 110" class="join-svg" style="max-width:460px;margin:0 auto;display:block">' +
          '<line x1="40" y1="35" x2="'+(s>=4?380:140)+'" y2="35" stroke="#67e8f9" stroke-width="4"/>' +
          (s>=1 ? '<path d="M110,35 C135,35 135,78 160,78 L'+(s>=3?290:230)+',78'+(s>=4?' C320,78 320,35 350,35':'')+'" fill="none" stroke="#ffbe55" stroke-width="3.5"/>' : '') +
          '<circle cx="50" cy="35" r="9" fill="#67e8f9"/><circle cx="110" cy="35" r="9" fill="#67e8f9"/>' +
          (s>=1?'<circle cx="170" cy="78" r="8" fill="#ffbe55"/>':'') +
          (s>=2?'<circle cx="230" cy="78" r="8" fill="#ffbe55"/>':'') +
          (s>=3?'<circle cx="290" cy="78" r="8" fill="#a78bfa"/>':'') +
          (s>=4?'<circle cx="350" cy="35" r="10" fill="#34d399"/>':'') +
          '<text x="34" y="20" fill="#67e8f9" font-size="11" font-weight="800">main</text>' +
          (s>=1?'<text x="150" y="100" fill="#ffbe55" font-size="11" font-weight="800">feat/xgboost</text>':'') + '</svg>';
        out.innerHTML = svg; info.textContent = msgs[s];
      }
      var top = document.createElement('div'); top.className='viz2d-top';
      top.appendChild(btnBar(['1. Main','2. Branch','3. Commit','4. PR Review','5. Merge'], 2, function(i){ s=i; draw(); }));
      root.appendChild(top); root.appendChild(out); root.appendChild(info); draw();
    },

    capstone: function(root){
      var P = {
        churn:{lbl:'Retention Offer Cutoff', min:0.2, max:0.85, val:0.45, k1:'Saved Users', k2:'Offer Cost', desc:'Lower threshold rescues more churners (high Recall), yet sends extra discount coupons to loyal users!'},
        fraud:{lbl:'Block Threshold (p)', min:0.15, max:0.95, val:0.70, k1:'Fraud Caught', k2:'False Blocks', desc:'Strict alerts stop big fraud losses — tune so angry legitimate card declines stay low!'},
        loan:{lbl:'Approval Risk Cutoff', min:0.2, max:0.85, val:0.55, k1:'Safe Loans', k2:'Default Risk', desc:'Tighter cutoffs slash NPAs while trading off approved loan volume — balance expected profit!'},
        sales:{lbl:'Safety Stock Buffer', min:0.1, max:0.9, val:0.50, k1:'In-Stock Rate', k2:'Overstock Cost', desc:'Higher forecast quantiles cut stockouts during Diwali spikes while raising warehouse holding cost.'},
        rec:{lbl:'Catalog Diversity Weight', min:0.0, max:1.0, val:0.35, k1:'Relevance Hit@10', k2:'Novelty', desc:'Pure cosine similarity repeats blockbusters; blending novelty keeps homepages fresh & sticky!'},
        sent:{lbl:'Negative Escalation Cutoff', min:0.2, max:0.9, val:0.50, k1:'Escalations Caught', k2:'Agent Load', desc:'Tune ticket routing so angry reviews reach human support quickly without flooding queues.'},
        attr:{lbl:'HR Check-in Threshold', min:0.2, max:0.85, val:0.45, k1:'Retained Talent', k2:'Stay Interviews', desc:'Focus proactive stay-interviews on highest-risk teams — explain drivers via SHAP!'}
      };
      var cfg = P[root.dataset.preset || 'churn'] || P.churn;
      var th = cfg.val, out = document.createElement('div'), info = mkInfo();
      function draw(){
        var r = Math.min(98, Math.max(12, Math.round((1.05 - th) * 105)));
        var c = Math.min(95, Math.max(8, Math.round((1.0 - th) * 85 + 6)));
        out.innerHTML = '<div class="sc-bars"><div class="sc-row"><span class="mono" style="width:auto">'+cfg.k1+'</span><div class="sc-track"><i style="width:'+r+'%;background:#34d399"></i></div><b class="mono">'+r+'%</b></div>' +
          '<div class="sc-row"><span class="mono" style="width:auto">'+cfg.k2+'</span><div class="sc-track"><i style="width:'+c+'%;background:#fb7185"></i></div><b class="mono">'+c+'%</b></div></div>';
        info.textContent = cfg.desc;
      }
      var sg = document.createElement('div'); sg.className='sliders-grid';
      sg.appendChild(sliderRow(cfg.lbl, cfg.min, cfg.max, 0.05, cfg.val, function(v){ return v.toFixed(2); }, function(v){ th=v; draw(); }));
      root.appendChild(sg); root.appendChild(out); root.appendChild(info); draw();
    },

    checklist: function(root){
      var P = {
        portfolio:['Clean GitHub README with problem, metrics & GIF demo','Pinned 3+ end-to-end repos (not just titanic.ipynb)','Live Streamlit/HF Space deployed URL working','1 technical blog explaining trade-offs clearly','Quantified resume bullets (Action + Metric + Impact)','LinkedIn headline + Featured projects updated'],
        iv1:['Write window fn ranking top-2 per group from memory','Explain WHERE vs HAVING vs GROUP BY execution order','Handle None/duplicates/dict.get cleanly in Python','Compute Mean/Median/IQR & explain skewed salaries','Walk through Bayes Base-Rate Fallacy on a 100-grid','Explain p-value & 95% CI in plain English'],
        case:['Clarify business goal & primary metric FIRST','Estimate baseline + data sources + leakage risks','Start with simple interpretable model before XGB/LLM','Propose offline CV metric + online A/B guardrail','Cover edge cases, cold-start, drift & monitoring','Summarize trade-offs clearly in 60 seconds']
      };
      var items = P[root.dataset.preset || 'portfolio'] || P.portfolio;
      var done = items.map(function(){ return false; });
      var out = document.createElement('div'), info = mkInfo();
      function draw(){
        var n = done.filter(Boolean).length, pct = Math.round(n/items.length*100);
        out.innerHTML = '<div class="prog" style="margin:4px 0 10px"><i style="width:'+pct+'%"></i></div><div class="cl-list">' +
          items.map(function(txt,i){ return '<label class="cl-item'+(done[i]?' on':'')+'"><input type="checkbox" data-ci="'+i+'"'+(done[i]?' checked':'')+'><span>'+esc(txt)+'</span></label>'; }).join('') + '</div>';
        Array.prototype.forEach.call(out.querySelectorAll('[data-ci]'), function(cb){
          cb.onchange = function(){ done[+cb.dataset.ci] = cb.checked; draw(); if(C.award) C.award('explorer'); };
        });
        info.textContent = n + '/' + items.length + ' ready (' + pct + '%).' + (pct===100 ? ' 🎉 Ready to shine in applications & interviews!' : ' Tap each item honestly to track your readiness!');
      }
      root.appendChild(out); root.appendChild(info); draw();
    }
  };

  $$('[data-viz2d]').forEach(function(el){
    var fn = VIZ[el.dataset.viz2d];
    if(fn) fn(el);
  });

  /* 6. Standalone 🆘 How/Why/Where toggle buttons (for full playgrounds) + outside-click / Escape close */
  $$('[data-sos-toggle]').forEach(function(btn){
    var tid = btn.getAttribute('aria-controls');
    var panel = tid ? document.getElementById(tid) : null;
    if(!panel) return;
    btn.onclick = function(){
      var open = panel.hidden;
      panel.hidden = !open;
      btn.classList.toggle('on', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if(open && C.award) C.award('explorer');
    };
  });

  function closeAllSos(exceptTarget){
    $$('.try-it').forEach(function(box){
      var panel = box.querySelector('.try-sos');
      var btn = box.querySelector('[data-try-sos]');
      if(!panel || !btn || panel.hidden) return;
      if(exceptTarget && (panel.contains(exceptTarget) || btn.contains(exceptTarget))) return;
      panel.hidden = true;
      btn.classList.remove('on');
      btn.setAttribute('aria-expanded', 'false');
    });
    $$('[data-sos-toggle]').forEach(function(btn){
      var tid = btn.getAttribute('aria-controls');
      var panel = tid ? document.getElementById(tid) : null;
      if(!panel || panel.hidden) return;
      if(exceptTarget && (panel.contains(exceptTarget) || btn.contains(exceptTarget))) return;
      panel.hidden = true;
      btn.classList.remove('on');
      btn.setAttribute('aria-expanded', 'false');
    });
  }
  document.addEventListener('click', function(e){
    closeAllSos(e.target);
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape') closeAllSos(null);
  });
})();
