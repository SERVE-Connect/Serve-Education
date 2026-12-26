(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var WORDS = [
    {n:'man',   x:-62, y: 12, z:-10, c:'#60a5fa', g:'r'},
    {n:'woman', x:-22, y: 12, z: 32, c:'#f472b6', g:'r'},
    {n:'king',  x:-62, y:-42, z:-10, c:'#38bdf8', g:'r'},
    {n:'queen', x:-22, y:-42, z: 32, c:'#e879f9', g:'r'},
    {n:'pune',  x: 68, y:-20, z: 22, c:'#34d399', g:'c'},
    {n:'mumbai',x: 82, y:-10, z: 36, c:'#34d399', g:'c'},
    {n:'delhi', x: 58, y:-30, z: 42, c:'#34d399', g:'c'},
    {n:'mango', x: 52, y: 34, z:-32, c:'#facc15', g:'f'},
    {n:'apple', x: 74, y: 40, z:-18, c:'#facc15', g:'f'}
  ];
  var mode='analogy';
  function draw(ctx, proj, u, m, t){
    if(m==='analogy'){
      E3.line3(ctx,proj(-62*u,12*u,-10*u),proj(-22*u,12*u,32*u),'#facc15ee',2.4);
      E3.line3(ctx,proj(-62*u,-42*u,-10*u),proj(-22*u,-42*u,32*u),'#facc15ee',2.4);
      E3.line3(ctx,proj(-62*u,12*u,-10*u),proj(-62*u,-42*u,-10*u),'#38bdf888',1.6);
      E3.line3(ctx,proj(-22*u,12*u,32*u),proj(-22*u,-42*u,32*u),'#e879f988',1.6);
    }
    WORDS.forEach(function(w, i){
      var sp=proj(w.x*u,(w.y+Math.sin(t*2+i)*2)*u,w.z*u);
      var dim=(m==='analogy' && w.g!=='r');
      ctx.beginPath(); ctx.arc(sp.x,sp.y,(dim?4.0:6.2)*u,0,Math.PI*2);
      ctx.fillStyle=w.c+(dim?'44':'ee'); ctx.fill();
      ctx.strokeStyle=dim?'#fff2':'#fff8'; ctx.lineWidth=1; ctx.stroke();
      E3.label3(ctx,w.n,sp.x,sp.y-11*u,dim?'#64748b':'#f8fafc',dim?7.8:9.0);
    });
  }
  E3.make3D('canvas-p112-hero',{yaw:0.46,pitch:0.28,orbit:0.18,cy:0.54,render:function(ctx,st,proj,u){ draw(ctx,proj,u,'analogy',st.time); }});
  var cW=E3.make3D('canvas-w2v-3d',{yaw:0.40,pitch:0.28,orbit:0.08,cy:0.54,zoom:1.15,render:function(ctx,st,proj,u){ draw(ctx,proj,u,mode,st.time); }});
  Array.prototype.slice.call(document.querySelectorAll('[data-w2v]')).forEach(function(b){
    b.onclick=function(){
      mode=b.dataset.w2v;
      Array.prototype.slice.call(document.querySelectorAll('[data-w2v]')).forEach(function(x){x.classList.toggle('on',x===b);});
      document.getElementById('w2vPill').textContent = mode==='analogy'
        ? 'Parallel arrow: vector(man→woman) ≈ vector(king→queen)!'
        : 'Semantic clusters: Cities (green) · Fruits (gold) · Royalty (blue/pink) sit far apart!';
      cW.redraw(); C.award('explorer');
    };
  });

  var inp=document.getElementById('sentIn'), out=document.getElementById('sentScore');
  var POS={fresh:1,good:1,great:1,awesome:1.5,delicious:1.5,fast:1,super:1,loved:1.5,tasty:1};
  var NEG={bad:-1,cold:-0.8,late:-1,rotten:-1.5,crushed:-1.5,terrible:-1.5,worst:-1.5,slow:-0.8};
  function updS(){
    if(!inp || !out) return;
    var toks=(inp.value||'').toLowerCase().replace(/[^a-z\s]/g,' ').trim().split(/\s+/);
    var score=0;
    for(var i=0;i<toks.length;i++){
      var w=toks[i], v=(POS[w]||NEG[w]||0);
      if(v && i>0 && (toks[i-1]==='not' || toks[i-1]==='never' || toks[i-1]==='no')) v = -v;
      score += v;
    }
    var lbl = score > 0.3 ? 'POSITIVE' : (score < -0.3 ? 'NEGATIVE' : 'NEUTRAL');
    out.textContent = 'Sentiment: '+lbl+' ('+(score>0?'+':'')+score.toFixed(1)+')';
  }
  if(inp){ inp.oninput=updS; updS(); }
})();
