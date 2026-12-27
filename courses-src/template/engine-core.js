/* Shared Margdarshak v3 Interactive Course Engine (namespaced by TUT_ID) */
(function(){
  'use strict';
  var CFG = window.SERVE_CFG || {};
  var TUT_ID = CFG.id || 'serve-course';
  var TUT_TITLE = CFG.title || 'Margdarshak Interactive Lab';
  var CONCEPTS = CFG.concepts || {};
  var GLOS = CFG.glossary || [];
  var BANK = CFG.recallBank || [];
  var FLOW = CFG.flow || [];
  var SECS = CFG.sections || ['goal','practice','score'];
  var NEED = { exp: (CFG.inviteNeed && CFG.inviteNeed.exp) || 2 };

  function $(s,r){ return (r||document).querySelector(s); }
  function $$(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
  function lsGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function lsSet(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
  function K(suffix){ return 'serve_' + TUT_ID + '_' + suffix; }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function fmt(n,d){ return Number(n).toFixed(d); }
  function copyText(t){
    if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).catch(function(){ return legacyCopy(t); });
    return legacyCopy(t);
  }
  function legacyCopy(t){
    return new Promise(function(res){
      var ta=document.createElement('textarea'); ta.value=t; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch(e){} document.body.removeChild(ta); res();
    });
  }
  function toast(t){
    var el=$('#toast'); if(!el) return;
    el.textContent=t; el.hidden=false; clearTimeout(toast.t);
    toast.t=setTimeout(function(){ el.hidden=true; }, 2800);
  }
  function tabKey(ta){
    var escPressed=false;
    ta.addEventListener('keydown', function(e){
      if(e.key==='Escape'){ escPressed=true; return; }
      if(e.key==='Tab' && !e.shiftKey && !escPressed){
        e.preventDefault();
        var s=ta.selectionStart, en=ta.selectionEnd;
        ta.value=ta.value.slice(0,s)+'    '+ta.value.slice(en);
        ta.selectionStart=ta.selectionEnd=s+4;
      }
    });
    ta.addEventListener('blur', function(){ escPressed=false; });
  }

  /* Theme & Motion */
  var root = document.documentElement;
  var savedTheme = lsGet('serve_theme');
  root.setAttribute('data-theme', savedTheme || 'dark');
  var thBtn = $('#theme');
  if(thBtn){
    thBtn.onclick = function(){
      var cur = root.getAttribute('data-theme') || 'dark';
      var nx = cur === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', nx); lsSet('serve_theme', nx);
      thBtn.textContent = nx === 'dark' ? '☀️' : '🌙';
    };
    thBtn.textContent = (savedTheme || 'dark') === 'dark' ? '☀️' : '🌙';
  }
  var mBtn = $('#v3MotionBtn'), mLbl = $('#v3MotionLbl');
  function syncMotionLbl(){ if(mLbl && window.SERVE3D) mLbl.textContent = window.SERVE3D.isPaused() ? 'Play' : 'Pause'; }
  if(mBtn && window.SERVE3D){
    mBtn.onclick = function(){ window.SERVE3D.setPaused(!window.SERVE3D.isPaused()); syncMotionLbl(); };
    syncMotionLbl();
  }

  /* Scroll progress, section reveal, nav spy */
  addEventListener('scroll', function(){
    var h = document.documentElement, bar = $('#bar');
    if(bar) bar.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + '%';
  }, { passive: true });
  if(window.SERVE3D && !window.SERVE3D.prefersReduced && 'IntersectionObserver' in window){
    document.body.classList.add('v3-reveal');
    var secObs = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('is-in'); secObs.unobserve(en.target); } });
    }, { threshold: 0.04, rootMargin: '0px 0px -20px 0px' });
    $$('section').forEach(function(s){ secObs.observe(s); });
  }
  var navAs = $$('.v3-nav-links a');
  if('IntersectionObserver' in window && navAs.length){
    var nObs = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          var id = '#' + en.target.id;
          navAs.forEach(function(a){ a.classList.toggle('on', a.getAttribute('href') === id); });
        }
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });
    $$('section[id]').forEach(function(s){ nObs.observe(s); });
  }

  /* Reader font size (sm / md / lg) */
  var FS_LIST = ['sm', 'md', 'lg'];
  var curFs = lsGet('serve_fs') || 'md';
  function applyFs(fs, save){
    if(FS_LIST.indexOf(fs) < 0) fs = 'md';
    curFs = fs;
    if(fs === 'md') root.removeAttribute('data-fs'); else root.setAttribute('data-fs', fs);
    if(save) lsSet('serve_fs', fs);
  }
  applyFs(curFs, false);
  var fsDec = $('#fsDec'), fsInc = $('#fsInc');
  if(fsDec) fsDec.onclick = function(){ var i = FS_LIST.indexOf(curFs); applyFs(FS_LIST[Math.max(0, i-1)], true); };
  if(fsInc) fsInc.onclick = function(){ var i = FS_LIST.indexOf(curFs); applyFs(FS_LIST[Math.min(FS_LIST.length-1, i+1)], true); };

  /* Copy buttons on pre.code — pinned in non-scrolling .code-wrap header! */
  function detectCodeLang(txt){
    if(/^\s*(SELECT|WITH|CREATE TABLE|INSERT|ALTER)\b/im.test(txt)) return 'SQL';
    if(/^\s*(FROM\s+\S+|WORKDIR|COPY\s+|EXPOSE|CMD\s+\[)/m.test(txt)) return 'DOCKERFILE';
    if(/^\s*(name:|on:|jobs:|steps:|uses:)/m.test(txt)) return 'YAML';
    if(/^\s*(git\s+|pip\s+|docker\s+|uvicorn\s+)/m.test(txt)) return 'SHELL';
    return 'PYTHON';
  }
  $$('pre.code').forEach(function(pre){
    var txtForLang = pre.querySelector('code') ? pre.querySelector('code').textContent : pre.textContent;
    var wrap = document.createElement('div'); wrap.className = 'code-wrap';
    var bar = document.createElement('div'); bar.className = 'code-bar';
    var lg = document.createElement('span'); lg.className = 'code-lang'; lg.textContent = detectCodeLang(txtForLang);
    var b = document.createElement('button'); b.className='copy'; b.type='button'; b.textContent='Copy';
    b.setAttribute('aria-label','Copy code');
    b.onclick = function(){
      var txt = pre.querySelector('code') ? pre.querySelector('code').innerText : pre.innerText;
      copyText(txt).then(function(){ b.textContent='Copied ✓'; setTimeout(function(){ b.textContent='Copy'; }, 1500); });
    };
    bar.appendChild(lg); bar.appendChild(b);
    if(pre.parentNode){ pre.parentNode.insertBefore(wrap, pre); wrap.appendChild(bar); wrap.appendChild(pre); }
  });

  /* Language switcher (en, hi, mr, ur RTL) */
  function setLang(l, save){
    if(!/^(en|hi|mr|ur)$/.test(l)) l = 'en';
    root.setAttribute('data-lang', l);
    $$('.lang button').forEach(function(b){ b.classList.toggle('on', b.dataset.l === l); });
    if(save) lsSet('serve_lang', l);
  }
  $$('.lang button').forEach(function(b){ b.onclick = function(){ setLang(b.dataset.l, true); }; });
  setLang(lsGet('serve_lang') || 'en', false);

  /* Flow diagram */
  var fl = $('#flow');
  if(fl && FLOW.length){
    FLOW.forEach(function(f, k){
      if(k) fl.insertAdjacentHTML('beforeend', '<span class="arr" aria-hidden="true">→</span>');
      var b = document.createElement('button'); b.type='button'; b.className='stn';
      b.innerHTML = '<b>' + (k+1) + '. ' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span>';
      b.onclick = function(){
        $$('.stn').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on');
        var fn = $('#flowNote');
        if(fn) fn.innerHTML = '<b>' + esc(f[0]) + ':</b> ' + esc(f[2]) + (f[3] ? ' <a href="' + esc(f[3]) + '">Jump there →</a>' : '');
      };
      fl.appendChild(b);
    });
  }

  /* Badges & Streak */
  var BADGES = [
    ['spark','⚡','First spark','Tried the warm-up'],
    ['first','🎯','First try','Completed a practice item'],
    ['clean','✨','Clean run','Passed a code lab first try, no hints'],
    ['fixer','🔧','Bug fixer','Debugged a failing lab and passed'],
    ['explorer','🧪','Explorer','Experimented with a 3D lab or simulator'],
    ['master','🧠','Idea master','Scored 90%+ on a concept'],
    ['streak2','🔥','2-day streak','Returned on a second day'],
    ['finisher','🏁','Finisher','Finished every core item'],
    ['connector','🤝','Connector','A friend joined via your link']
  ];
  var badgeSet = {}; try { badgeSet = JSON.parse(lsGet(K('badges')) || '{}') || {}; } catch(e){}
  function renderBadges(){
    var el = $('#badges'); if(!el) return;
    el.innerHTML = BADGES.map(function(b){
      var on = badgeSet[b[0]];
      return '<span class="' + (on ? '' : 'off') + '" title="' + esc(b[3]) + '">' + b[1] + ' ' + esc(b[2]) + (on ? '' : ' 🔒') + '</span>';
    }).join('');
  }
  function award(id){
    if(badgeSet[id]) return;
    badgeSet[id] = 1; lsSet(K('badges'), JSON.stringify(badgeSet));
    var b = BADGES.filter(function(x){ return x[0] === id; })[0];
    if(b) toast(b[1] + ' Badge earned: ' + b[2]);
    renderBadges();
  }
  function dayKey(d){ return d.getFullYear() + '-' + ('0'+(d.getMonth()+1)).slice(-2) + '-' + ('0'+d.getDate()).slice(-2); }
  (function(){
    var st = { last:'', n:0 };
    try { st = JSON.parse(lsGet(K('streak')) || 'null') || st; } catch(e){}
    var now = new Date(), t = dayKey(now), y = dayKey(new Date(now.getTime() - 864e5));
    if(st.last !== t){ st.n = (st.last === y ? (st.n || 0) + 1 : 1); st.last = t; lsSet(K('streak'), JSON.stringify(st)); }
    var c = $('#streakChip');
    if(c){ c.textContent = '🔥 ' + st.n + '-day streak'; c.hidden = false; }
    if(st.n >= 2) setTimeout(function(){ award('streak2'); }, 0);
  })();

  /* Exercises state */
  var EX = [], byId = {}, startedAt = null, attempt = 0, lastAt = null, doneBadge = false;
  function touch(){
    if(startedAt) return;
    startedAt = Date.now();
    attempt = (parseInt(lsGet(K('attempts')) || '0', 10) || 0) + 1;
    lsSet(K('attempts'), String(attempt)); renderMeta();
  }
  function dur(s){ var m = Math.floor(s/60); return m + 'm ' + ('0'+(s%60)).slice(-2) + 's'; }
  function renderMeta(){
    var el = $('#meta'); if(!el) return;
    var a = attempt || ((parseInt(lsGet(K('attempts')) || '0', 10) || 0) + 1);
    var t = startedAt ? 'started ' + new Date(startedAt).toLocaleTimeString([], { hour:'numeric', minute:'2-digit' }) + (lastAt ? ' · time taken ' + dur(Math.round((lastAt - startedAt)/1000)) : '') : 'not started';
    el.textContent = 'Attempt #' + a + ' · ' + t;
  }
  $$('.ex,.todo').forEach(function(el){
    if(!el.dataset.id) return;
    var o = {
      id: el.dataset.id, el: el, bonus: !!el.dataset.bonus, label: el.dataset.label || el.dataset.id,
      max: +el.dataset.pts || 0, concept: el.dataset.concept || '', type: el.dataset.type || 'mcq',
      status: 'new', got: 0, detail: '', hints: 0, checks: 0
    };
    EX.push(o); byId[o.id] = o; el.id = 'ex-' + o.id;
  });
  function setRes(id, got, status, detail){
    var o = byId[id]; if(!o) return;
    o.got = Math.round(got * 10) / 10; o.status = status; o.detail = detail || '';
    touch(); lastAt = Date.now(); refresh();
  }

  /* Shuffle helper (Fisher-Yates) so MCQ answers are never stuck in a predictable slot */
  function shuffleArr(arr){
    for(var i = arr.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  function shuffleOptsDom(container){
    if(!container) return;
    var btns = $$('.opt', container);
    if(btns.length < 2) return;
    shuffleArr(btns).forEach(function(b){ container.appendChild(b); });
  }

  /* Warm-up */
  shuffleOptsDom($('#wm'));
  $$('#wm .opt').forEach(function(b){
    b.addEventListener('click', function(){
      $$('#wm .opt').forEach(function(x){ x.classList.remove('ok'); });
      b.classList.add('ok');
      var out = $('#wmOut');
      if(out && b.dataset.reply) out.textContent = b.dataset.reply;
      award('spark');
    });
  });

  /* MCQ, Fill, Todo, Code Tasks */
  $$('.ex[data-type=mcq]').forEach(function(el){
    var o = byId[el.dataset.id]; if(!o) return;
    shuffleOptsDom($('.opts', el));
    $$('.opt', el).forEach(function(b){
      b.onclick = function(){
        if(o.status !== 'new') return;
        var ok = !!b.dataset.ok;
        $$('.opt', el).forEach(function(x){ x.disabled = true; if(x.dataset.ok) x.classList.add('ok'); });
        if(!ok) b.classList.add('bad');
        var why = $('.why', el); if(why) why.hidden = false;
        setRes(o.id, ok ? o.max : 0, ok ? 'right' : 'wrong', b.textContent);
      };
    });
  });
  $$('.ex[data-type=fill]').forEach(function(el){
    var o = byId[el.dataset.id], inp = $('.blank', el), msg = $('.msg', el), btn = $('.chk', el);
    if(!o || !inp || !btn) return;
    btn.onclick = function(){
      if(o.status !== 'new') return;
      var v = inp.value.trim().toLowerCase().replace(/\(\)$/, '');
      if(!v){ msg.className='msg bad'; msg.textContent='Type your answer first.'; return; }
      var answers = (el.dataset.answers || '').split('|').map(function(a){ return a.trim().toLowerCase(); });
      var ok = answers.indexOf(v) > -1;
      inp.disabled = true; btn.disabled = true;
      msg.className = 'msg ' + (ok ? 'ok' : 'bad');
      msg.textContent = ok ? 'Correct! +' + o.max + ' pts' : 'Not quite — expected "' + el.dataset.answers.split('|')[0] + '".';
      var why = $('.why', el); if(why) why.hidden = false;
      setRes(o.id, ok ? o.max : 0, ok ? 'right' : 'wrong', inp.value.trim());
    };
  });
  $$('.todo').forEach(function(el){
    var o = byId[el.dataset.id], cb = $('input[type=checkbox]', el), ans = $('.ans', el), inp = $('.ans input', el), msg = $('.msg', el);
    if(!o || !cb || !inp) return;
    function upd(){
      if(ans) ans.hidden = !cb.checked;
      var v = inp.value.trim(), okU = /^https:\/\/\S+\.\S+/i.test(v);
      if(!cb.checked){ if(o.status !== 'new'){ o.got=0; o.status='new'; o.detail=''; refresh(); } msg.textContent=''; return; }
      if(!v){ msg.className='msg'; msg.textContent='Paste your https:// link to complete this.'; if(o.status!=='new'){ o.got=0; o.status='new'; refresh(); } return; }
      if(!okU){ msg.className='msg bad'; msg.textContent='Link must start with https://'; if(o.status!=='new'){ o.got=0; o.status='new'; refresh(); } return; }
      msg.className='msg ok'; msg.textContent='Saved for portfolio review.';
      setRes(o.id, o.max, 'done', v.slice(0,300));
    }
    cb.addEventListener('change', upd); inp.addEventListener('input', upd);
  });
  $$('.ex.code').forEach(function(el){
    var o = byId[el.dataset.id], ta = $('textarea', el), res = $('.res', el), hints = $('.hints', el), testsEl = $('.tests', el), btn = $('.run', el);
    if(!o || !ta || !btn) return;
    var start = ta.value, tests = testsEl ? testsEl.textContent : '';
    var pkgs = el.dataset.packages ? el.dataset.packages.split(',').filter(Boolean) : [];
    var prelude = el.dataset.prelude && window.SERVE_PRELUDES ? (window.SERVE_PRELUDES[el.dataset.prelude] || '') : '';
    tabKey(ta);
    var rst = $('.reset', el); if(rst) rst.onclick = function(){ ta.value = start; res.innerHTML = ''; };
    $$('.hb', el).forEach(function(h){
      h.onclick = function(){
        var k = +h.dataset.n, src = $('.hdata div[data-n="'+k+'"]', el);
        if(src && hints) hints.insertAdjacentHTML('beforeend', '<div class="hint"><b>Hint ' + k + ':</b> ' + esc(src.textContent) + '</div>');
        h.disabled = true; var nx = $('.hb[data-n="'+(k+1)+'"]', el); if(nx) nx.disabled = false;
        o.hints = Math.max(o.hints, k); touch();
      };
    });
    btn.onclick = function(){
      btn.disabled = true;
      res.innerHTML = '<p class="note">Checking… (first Python run downloads the ~10 MB Pyodide engine)</p>';
      window.SERVE_PY.run(ta.value, tests, { packages: pkgs, prelude: prelude }).then(function(r){
        o.checks++;
        if(r.timeout){ res.innerHTML='<p class="msg bad">Code timed out. Check for an infinite loop.</p>'; finishCode(o,0,'timed out'); return; }
        if(r.error){
          res.innerHTML = '<p class="msg bad">⚠ ' + esc(window.SERVE_PY.friendlyErr(r.error)) + '</p><div class="tip">💡 <b>Tip:</b> ' + esc(window.SERVE_PY.tipForError(r.error)) + '</div>';
          finishCode(o,0,'error: '+window.SERVE_PY.friendlyErr(r.error)); return;
        }
        if(r.testError || !r.tests){ res.innerHTML = '<p class="msg bad">Could not run checks: ' + esc(r.testError||'unknown') + '</p>'; return; }
        var pass = 0, html = '<ul class="tr">';
        r.tests.forEach(function(t){ var ok = !!t[1]; if(ok) pass++; html += '<li class="' + (ok?'p':'f') + '">' + (ok?'✅ ':'❌ ') + esc(t[0]) + '</li>'; });
        html += '</ul>';
        var got = o.max * pass / r.tests.length;
        html += '<p class="' + (pass===r.tests.length?'msg ok':'msg') + '">' + (pass===r.tests.length ? '🎉 All ' + pass + ' checks passed!' : pass + ' of ' + r.tests.length + ' checks passed — tweak and check again.') + '</p>';
        if(pass < r.tests.length) html += '<div class="tip">💡 <b>Tip:</b> ' + esc(window.SERVE_PY.tipForTests(r.tests)) + '</div>';
        res.innerHTML = html;
        finishCode(o, got, pass + '/' + r.tests.length + ' checks passed');
      }).catch(function(){
        res.innerHTML = '<p class="msg bad">Needs internet to run Python. Reconnect or mark self-checked (half points).</p><button class="btn light small selfchk" type="button">I checked it myself (50%)</button>';
        var sb = $('.selfchk', res);
        if(sb) sb.onclick = function(){ o.checks++; res.innerHTML='<p class="msg">Marked self-checked (unverified).</p>'; finishCode(o, o.max/2, 'self-checked offline'); };
      }).then(function(){ btn.disabled = false; });
    };
  });
  function finishCode(o, got, txt){
    if(got >= o.max){ if(o.checks === 1 && !o.hints) award('clean'); else if(o.failedBefore) award('fixer'); }
    else o.failedBefore = true;
    var best = Math.max(o.got, got);
    if(got >= o.got || !o.bestTxt) o.bestTxt = txt;
    setRes(o.id, best, best >= o.max ? 'right' : (best > 0 ? 'part' : 'wrong'), o.bestTxt + '; checks: ' + o.checks + '; hints: ' + o.hints);
  }

  /* Glossary auto-link */
  var glList = $('#glList');
  if(glList && GLOS.length){
    glList.innerHTML = '<dl>' + GLOS.map(function(g){ return '<dt><b>' + esc(g[1]) + '</b></dt><dd>' + esc(g[2]) + '</dd>'; }).join('') + '</dl>';
    var used = {}, q = [];
    $$('section p, section li').forEach(function(el){
      if(el.closest('.kl,.hook,.help,.why,.callout,.read,.note,.opts,pre,#practice,#score,#warm,#contents')) return;
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nd;
      while((nd = tw.nextNode())){
        if(!nd.parentElement.closest('code,pre,a,button,dfn,summary,label,h2,h3,h4')) q.push(nd);
      }
    });
    while(q.length){
      var node = q.shift();
      for(var i=0;i<GLOS.length;i++){
        var g = GLOS[i]; if(used[g[0]]) continue;
        var re = new RegExp(g[3], g[4] || 'i');
        var m = re.exec(node.nodeValue); if(!m) continue;
        used[g[0]] = 1;
        var r = node.splitText(m.index), after = r.splitText(m[0].length);
        var d = document.createElement('dfn'); d.className='gl'; d.tabIndex=0; d.setAttribute('role','button'); d.dataset.g=g[0]; d.textContent=m[0];
        r.parentNode.replaceChild(d, r); q.unshift(after); break;
      }
    }
  }
  function openGl(k){
    var g = GLOS.filter(function(x){ return x[0]===k; })[0]; if(!g) return;
    $('#glT').textContent = g[1]; $('#glD').textContent = g[2]; $('#glSheet').hidden = false;
  }
  document.addEventListener('click', function(e){ var d = e.target.closest && e.target.closest('dfn.gl'); if(d) openGl(d.dataset.g); });
  var glX = $('#glX'); if(glX) glX.onclick = function(){ $('#glSheet').hidden = true; };

  /* Progress tracking */
  var readSet = {}, seenAt = {}; try { readSet = JSON.parse(lsGet(K('read')) || '{}') || {}; } catch(e){}
  function renderProg(){
    var rd = SECS.filter(function(id){ return readSet[id]; }).length;
    var core = EX.filter(function(o){ return !o.bonus; });
    var fin = core.filter(function(o){ return o.status !== 'new'; }).length;
    var pc = Math.round((SECS.length ? rd/SECS.length*50 : 0) + (core.length ? fin/core.length*50 : 0));
    var pb = $('#progBar'), pt = $('#progTxt');
    if(pb) pb.style.width = pc + '%';
    if(pt) pt.textContent = 'Course progress: ' + pc + '% · read ' + rd + '/' + SECS.length + ' sections · practised ' + fin + '/' + core.length + ' items';
    $$('.toc a').forEach(function(a){ a.classList.toggle('seen', !!readSet[a.getAttribute('href').slice(1)]); });
  }
  function checkRead(){
    var ch = false, H = innerHeight, now = Date.now();
    SECS.forEach(function(id){
      if(readSet[id]) return;
      var el = document.getElementById(id); if(!el) return;
      var r = el.getBoundingClientRect();
      if(r.top < H && !seenAt[id]) seenAt[id] = now;
      if(seenAt[id] && now - seenAt[id] >= 2500 && r.bottom < H * 1.15){ readSet[id] = 1; ch = true; }
    });
    if(ch){ lsSet(K('read'), JSON.stringify(readSet)); renderProg(); }
  }
  addEventListener('scroll', checkRead, { passive: true }); setInterval(checkRead, 1800);

  /* Auth, guest gate (Part 1 core practice unrestricted!), invites & bonus tier locks */
  var learnerName = '', signedIn = false, profileOk = false, adminMode = false, invJoined = 0, invLink = '', lastFocus = null;
  var isFirstMod = !!CFG.isFirstModule || CFG.partNumber === 1;
  var isAppInstalled = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || !!navigator.standalone;
  var navState = { partNumber: CFG.partNumber || 0, totalParts: CFG.totalParts || 57, prevId: null, nextId: null, nextUnlocked: false, isConcluding: !!CFG.isConcludingPart };
  function isGuest(){ return !signedIn; }
  function updatePzCopy(){
    var pn = $('#pzNote');
    if(pn){
      pn.innerHTML = isFirstMod
        ? '🎉 <b>Module 1 is completely open!</b> Try all 100 core exercises free — sign in only when you are ready to <b>submit &amp; save your score</b>.'
        : 'Guests get <b>1 free graded check</b> — sign in to Margdarshak to complete all exercises, save your score, and unlock the next module.';
    }
    var bt = $('#pzBannerTitle'), bs = $('#pzBannerSub'), bi = $('#pzInstallBtn'), ab = $('#audioBookBtn');
    if(bt && bs && bi){
      if(isAppInstalled){
        bt.textContent = '✅ App Installed — Audio Book & Offline Speed Active!';
        bs.textContent = 'Tap 🎧 in the top bar anytime to listen to chapter takeaways (runs locally — 0 cloud data used).';
        bi.hidden = true;
      } else {
        bt.textContent = '📲 Install the App to freely access Phase 1 + Audio Book mode!';
        bs.textContent = 'One-tap install unlocks our built-in Audio Book reader (client-side speech, 0 cloud data used) & instant full-screen lessons.';
        bi.hidden = false;
      }
    }
    if(ab){
      ab.classList.toggle('locked-perk', !isAppInstalled && !adminMode);
      ab.title = (isAppInstalled || adminMode) ? 'Audio Book mode — tap to listen / stop' : 'Install the Margdarshak app to unlock Audio Book mode';
    }
    var siT = $('#siT'), siP = $('#signinDlg p');
    if(siT && siP && isFirstMod){
      siT.textContent = '🔐 Sign in to submit your score';
      siP.textContent = 'Great work practising Module 1! Sign in to Margdarshak to save your verified score, unlock Module 2, and track your certificates.';
    }
  }
  function updateEbookFooter(){
    var efPrev = $('#efPrev'), efIdx = $('#efIndex'), efSub = $('#efSubmit'), efNext = $('#efNext'), efMeta = $('#efMeta');
    if(efMeta){
      efMeta.textContent = navState.partNumber ? ('Part ' + navState.partNumber + ' of ' + navState.totalParts) : 'Interactive Module';
    }
    if(efPrev){
      efPrev.textContent = navState.prevId ? '← Previous' : '← Preface & Index';
      efPrev.onclick = function(){
        if(parent !== window){
          try { parent.postMessage({ type: navState.prevId ? 'serve-nav-prev' : 'serve-nav-index', targetId: navState.prevId || null }, '*'); } catch(e){}
        } else { location.href = 'https://margdarshak.web.app/learn'; }
      };
    }
    if(efIdx){
      efIdx.onclick = function(){
        if(parent !== window){ try { parent.postMessage({ type: 'serve-nav-index' }, '*'); } catch(e){} }
        else { location.href = 'https://margdarshak.web.app/learn'; }
      };
    }
    if(efSub){
      efSub.onclick = function(){
        var sb = $('#submitApp'), box = $('#submitBox');
        if(box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if(sb && !sb.disabled) sb.click();
      };
    }
    if(efNext){
      if(navState.isConcluding && corePct() >= 50){
        efNext.hidden = false;
        efNext.className = 'ef-btn grad';
        efNext.textContent = '🎓 Report Card & Certificate →';
        efNext.onclick = function(){
          if(parent !== window){ try { parent.postMessage({ type: 'serve-nav-report' }, '*'); } catch(e){} }
        };
      } else if(navState.nextId && navState.nextUnlocked){
        efNext.hidden = false;
        efNext.className = 'ef-btn next';
        efNext.textContent = 'Next Module →';
        efNext.onclick = function(){
          if(parent !== window){ try { parent.postMessage({ type: 'serve-nav-next', targetId: navState.nextId }, '*'); } catch(e){} }
        };
      } else {
        // Strictly hide forward seek button when on the latest unlocked module!
        efNext.hidden = true;
      }
    }
  }
  var pzInstBtn = $('#pzInstallBtn');
  if(pzInstBtn){
    pzInstBtn.onclick = function(){
      if(parent !== window){ try { parent.postMessage({ type: 'serve-install-request' }, '*'); } catch(e){} }
      else { toast('Open margdarshak.web.app in Chrome/Safari to install the app!'); }
    };
  }
  /* Audio Book reader (100% browser speechSynthesis — 0 Firebase Spark cost!) */
  var audioBtn = $('#audioBookBtn'), speaking = false;
  if(audioBtn){
    audioBtn.onclick = function(){
      if(!isAppInstalled && !adminMode){
        toast('📲 Install the Margdarshak app to unlock Audio Book mode!');
        if(parent !== window){ try { parent.postMessage({ type: 'serve-install-request' }, '*'); } catch(e){} }
        return;
      }
      if(!('speechSynthesis' in window)){ toast('Audio reading is not supported on this browser.'); return; }
      if(speaking){ window.speechSynthesis.cancel(); speaking = false; audioBtn.textContent = '🎧'; return; }
      var lang = root.getAttribute('data-lang') || 'en';
      var parts = $$('section h2, section > p, .kl[lang="' + lang + '"]').slice(0, 14).map(function(el){ return el.textContent.trim(); }).filter(Boolean);
      if(!parts.length) return;
      var u = new SpeechSynthesisUtterance(parts.join('. '));
      u.lang = lang === 'hi' ? 'hi-IN' : (lang === 'mr' ? 'mr-IN' : (lang === 'ur' ? 'ur-PK' : 'en-IN'));
      u.rate = 0.98;
      u.onend = u.onerror = function(){ speaking = false; audioBtn.textContent = '🎧'; };
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      speaking = true; audioBtn.textContent = '⏹';
      toast('🎧 Audio Book reading aloud (0 cloud data used)');
    };
  }
  function openSignin(){
    var d = $('#signinDlg'); if(!d || d.hidden === false) return;
    lastFocus = document.activeElement; d.hidden = false; var go = $('#siGo'); if(go) go.focus();
  }
  function closeSignin(){ var d = $('#signinDlg'); if(d) d.hidden = true; if(lastFocus && lastFocus.focus) lastFocus.focus(); }
  var siGo = $('#siGo'); if(siGo) siGo.onclick = function(){
    try { parent.postMessage({ type: 'serve-tutorial-signin' }, '*'); } catch(e){}
    if(parent === window) window.open('https://margdarshak.web.app/learn', '_blank', 'noopener');
    closeSignin();
  };
  var siNo = $('#siNo'); if(siNo) siNo.onclick = closeSignin;
  var siDlg = $('#signinDlg'); if(siDlg) siDlg.addEventListener('click', function(e){ if(e.target === siDlg) closeSignin(); });
  addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      if(siDlg && !siDlg.hidden) closeSignin();
      var gl = $('#glSheet'); if(gl && !gl.hidden) gl.hidden = true;
      return;
    }
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if(/INPUT|TEXTAREA|SELECT/.test(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
    if(e.key === 'i' || e.key === 'I'){
      if(parent !== window){ try { parent.postMessage({ type: 'serve-nav-index' }, '*'); } catch(err){} }
    } else if(e.key === 'ArrowLeft' && $('#efPrev')){ $('#efPrev').click(); }
    else if(e.key === 'ArrowRight' && $('#efNext') && !$('#efNext').hidden){ $('#efNext').click(); }
  });
  document.addEventListener('click', function(e){
    if(!isGuest() || adminMode || isFirstMod) return;
    var t = e.target.closest && e.target.closest('.opt,.chk,.run,.todo input[type=checkbox]'); if(!t) return;
    var box = t.closest('.ex[data-id],.todo[data-id]'); if(!box || !byId[box.dataset.id]) return;
    var fin = EX.filter(function(o){ return o.status !== 'new'; }).length;
    if(fin >= 1 && byId[box.dataset.id].status === 'new'){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); openSignin();
    }
  }, true);
  updatePzCopy();
  updateEbookFooter();

  function corePct(){ var g=0, m=0; EX.forEach(function(o){ if(!o.bonus){ g+=o.got; m+=o.max; } }); return m ? g/m*100 : 0; }
  function unlockState(){
    if(adminMode) return { adv: true, exp: true, am: '', em: '' };
    var si = signedIn, full = corePct() >= 99.99, adv = si && profileOk, exp = adv && full && invJoined >= NEED.exp, am='', em='';
    if(!si){ am = em = 'Sign in to unlock'; }
    else if(!profileOk){ am = em = 'Complete your profile to unlock'; }
    else if(!full){ em = 'Score 100% on core items to unlock'; }
    else if(invJoined < NEED.exp){ em = 'Invite ' + NEED.exp + ' friends (' + invJoined + '/' + NEED.exp + ')'; }
    return { adv: adv, exp: exp, am: am, em: em };
  }
  function updateLocks(){
    var u = unlockState();
    var bA=$('#bAdv'), bE=$('#bExp'), lA=$('#lkAdv'), lE=$('#lkExp');
    if(bA) bA.hidden = !u.adv; if(bE) bE.hidden = !u.exp;
    if(lA) lA.textContent = u.adv ? (adminMode ? '🔓 Admin Access' : '🔓 unlocked') : '🔒 ' + u.am;
    if(lE) lE.textContent = u.exp ? (adminMode ? '🔓 Admin Access' : '🔓 unlocked') : '🔒 ' + u.em;
  }
  function renderInvite(){
    var ne = $('#needExp'); if(ne) ne.textContent = NEED.exp;
    updateLocks();
    var ib=$('#invBar'), it=$('#invTxt');
    if(ib) ib.style.width = Math.min(100, invJoined/NEED.exp*100) + '%';
    if(it) it.textContent = invLink ? invJoined + ' friend' + (invJoined===1?'':'s') + ' joined through your link for this course. Expert needs ' + NEED.exp + ' total.' : 'Sign in to get your invite link (2 invites unlock Expert across all modules in this course).';
    var iS=$('#invShare'), iC=$('#invCopy'), iG=$('#invGet');
    if(iS) iS.hidden = !invLink; if(iC) iC.hidden = !invLink; if(iG) iG.hidden = !!invLink;
    if(invJoined >= 1) award('connector');
    renderNext();
  }
  var invGet = $('#invGet'); if(invGet) invGet.onclick = function(){
    if(isGuest()){ openSignin(); return; }
    if(parent === window){ $('#invTxt').textContent='Open inside Margdarshak to get your invite link.'; return; }
    $('#invTxt').textContent = 'Getting your link…';
    try { parent.postMessage({ type: 'serve-tutorial-invite-request' }, '*'); } catch(e){}
  };
  var invShare = $('#invShare'); if(invShare) invShare.onclick = function(){
    window.open('https://wa.me/?text=' + encodeURIComponent('Join me on Margdarshak for the free interactive Data Science Roadmap: ' + invLink), '_blank', 'noopener');
  };
  var invCopy = $('#invCopy'); if(invCopy) invCopy.onclick = function(){
    var b = this; copyText(invLink).then(function(){ b.textContent='Copied ✓'; setTimeout(function(){ b.textContent='Copy link'; }, 1500); });
  };

  /* Host message listener */
  addEventListener('message', function(e){
    if(e.source !== parent || parent === window || !e.data) return;
    var d = e.data;
    if(d.type === 'serve-learner'){
      learnerName = String(d.name || '').trim();
      signedIn = d.authenticated !== undefined ? !!d.authenticated : !!learnerName;
      adminMode = signedIn && !!d.isAdmin;
      profileOk = signedIn && (!!d.profileComplete || adminMode);
      if(d.partNumber !== undefined) { isFirstMod = (+d.partNumber === 1); navState.partNumber = +d.partNumber; }
      if(d.totalParts !== undefined) navState.totalParts = +d.totalParts;
      if(d.prevId !== undefined) navState.prevId = d.prevId || null;
      if(d.nextId !== undefined) navState.nextId = d.nextId || null;
      if(d.nextUnlocked !== undefined) navState.nextUnlocked = !!d.nextUnlocked;
      if(d.isConcluding !== undefined) navState.isConcluding = !!d.isConcluding;
      if(d.isInstalled !== undefined) isAppInstalled = !!d.isInstalled;
      if(!lsGet('serve_lang') && /^(en|hi|mr|ur)$/.test(d.language || '')) setLang(d.language, false);
      updateLocks(); updatePzCopy(); updateEbookFooter(); root.classList.add('embed');
      if(signedIn){ closeSignin(); try { parent.postMessage({ type: 'serve-tutorial-invite-request' }, '*'); } catch(err){} }
    } else if(d.type === 'serve-invite-status'){
      invJoined = Math.max(0, +d.joined || 0); invLink = String(d.link || '');
      if(d.need && +d.need.exp) NEED.exp = +d.need.exp;
      renderInvite();
    } else if(d.type === 'serve-tutorial-saved'){
      var passed = d.passed !== false;
      var pctLbl = (d.percentage !== undefined && d.percentage !== null) ? ' (' + d.percentage + '%)' : '';
      if(passed){
        $('#appMsg').className='msg ok';
        $('#appMsg').textContent='Saved & passed' + pctLbl + '! Attempt #' + (d.attempt || 1) + ' synced to your Margdarshak profile.';
        $('#submitApp').disabled = true;
        if(navState.nextId) navState.nextUnlocked = true;
        updateEbookFooter();
      } else {
        $('#appMsg').className='msg bad';
        $('#appMsg').innerHTML='Attempt #' + (d.attempt || 1) + ' saved' + pctLbl + '. At least <b>50%</b> is required to unlock the next module — review your weak spots and <button type="button" class="btn light small" id="retryBtnMsg" style="margin-left:6px">🔁 Reset &amp; Retry</button>';
        var rb = $('#retryBtnMsg'); if(rb) rb.onclick = resetPractice;
        $('#submitApp').disabled = false;
      }
    } else if(d.type === 'serve-tutorial-error'){
      $('#appMsg').className='msg bad';
      $('#appMsg').textContent=String(d.message || 'Could not save. Please try again.');
      $('#submitApp').disabled = false;
    }
  });

  function resetPractice(){
    EX.forEach(function(o){
      o.status='new'; o.got=0; o.detail=''; o.hints=0; o.checks=0; o.failedBefore=false; o.bestTxt='';
      var el = o.el; if(!el) return;
      if(o.type==='mcq'){
        $$('.opt', el).forEach(function(b){ b.disabled=false; b.classList.remove('ok','bad'); });
        shuffleOptsDom($('.opts', el));
        var w=$('.why', el); if(w) w.hidden=true;
      } else if(o.type==='fill'){
        var inp=$('.blank', el), btn=$('.chk', el), msg=$('.msg', el), w=$('.why', el);
        if(inp){ inp.disabled=false; inp.value=''; }
        if(btn) btn.disabled=false;
        if(msg){ msg.className='msg'; msg.textContent=''; }
        if(w) w.hidden=true;
      } else if(o.type==='code'){
        var res=$('.res', el), hints=$('.hints', el);
        if(res) res.innerHTML='';
        if(hints) hints.innerHTML='';
        $$('.hb', el).forEach(function(h, idx){ h.disabled = idx !== 0; });
      }
    });
    startedAt=null; lastAt=null; doneBadge=false;
    var sub=$('#submitApp'); if(sub) sub.disabled=false;
    var am=$('#appMsg'); if(am){ am.className='msg'; am.textContent=''; }
    refresh();
    toast('Practice reset — give it another shot!');
    var p=$('#practice'); if(p && p.scrollIntoView) p.scrollIntoView({behavior:'smooth'});
  }

  /* Next step, Scoreboard & Mastery */
  function bandOf(p){ return p>=90?['🟦','Mastered']:p>=70?['🟩','Good']:p>=40?['🟨','Fair']:['🟥','Weak']; }
  function renderNext(){
    updateLocks();
    var el = $('#nextStep'); if(!el) return;
    var core = EX.filter(function(o){ return !o.bonus; }), fin = core.filter(function(o){ return o.status !== 'new'; }), h = '';
    if(!fin.length) h = '👉 <b>Your next step:</b> start with the <a href="#practice">Practice Zone</a>.';
    else {
      var weak=null, wp=101;
      Object.keys(CONCEPTS).forEach(function(k){
        var it=EX.filter(function(o){ return o.concept===k && o.status!=='new'; }); if(!it.length) return;
        var g=0, m=0; it.forEach(function(o){ g+=o.got; m+=o.max; }); var p=m?g/m*100:0;
        if(p<70 && p<wp){ wp=p; weak=k; }
      });
      var left = core.filter(function(o){ return o.status==='new'; });
      var pctNow = Math.round(corePct());
      if(left.length && weak){ var c=CONCEPTS[weak]; h='👉 <b>Next step:</b> '+esc(c.name)+' ('+Math.round(wp)+'%). <a href="'+c.step+'">Revisit '+esc(c.label)+'</a>, then finish the remaining '+left.length+' item(s).'; }
      else if(left.length) h='👉 <b>Next step:</b> <a href="#ex-'+left[0].id+'">'+esc(left[0].label)+'</a> ('+left.length+' left).';
      else if(pctNow < 50){ h='⚠️ <b>Score is '+pctNow+'% (50% required to unlock next module).</b> Revisit your weak spots above, try <b>Second Look</b>, then <button type="button" class="btn light small" id="retryBtnNext">🔁 Reset &amp; Retry</button>'; }
      else h='🏁 <b>Core passed ('+pctNow+'%)!</b> Press <b>Submit score</b> below to save progress and unlock the next module.';
    }
    el.innerHTML = h;
    var rbn = $('#retryBtnNext'); if(rbn) rbn.onclick = resetPractice;
  }
  function checkBadges(){
    var core = EX.filter(function(o){ return !o.bonus; });
    if(EX.some(function(o){ return o.status!=='new'; })) award('first');
    if(core.length && core.every(function(o){ return o.status!=='new'; })) award('finisher');
    Object.keys(CONCEPTS).forEach(function(k){
      var all=EX.filter(function(o){ return o.concept===k; }), it=all.filter(function(o){ return o.status!=='new'; });
      if(!it.length || it.length<all.length) return;
      var g=0, m=0; it.forEach(function(o){ g+=o.got; m+=o.max; }); if(m && g/m>=0.9) award('master');
    });
  }
  function refresh(){
    var tot=0, max=0, fin=0, bt=0, core=EX.filter(function(o){ return !o.bonus; });
    core.forEach(function(o){ max+=o.max; tot+=o.got; if(o.status!=='new') fin++; });
    EX.forEach(function(o){ if(o.bonus) bt+=o.got; });
    var sb = $('#sbBody');
    if(sb) sb.innerHTML = EX.map(function(o){
      var r = o.status==='new'?'—':(o.status==='right'||o.status==='done'?'✅ '+(o.status==='done'?'Submitted':'Correct'):o.status==='part'?'🟡 Partly':'❌ Wrong');
      return '<tr><td>'+esc(o.label)+(o.bonus?' (bonus)':'')+'</td><td>'+r+'</td><td>'+fmt(o.got,o.got%1?1:0)+' / '+o.max+'</td></tr>';
    }).join('');
    var pc = max ? Math.round(tot/max*100) : 0;
    var st = $('#sbTot'); if(st) st.textContent = fmt(tot,tot%1?1:0)+' / '+max+' ('+pc+'%)'+(bt?' + '+fmt(bt,bt%1?1:0)+' bonus':'');
    var pf = $('#ptsFloat'); if(pf) pf.textContent = '⭐ '+fmt(tot+bt,(tot+bt)%1?1:0)+' pts';
    var mh = '';
    Object.keys(CONCEPTS).forEach(function(k){
      var items=EX.filter(function(o){ return o.concept===k; }), m=0, g=0, meas=0;
      items.forEach(function(o){ m+=o.max; g+=o.got; if(o.status!=='new') meas+=o.max; });
      var c=CONCEPTS[k];
      if(!meas){ mh+='<div class="mrow"><span class="nm">'+esc(c.name)+'</span><span class="bd">⬜ Not checked yet</span><span class="tk"><i></i></span></div>'; return; }
      var p=Math.round(g/meas*100), b=bandOf(p);
      mh+='<div class="mrow"><span class="nm">'+esc(c.name)+'</span><span class="bd">'+b[0]+' '+b[1]+' · '+p+'%</span><span class="tk"><i style="width:'+p+'%"></i></span>'+(p<90?'<a href="'+c.step+'">Revisit '+esc(c.label)+'</a>':'')+'</div>';
    });
    var mast = $('#mast'); if(mast) mast.innerHTML = mh;
    renderMeta();
    var allDone = core.length > 0 && fin === core.length && pc >= 50;
    var badge = $('#badge'); if(badge) badge.hidden = !allDone;
    if(allDone && !doneBadge){ doneBadge = true; lsSet(K('done'), String(Date.now())); }
    renderBadges(); checkBadges(); renderNext(); renderProg(); updateEbookFooter();
  }

  /* Second Look & Recall Bank */
  function qCard(q, idx, total, onDone){
    var d = document.createElement('div'); d.className='ex';
    var cName = CONCEPTS[q.c] ? CONCEPTS[q.c].name : 'Review';
    var order = shuffleArr(q.o.map(function(_, k){ return k; }));
    d.innerHTML = '<p class="note">Question '+(idx+1)+' of '+total+' · '+esc(cName)+'</p><p><b>'+esc(q.q)+'</b></p><div class="opts">'+order.map(function(origK){ return '<button class="opt" type="button" data-k="'+origK+'">'+esc(q.o[origK])+'</button>'; }).join('')+'</div><div class="why" hidden>'+esc(q.w)+'</div>';
    $$('.opt', d).forEach(function(b){
      b.onclick = function(){
        var ok = +b.dataset.k === q.a;
        $$('.opt', d).forEach(function(x){ x.disabled=true; if(+x.dataset.k===q.a) x.classList.add('ok'); });
        if(!ok) b.classList.add('bad');
        $('.why', d).hidden = false;
        var nb = document.createElement('button'); nb.className='btn small'; nb.type='button'; nb.textContent = idx+1<total?'Next question':'Done';
        nb.onclick = function(){ onDone(ok); }; d.appendChild(nb);
      };
    });
    return d;
  }
  function runQuiz(host, list, title, finish){
    host.innerHTML=''; var wrap=document.createElement('div'); wrap.className='ex'; wrap.innerHTML='<h4>'+esc(title)+'</h4>'; host.appendChild(wrap);
    var right=0, k=0;
    function step(){
      var slot=wrap.querySelector('.qslot'); if(slot) slot.remove();
      if(k>=list.length){ wrap.insertAdjacentHTML('beforeend','<p class="msg ok qslot">'+esc(finish(right,list.length))+'</p>'); return; }
      var holder=document.createElement('div'); holder.className='qslot';
      holder.appendChild(qCard(list[k], k, list.length, function(ok){ if(ok) right++; k++; step(); }));
      wrap.appendChild(holder);
    }
    step();
  }
  var secondBtn = $('#second');
  if(secondBtn) secondBtn.onclick = function(){
    var weak = Object.keys(CONCEPTS).filter(function(k){
      var items=EX.filter(function(o){ return o.concept===k && o.status!=='new'; }); if(!items.length) return false;
      var g=0, m=0; items.forEach(function(o){ g+=o.got; m+=o.max; }); return m && g/m < 0.9;
    });
    var host=$('#secondHost');
    if(!weak.length){ host.innerHTML='<p class="msg ok">No weak spots found yet — complete some exercises or keep crushing it! 🎉</p>'; return; }
    var picks = BANK.filter(function(q){ return weak.indexOf(q.c) > -1; });
    if(!picks.length) picks = BANK.slice(0,3);
    runQuiz(host, picks, 'Second look: fresh questions on weak spots (unscored)', function(r,t){ return 'You scored '+r+' of '+t+'. Revisit any linked section above to lock it in.'; });
  };
  (function(){
    var host=$('#recallHost'); if(!host || !BANK.length) return;
    var done=parseInt(lsGet(K('done'))||'0',10), rec=parseInt(lsGet(K('recall'))||'0',10);
    if(!(done && Date.now()-done > 18*3600*1000 && rec < done)) return;
    var list=BANK.slice().sort(function(){ return Math.random()-.5; }).slice(0,3);
    var sec=document.createElement('section'); sec.className='recall';
    sec.innerHTML='<h2>👋 Welcome back! 3-question recall</h2><p>Quick spaced-recall check (unscored) to make ideas stick.</p><div id="rq"></div>';
    host.innerHTML=''; host.appendChild(sec);
    runQuiz($('#rq',sec), list, 'Recall', function(r,t){ lsSet(K('recall'), String(Date.now())); return 'You remembered '+r+' of '+t+'. Nice consistency!'; });
  })();

  /* Submit to Margdarshak */
  var subBtn = $('#submitApp');
  if(subBtn) subBtn.onclick = function(){
    if(isGuest()){ openSignin(); return; }
    var tot=0, max=0, fin=0, coreN=0;
    EX.forEach(function(o){ if(o.bonus) return; coreN++; tot+=o.got; max+=o.max; if(o.status!=='new') fin++; });
    var pct = max ? Math.round(tot/max*100) : 0;
    var am = $('#appMsg');
    if(coreN > 0 && fin === 0){
      if(am){ am.className='msg bad'; am.innerHTML='Complete the <a href="#practice">Practice Zone</a> exercises first (0 of ' + coreN + ' attempted). At least <b>50%</b> is required to unlock the next module.'; }
      toast('Complete the practice exercises before submitting!');
      return;
    }
    if(coreN > 0 && fin < coreN && pct < 50){
      if(am){ am.className='msg bad'; am.innerHTML='You have attempted ' + fin + ' of ' + coreN + ' items (' + pct + '%). Finish more <a href="#practice">Practice Zone</a> exercises to reach at least <b>50%</b> before submitting.'; }
      toast('Score is ' + pct + '% — finish more exercises to reach 50%!');
      return;
    }
    var payload = {
      tutorialId: TUT_ID, tutorialTitle: TUT_TITLE,
      score: Math.round(tot*10)/10, max: max, finished: fin, total: coreN,
      startedAt: startedAt || Date.now(), timeTakenSec: Math.round(((lastAt||Date.now())-(startedAt||Date.now()))/1000),
      items: EX.map(function(o){ return { label:o.label, status:o.status==='new'?'not done':o.status, pts:o.got, max:o.max, detail:String(o.detail||'').slice(0,1500) }; })
    };
    if(am){ am.className='msg'; am.textContent='Saving to your Margdarshak profile…'; } subBtn.disabled=true;
    try { parent.postMessage({ type:'serve-tutorial-result', payload: payload }, '*'); }
    catch(err){ if(am){ am.className='msg bad'; am.textContent='Could not reach Margdarshak.'; } subBtn.disabled=false; }
  };

  /* Participation Certificate PNG (only when signed in & >=50% — no HTML download!) */
  var certBtn = $('#cert');
  if(certBtn) certBtn.onclick = function(){
    if(!learnerName){ $('#certMsg').className='msg bad'; $('#certMsg').textContent='Sign in to Margdarshak to generate your certificate with your name.'; return; }
    if(corePct() < 50){ $('#certMsg').className='msg bad'; $('#certMsg').textContent='Score at least 50% on core exercises to earn your certificate.'; return; }
    var tot=0, max=0; EX.forEach(function(o){ if(o.bonus) return; tot+=o.got; max+=o.max; });
    var c=document.createElement('canvas'); c.width=1200; c.height=850; var x=c.getContext('2d');
    x.fillStyle='#fff'; x.fillRect(0,0,1200,850); x.strokeStyle='#0b2a5b'; x.lineWidth=14; x.strokeRect(25,25,1150,800);
    x.strokeStyle='#ff9933'; x.lineWidth=5; x.strokeRect(48,48,1104,754);
    x.textAlign='center'; x.fillStyle='#0b2a5b'; x.font='bold 34px Arial'; x.fillText('SERVE Education & Counselling · Margdarshak',600,130);
    x.fillStyle='#ff9933'; x.fillRect(430,150,340,5);
    x.fillStyle='#14213d'; x.font='bold 52px Georgia'; x.fillText('Certificate of Completion',600,250);
    x.font='25px Arial'; x.fillText('Presented to',600,330);
    x.fillStyle='#0b2a5b'; x.font='bold 58px Georgia'; x.fillText(learnerName.slice(0,40),600,420);
    x.fillStyle='#14213d'; x.font='25px Arial'; x.fillText('for completing the interactive module',600,490);
    x.font='bold 34px Arial'; x.fillText(TUT_TITLE.slice(0,55),600,550);
    x.font='27px Arial'; x.fillText('Score: '+fmt(tot,tot%1?1:0)+' / '+max+' ('+(max?Math.round(tot/max*100):0)+'%) · Attempt #'+(attempt||1),600,625);
    x.fillText(new Date().toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}),600,675);
    x.fillStyle='#5b6b86'; x.font='italic 19px Arial'; x.fillText('Official Margdarshak record synced from margdarshak.web.app.',600,770);
    c.toBlob(function(b){
      var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='Margdarshak-'+TUT_ID+'-certificate.png';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      $('#certMsg').className='msg ok'; $('#certMsg').textContent='Certificate image saved.';
    });
  };

  /* Auto-resize iframe */
  function sendResize(){
    if(parent && parent !== window){
      try { parent.postMessage({ type:'serve-course-resize', height: Math.ceil(document.documentElement.scrollHeight) }, '*'); } catch(e){}
    }
  }
  if(window.ResizeObserver) new ResizeObserver(sendResize).observe(document.body);
  addEventListener('load', sendResize);
  setTimeout(sendResize, 300); setTimeout(sendResize, 1200);

  refresh(); renderInvite(); renderMeta(); updateLocks();
  if(parent !== window){ try { parent.postMessage({ type:'serve-tutorial-ready' }, '*'); } catch(e){} }

  window.SERVE_CORE = { award: award, toast: toast, esc: esc, fmt: fmt, copyText: copyText, tabKey: tabKey, setRes: setRes, lsGet: lsGet, lsSet: lsSet, K: K };
})();
