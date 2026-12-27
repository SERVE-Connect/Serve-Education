/* Shared Pyodide v0.26.4 Web Worker runner (supports pure Python + optional numpy/pandas/sqlite3) */
window.SERVE_PY = (function(){
  'use strict';
  var PYO_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  function workerMain(){
    var py = null;
    self.onmessage = function(e){
      var d = e.data;
      if(d.type === 'init'){
        try { importScripts(d.url + 'pyodide.js'); } catch(err){
          self.postMessage({ type: 'initerror', message: String(err) }); return;
        }
        loadPyodide({ indexURL: d.url }).then(function(p){
          py = p; self.postMessage({ type: 'ready' });
        }).catch(function(err){
          self.postMessage({ type: 'initerror', message: String(err) });
        });
        return;
      }
      if(d.type === 'run'){
        var out = [];
        py.setStdout({ batched: function(s){ out.push(s); } });
        py.setStderr({ batched: function(s){ out.push(s); } });
        var res = { id: d.id, type: 'result', out: '', error: null, tests: null, testError: null };
        var go = function(){
          var ns = py.globals.get('dict')();
          try {
            if(d.prelude) py.runPython(d.prelude, { globals: ns });
            py.runPython(d.code, { globals: ns });
          } catch(err){
            res.error = String(err.message || err);
          }
          res.out = out.join('\n');
          if(!res.error && d.tests){
            try {
              ns.set('__out__', res.out);
              var t = py.runPython(d.tests, { globals: ns });
              res.tests = t && t.toJs ? t.toJs() : t;
              if(t && t.destroy) t.destroy();
            } catch(err){
              res.testError = String(err.message || err);
            }
          }
          try { ns.destroy(); } catch(e2){}
          self.postMessage(res);
        };
        if(d.packages && d.packages.length){
          py.loadPackage(d.packages).then(go).catch(function(err){
            res.error = 'Package load error: ' + String(err.message || err);
            self.postMessage(res);
          });
        } else {
          go();
        }
      }
    };
  }
  var PY = { worker: null, ready: null, id: 0, pending: {} };
  function rejectAllPending(msg){
    Object.keys(PY.pending).forEach(function(k){
      var item = PY.pending[k];
      delete PY.pending[k];
      if(item){ clearTimeout(item.t); item.res({ error: msg }); }
    });
  }
  function ensureReady(){
    if(PY.ready) return PY.ready;
    PY.ready = new Promise(function(res, rej){
      var to = setTimeout(function(){ rej(new Error('Loading took too long')); }, 60000);
      try {
        var blob = new Blob(['(' + workerMain.toString() + ')()'], { type: 'text/javascript' });
        PY.worker = new Worker(URL.createObjectURL(blob));
        PY.worker.onmessage = function(e){
          if(e.data.type === 'ready'){ clearTimeout(to); res(); return; }
          if(e.data.type === 'initerror'){ clearTimeout(to); rej(new Error(e.data.message)); return; }
          var p = PY.pending[e.data.id];
          if(p){ delete PY.pending[e.data.id]; clearTimeout(p.t); p.res(e.data); }
        };
        PY.worker.onerror = function(){ clearTimeout(to); rejectAllPending('Worker crashed — retrying on next run.'); rej(new Error('worker failed')); };
        PY.worker.postMessage({ type: 'init', url: PYO_URL });
      } catch(err){ clearTimeout(to); rej(err); }
    });
    PY.ready.catch(function(){
      PY.ready = null;
      if(PY.worker){ PY.worker.terminate(); PY.worker = null; }
    });
    return PY.ready;
  }
  function run(code, tests, opts){
    opts = opts || {};
    var timeoutMs = (opts.packages && opts.packages.length) ? 25000 : 8000;
    return ensureReady().then(function(){
      return new Promise(function(res){
        var id = ++PY.id;
        var t = setTimeout(function(){
          if(!PY.pending[id]) return;
          delete PY.pending[id];
          rejectAllPending('Timed out — check for infinite loops.');
          if(PY.worker){ PY.worker.terminate(); PY.worker = null; }
          PY.ready = null;
          res({ timeout: true });
        }, timeoutMs);
        PY.pending[id] = { res: res, t: t };
        PY.worker.postMessage({
          type: 'run', id: id, code: code, tests: tests || '',
          prelude: opts.prelude || '', packages: opts.packages || []
        });
      });
    });
  }
  function friendlyErr(msg){
    var lines = String(msg).trim().split('\n');
    var last = lines[lines.length - 1];
    var m = String(msg).match(/File "<exec>", line (\d+)/g);
    var ln = m ? m[m.length - 1].match(/line (\d+)/)[1] : null;
    return last + (ln ? '  (near line ' + ln + ')' : '');
  }
  function tipForError(e){
    var m = String(e), n;
    if(/IndentationError: expected an indented block/.test(m)) return 'After a line ending with a colon (:), indent the next line by 4 spaces.';
    if(/IndentationError/.test(m)) return 'Keep lines inside the same block aligned with 4 spaces per level.';
    if(/SyntaxError/.test(m)) return 'Look near the line shown for a missing colon (:), unclosed bracket, or stray quote.';
    if((n = m.match(/NameError: name '([^']+)' is not defined/))) return 'Python does not know "' + n[1] + '" yet. Check spelling, capitalization, and line order.';
    if(/ZeroDivisionError/.test(m)) return 'Something divided by zero. Guard against empty lists or zero denominators.';
    if(/TypeError/.test(m)) return 'Types did not match (e.g., text + number) or a function received the wrong number of arguments.';
    if(/(IndexError|KeyError)/.test(m)) return 'You accessed a list index or dictionary key that does not exist.';
    if(/OperationalError/.test(m)) return 'SQL syntax or column/table name error — check the schema table above.';
    return 'Read the last line of the error message: it names the exact issue.';
  }
  function tipForTests(t){
    var s = t.map(function(x){ return x[0]; }).join(' ');
    if(/you got None/.test(s)) return 'Your function returned None. Make sure it uses return <value> instead of only print().';
    if(/you printed 0/.test(s)) return 'Nothing was printed. Use print(...) so your answer appears in the output.';
    return 'Compare your result with the expected value on each failed line, or unlock a hint above.';
  }
  return { run: run, friendlyErr: friendlyErr, tipForError: tipForError, tipForTests: tipForTests };
})();
