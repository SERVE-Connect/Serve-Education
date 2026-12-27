(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var TERMS = ['order','fresh','fast','rotten','late'];
  var DOCS = ['Doc1: "order fresh fast"','Doc2: "order order late"','Doc3: "order rotten late"'];
  var BOW = [
    [1, 1, 1, 0, 0],
    [2, 0, 0, 0, 1],
    [1, 0, 0, 1, 1]
  ];
  var TFIDF = [
    [0.05, 0.85, 0.85, 0.0, 0.0],
    [0.08, 0.0,  0.0,  0.0, 0.45],
    [0.05, 0.0,  0.0,  0.92, 0.45]
  ];
  var mode = 'tfidf';

  function drawMat(ctx, proj, u, m){
    var M = m === 'tfidf' ? TFIDF : BOW;
    var scale = m === 'tfidf' ? 76 : 36;
    for(var r=0; r<3; r++){
      for(var c=0; c<5; c++){
        var v = M[r][c];
        var h = Math.max(4, v * scale) * u;
        var x = (c - 2) * 38 * u, z = (r - 1) * 42 * u;
        var col = v === 0 ? '#334155' : (TERMS[c] === 'order' ? '#60a5fa' : (c >= 3 ? '#fb7185' : '#34d399'));
        E3.box3(ctx, proj, x, 48*u - h/2, z, 24*u, h, 24*u, col + (v?'dd':'44'), col+'55', col+'44', v?'#fff8':'#fff2');
        if(v > 0){
          var tp = proj(x, 48*u - h - 9*u, z);
          E3.label3(ctx, m==='tfidf' ? v.toFixed(2) : String(v), tp.x, tp.y, '#f8fafc', 7.8);
        }
      }
      var dl = proj(-116*u, 48*u, (r - 1) * 42 * u);
      E3.label3(ctx, 'Doc '+(r+1), dl.x, dl.y, '#cbd5e1', 8.2);
    }
    TERMS.forEach(function(tm, c){
      var tl = proj((c - 2)*38*u, 60*u, 68*u);
      E3.label3(ctx, tm, tl.x, tl.y, '#e2e8f0', 8.2);
    });
  }
  E3.make3D('canvas-p111-hero',{yaw:0.52,pitch:0.38,orbit:0.16,cy:0.56,render:function(ctx,st,proj,u){ drawMat(ctx,proj,u,'tfidf'); }});
  var cM=E3.make3D('canvas-tfidf-3d',{yaw:0.46,pitch:0.36,orbit:0.06,cy:0.58,zoom:1.1,render:function(ctx,st,proj,u){ drawMat(ctx,proj,u,mode); }});
  Array.prototype.slice.call(document.querySelectorAll('[data-tmat]')).forEach(function(b){
    b.onclick=function(){
      mode=b.dataset.tmat;
      Array.prototype.slice.call(document.querySelectorAll('[data-tmat]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('tmatPill')||{}).textContent= mode==='tfidf'
        ? "TF-IDF: 'order' shrinks (in all 3 docs → low IDF!) · 'rotten' & 'fresh' spike!"
        : "Raw BoW: 'order' dominates Doc 2 (count=2) even though it tells us nothing about sentiment!";
      (cM&&cM.redraw()); C.award('explorer');
    };
  });

  var inp=document.getElementById('nlpIn'), out=document.getElementById('nlpOut');
  var STOP={the:1,were:1,and:1,is:1,are:1,a:1,an:1,of:1,to:1,in:1};
  function stem(w){ return w.replace(/(ings|ing|ies|ed|es|s)$/,''); }
  function upd(){
    if(!inp || !out) return;
    var clean=(inp.value||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').trim();
    var toks=clean?clean.split(/\s+/):[];
    var noStop=toks.filter(function(w){ return !STOP[w]; });
    var stemmed=noStop.map(stem);
    out.innerHTML =
      '<div class="card"><b>1. Tokens ('+toks.length+')</b><p class="note">'+C.esc(toks.join(' · '))+'</p></div>'+
      '<div class="card"><b>2. Stopwords Removed (kept "not"!)</b><p class="note">'+C.esc(noStop.join(' · '))+'</p></div>'+
      '<div class="card"><b>3. Light Stemmed</b><p class="note">'+C.esc(stemmed.join(' · '))+'</p></div>';
  }
  if(inp){ inp.oninput=upd; upd(); }
})();
