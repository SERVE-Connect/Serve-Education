/* Reusable paginated/filterable Python & SQLite Drill Bank Engine */
(function(){
  'use strict';
  var banks = window.SERVE_BANKS || {};
  var bankIds = Object.keys(banks);
  if(!bankIds.length) return;

  function esc(s){ return window.SERVE_CORE ? window.SERVE_CORE.esc(s) : String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function lsGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function lsSet(k,v){ try { localStorage.setItem(k,v); } catch(e){} }

  function renderTableHtml(rows, cols){
    if(!rows || !rows.length) return '<p class="note">(0 rows returned)</p>';
    var th = cols.map(function(c){ return '<th>'+esc(c)+'</th>'; }).join('');
    var tb = rows.slice(0, 40).map(function(r){ return '<tr>'+r.map(function(v){ return '<td>'+esc(v===null?'NULL':v)+'</td>'; }).join('')+'</tr>'; }).join('');
    return '<div class="tw"><table><thead><tr>'+th+'</tr></thead><tbody>'+tb+'</tbody></table></div>' +
      (rows.length > 40 ? '<p class="note">Showing first 40 of '+rows.length+' rows.</p>' : '');
  }

  /* Optional standalone SQL runner widget support */
  window.SERVE_SQL = {
    run: function(preludeName, sqlText){
      var pre = (window.SERVE_PRELUDES && window.SERVE_PRELUDES[preludeName]) || '';
      var code = "import json, time\nt0=time.time()\n__cur__ = __con__.execute(" + JSON.stringify(sqlText) + ")\n__cols__ = [d[0] for d in (__cur__.description or [])]\n__rows__ = [list(r) for r in __cur__.fetchall()]\nprint(json.dumps({'cols':__cols__,'rows':__rows__,'ms':round((time.time()-t0)*1000,1)}))\n";
      return window.SERVE_PY.run(code, '', { prelude: pre }).then(function(r){
        if(r.timeout) return { error: 'Query timed out.' };
        if(r.error) return { error: window.SERVE_PY.friendlyErr(r.error) };
        try {
          var parsed = JSON.parse(r.out.trim().split('\n').pop());
          parsed.html = renderTableHtml(parsed.rows, parsed.cols);
          return parsed;
        } catch(e){
          return { raw: r.out, html: '<pre class="out">'+esc(r.out)+'</pre>' };
        }
      });
    },
    renderTableHtml: renderTableHtml
  };

  bankIds.forEach(function(bankId){
    var cfg = banks[bankId];
    var host = document.getElementById(cfg.mountId || ('bank-' + bankId));
    if(!host) return;
    var items = cfg.items || [];
    var storeKey = window.SERVE_CORE ? window.SERVE_CORE.K('bank_' + bankId) : ('serve_bank_' + bankId);
    var solved = {};
    try { solved = JSON.parse(lsGet(storeKey) || '{}') || {}; } catch(e){}

    var state = { diff:'All', topic:'All', status:'All', q:'', page:1, pageSize:8, openId:null };
    var topics = ['All'];
    items.forEach(function(it){ if(it.topic && topics.indexOf(it.topic) < 0) topics.push(it.topic); });

    function getFiltered(){
      var q = state.q.trim().toLowerCase();
      return items.filter(function(it){
        if(state.diff !== 'All' && it.diff !== state.diff) return false;
        if(state.topic !== 'All' && it.topic !== state.topic) return false;
        if(state.status === 'Solved' && !solved[it.id]) return false;
        if(state.status === 'Unsolved' && solved[it.id]) return false;
        if(q && (it.title + ' ' + it.prompt + ' ' + it.topic + ' ' + it.id).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
    }

    function render(){
      var solvedCount = items.filter(function(it){ return solved[it.id]; }).length;
      var filtered = getFiltered();
      var totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
      if(state.page > totalPages) state.page = totalPages;
      var start = (state.page - 1) * state.pageSize;
      var slice = filtered.slice(start, start + state.pageSize);
      var pct = items.length ? Math.round(solvedCount / items.length * 100) : 0;

      var topicOpts = topics.map(function(t){ return '<option value="'+esc(t)+'"'+(state.topic===t?' selected':'')+'>'+esc(t==='All'?'All Topics':t)+'</option>'; }).join('');
      var html = '<div class="bank-wrap">' +
        '<div class="bank-head">' +
          '<div><b>' + esc(cfg.title || 'Practice Drill Bank') + '</b><div class="note">' + solvedCount + ' / ' + items.length + ' solved (' + pct + '%) · ' + filtered.length + ' matching</div></div>' +
          '<div class="prog" style="flex:1;max-width:260px;min-width:140px"><i style="width:'+pct+'%"></i></div>' +
        '</div>' +
        '<div class="bank-filters">' +
          '<input type="search" class="bank-search" placeholder="Search questions…" value="'+esc(state.q)+'" aria-label="Search drill questions">' +
          '<select class="bank-diff" aria-label="Filter by difficulty">' + ['All','Easy','Medium','Hard'].map(function(d){ return '<option value="'+d+'"'+(state.diff===d?' selected':'')+'>'+(d==='All'?'All Levels':d)+'</option>'; }).join('') + '</select>' +
          '<select class="bank-topic" aria-label="Filter by topic">' + topicOpts + '</select>' +
          '<select class="bank-status" aria-label="Filter by status">' + ['All','Unsolved','Solved'].map(function(s){ return '<option value="'+s+'"'+(state.status===s?' selected':'')+'>'+s+'</option>'; }).join('') + '</select>' +
        '</div>' +
        '<div class="bank-list">';

      if(!slice.length){
        html += '<div class="note" style="padding:14px;text-align:center">No questions match those filters.</div>';
      } else {
        slice.forEach(function(it){
          var isDone = !!solved[it.id];
          var isOpen = state.openId === it.id;
          html += '<div class="bank-item'+(isDone?' done':'')+'" data-bid="'+esc(it.id)+'">' +
            '<button type="button" class="bank-row" data-toggle="'+esc(it.id)+'">' +
              '<span class="bank-id">'+(isDone?'✅ ':'○ ')+esc(it.id)+'</span>' +
              '<span class="bank-title">'+esc(it.title)+'</span>' +
              '<span class="bank-badge d-'+esc(it.diff.toLowerCase())+'">'+esc(it.diff)+'</span>' +
              '<span class="bank-tag">'+esc(it.topic)+'</span>' +
            '</button>';
          if(isOpen){
            html += '<div class="bank-body">' +
              '<p>'+it.prompt+'</p>' +
              '<textarea class="editor sm bank-ed" spellcheck="false" aria-label="'+esc(it.title)+'">'+esc(it.starter || '')+'</textarea>' +
              '<div class="row">' +
                '<button type="button" class="btn small bank-run">▶ '+(cfg.mode==='sql'?'Run & Grade SQL':'Run & Grade Python')+'</button>' +
                '<button type="button" class="btn light small bank-hint">Hint</button>' +
                '<button type="button" class="btn light small bank-sol">Show Solution</button>' +
              '</div>' +
              '<div class="bank-hint-box" hidden></div>' +
              '<div class="bank-res" aria-live="polite"></div>' +
            '</div>';
          }
          html += '</div>';
        });
      }
      html += '</div>' +
        '<div class="bank-pager">' +
          '<button type="button" class="btn light small bank-prev"'+(state.page<=1?' disabled':'')+'>← Prev</button>' +
          '<span class="note">Page '+state.page+' of '+totalPages+'</span>' +
          '<button type="button" class="btn light small bank-next"'+(state.page>=totalPages?' disabled':'')+'>Next →</button>' +
        '</div>' +
      '</div>';

      host.innerHTML = html;

      var sInput = host.querySelector('.bank-search');
      if(sInput) sInput.oninput = function(){ state.q = this.value; state.page = 1; render(); host.querySelector('.bank-search').focus(); };
      host.querySelector('.bank-diff').onchange = function(){ state.diff = this.value; state.page = 1; render(); };
      host.querySelector('.bank-topic').onchange = function(){ state.topic = this.value; state.page = 1; render(); };
      host.querySelector('.bank-status').onchange = function(){ state.status = this.value; state.page = 1; render(); };
      host.querySelector('.bank-prev').onclick = function(){ if(state.page>1){ state.page--; render(); } };
      host.querySelector('.bank-next').onclick = function(){ if(state.page<totalPages){ state.page++; render(); } };

      Array.prototype.slice.call(host.querySelectorAll('.bank-row')).forEach(function(btn){
        btn.onclick = function(){ state.openId = state.openId === btn.dataset.toggle ? null : btn.dataset.toggle; render(); };
      });

      if(state.openId){
        var activeItem = items.filter(function(x){ return x.id === state.openId; })[0];
        var box = host.querySelector('.bank-item[data-bid="'+state.openId+'"]');
        if(activeItem && box){
          var ta = box.querySelector('.bank-ed');
          if(window.SERVE_CORE && ta) window.SERVE_CORE.tabKey(ta);
          var hintBox = box.querySelector('.bank-hint-box');
          var resBox = box.querySelector('.bank-res');
          box.querySelector('.bank-hint').onclick = function(){
            hintBox.hidden = false;
            hintBox.innerHTML = '<div class="hint"><b>Hint:</b> '+esc(activeItem.hint || 'Break the problem into small steps and test your output.')+'</div>';
          };
          box.querySelector('.bank-sol').onclick = function(){
            hintBox.hidden = false;
            hintBox.innerHTML = '<div class="hint"><b>Reference Solution:</b><pre class="code" style="margin:6px 0 0"><code>'+esc(activeItem.solution || '')+'</code></pre></div>';
          };
          box.querySelector('.bank-run').onclick = function(){
            var runBtn = this; runBtn.disabled = true;
            resBox.innerHTML = '<p class="note">Grading in browser engine…</p>';
            var pre = (window.SERVE_PRELUDES && cfg.prelude) ? (window.SERVE_PRELUDES[cfg.prelude] || '') : '';
            var userCode = ta.value;
            var runPromise;
            if(cfg.mode === 'sql'){
              var pyWrap = "import json\n__user_sql__ = " + JSON.stringify(userCode) + "\n__sol_sql__ = " + JSON.stringify(activeItem.solution) + "\n" +
                "__u_cur__ = __con__.execute(__user_sql__)\n__u_cols__ = [d[0] for d in (__u_cur__.description or [])]\n__u_rows__ = [list(r) for r in __u_cur__.fetchall()]\n" +
                "__s_cur__ = __con__.execute(__sol_sql__)\n__s_rows__ = [list(r) for r in __s_cur__.fetchall()]\n" +
                "__ordered__ = " + (activeItem.ordered ? "True" : "False") + "\n" +
                "def __norm__(rows):\n  return [[round(v,4) if isinstance(v,float) else v for v in r] for r in rows]\n" +
                "__un__, __sn__ = __norm__(__u_rows__), __norm__(__s_rows__)\n" +
                "__ok__ = (__un__ == __sn__) if __ordered__ else (sorted(map(str,__un__)) == sorted(map(str,__sn__)))\n" +
                "print(json.dumps({'ok':__ok__,'cols':__u_cols__,'rows':__u_rows__,'expected_n':len(__sn__)}))\n";
              runPromise = window.SERVE_PY.run(pyWrap, '', { prelude: pre });
            } else {
              runPromise = window.SERVE_PY.run(userCode, activeItem.tests || '', { prelude: pre });
            }
            runPromise.then(function(r){
              if(r.timeout){ resBox.innerHTML = '<p class="msg bad">Timed out — check for an infinite loop.</p>'; return; }
              if(r.error){ resBox.innerHTML = '<p class="msg bad">⚠ '+esc(window.SERVE_PY.friendlyErr(r.error))+'</p>'; return; }
              if(cfg.mode === 'sql'){
                var parsed = JSON.parse(r.out.trim().split('\n').pop());
                var tbl = renderTableHtml(parsed.rows, parsed.cols);
                if(parsed.ok){
                  solved[activeItem.id] = 1; lsSet(storeKey, JSON.stringify(solved));
                  resBox.innerHTML = '<p class="msg ok">✅ Exact match! ('+parsed.rows.length+' row(s))</p>'+tbl;
                  if(window.SERVE_CORE) window.SERVE_CORE.award('explorer');
                  setTimeout(render, 600);
                } else {
                  resBox.innerHTML = '<p class="msg bad">❌ Output did not match expected result (your rows: '+parsed.rows.length+', expected: '+parsed.expected_n+').</p>'+tbl;
                }
              } else {
                var pass = 0, html = '<ul class="tr">';
                (r.tests || []).forEach(function(t){ var ok=!!t[1]; if(ok) pass++; html += '<li class="'+(ok?'p':'f')+'">'+(ok?'✅ ':'❌ ')+esc(t[0])+'</li>'; });
                html += '</ul>';
                if(r.tests && pass === r.tests.length){
                  solved[activeItem.id] = 1; lsSet(storeKey, JSON.stringify(solved));
                  resBox.innerHTML = html + '<p class="msg ok">🎉 Passed all checks! Drill marked solved.</p>';
                  if(window.SERVE_CORE) window.SERVE_CORE.award('explorer');
                  setTimeout(render, 600);
                } else {
                  resBox.innerHTML = html + '<p class="msg bad">Some checks failed — adjust and retry.</p>';
                }
              }
            }).catch(function(){
              resBox.innerHTML = '<p class="msg bad">Needs internet to load Python/SQLite engine.</p>';
            }).then(function(){ runBtn.disabled = false; });
          };
        }
      }
    }
    render();
  });
})();
