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
    if(!ed || !out || !runBtn) return;
    var starter = ed.value;
    if(C.tabKey) C.tabKey(ed);
    if(rstBtn) rstBtn.onclick = function(){
      ed.value = starter;
      out.className = 'try-out';
      out.textContent = 'Reset to starter snippet. Click ▶ Run to execute!';
    };
    if(hintBtn && hintEl) hintBtn.onclick = function(){ hintEl.hidden = !hintEl.hidden; };
    runBtn.onclick = function(){
      if(!window.SERVE_PY){
        out.className = 'try-out err';
        out.textContent = 'Python runtime unavailable offline.';
        return;
      }
      var mode = box.dataset.tryMode || 'python';
      var preludeKey = box.dataset.prelude || '';
      var prelude = (window.SERVE_PRELUDES && preludeKey) ? (window.SERVE_PRELUDES[preludeKey] || '') : '';
      var code = ed.value;
      if(mode === 'sql'){
        code = 'import json\n__q__ = ' + JSON.stringify(code) + '\n__cur__ = __con__.execute(__q__)\n__rows__ = __cur__.fetchall()\nif __cur__.description:\n    print(" | ".join(d[0] for d in __cur__.description))\n    for r in __rows__[:15]: print(" | ".join(str(x) for x in r))\nelse:\n    print("OK —", __cur__.rowcount, "row(s) affected")';
      }
      runBtn.disabled = true;
      out.className = 'try-out';
      out.textContent = 'Running in browser… (first run warms up Python once)';
      window.SERVE_PY.run(code, '', { prelude: prelude }).then(function(res){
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
})();
