(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE; if(!E3||!C) return;

  E3.make3D('canvas-p023-hero',{yaw:0.55,pitch:0.35,orbit:0.22,cy:0.52,render:function(ctx,st,proj,u){
    var p=Math.sin(st.time*1.3)*8*u;
    E3.box3(ctx,proj,-28*u,p,0,48*u,88*u,48*u,'#34d399cc','#05966966','#10b98188','#fff7');
    E3.box3(ctx,proj,36*u,-p,0,48*u,58*u,48*u,'#fb7185cc','#be123c66','#e11d4888','#fff7');
    E3.label3(ctx,'P(A|B)',st.w/2,26,'#ffbe55',12);
  }});

  var prevEl=document.getElementById('byPrev'), sensEl=document.getElementById('bySens'), fprEl=document.getElementById('byFpr');
  function calcB(){
    var pr=+prevEl.value/100, se=+sensEl.value/100, fp=+fprEl.value/100;
    var tp=pr*se, fn=pr*(1-se), fpos=(1-pr)*fp;
    var post=tp/(tp+fpos);
    return {pr:pr,se:se,fp:fp,tp:tp,fpos:fpos,post:post};
  }
  var cBay=E3.make3D('canvas-bayes-3d',{yaw:0.48,pitch:0.34,orbit:0.08,cy:0.58,render:function(ctx,st,proj,u){
    var b=calcB(), base=56*u;
    var tpH=Math.max(4*u,Math.min(130*u,b.tp*240*u+b.post*90*u));
    var fpH=Math.max(4*u,Math.min(130*u,b.fpos*240*u+(1-b.post)*90*u));
    E3.poly3(ctx,[proj(-130*u,base,-58*u),proj(130*u,base,-58*u),proj(130*u,base,58*u),proj(-130*u,base,58*u)],'rgba(10,22,46,0.8)','rgba(103,232,249,0.28)',1.1);
    E3.box3(ctx,proj,-54*u,base-tpH/2,0,66*u,tpH,62*u,'#34d399dd','#05966966','#10b98188','#fff7');
    E3.box3(ctx,proj,54*u,base-fpH/2,0,66*u,fpH,62*u,'#fb7185dd','#be123c66','#e11d4888','#fff7');
    var p1=proj(-54*u,base-tpH-14*u,0), p2=proj(54*u,base-fpH-14*u,0);
    E3.label3(ctx,'True + ('+(b.tp*100).toFixed(2)+'%)',p1.x,p1.y,'#6ee7b7',10);
    E3.label3(ctx,'False + ('+(b.fpos*100).toFixed(2)+'%)',p2.x,p2.y,'#fecdd3',10);
  }});
  function updB(){
    var b=calcB();
    document.getElementById('byPrevV').textContent=(b.pr*100).toFixed(1)+'%';
    document.getElementById('bySensV').textContent=(b.se*100).toFixed(0)+'%';
    document.getElementById('byFprV').textContent=(b.fp*100).toFixed(1)+'%';
    document.getElementById('bayesOut').textContent='P(Sick | Positive) = '+(b.post*100).toFixed(1)+'%  (True+ / All+)';
    cBay.redraw();
  }
  [prevEl,sensEl,fprEl].forEach(function(el){ el.addEventListener('input',function(){ updB(); C.award('explorer'); }); });
  updB();

  function comb(n,k){ var r=1; for(var i=1;i<=k;i++) r=r*(n-k+i)/i; return r; }
  var binEl=document.getElementById('binP');
  function drawBin(){
    var p=+binEl.value, n=12, svg=document.getElementById('binSvg'), s='';
    document.getElementById('binPV').textContent=p.toFixed(2);
    document.getElementById('binEV').textContent='Expected value E[X] = n·p = '+(n*p).toFixed(2)+' · Variance = '+(n*p*(1-p)).toFixed(2);
    var probs=[]; for(var k=0;k<=n;k++) probs.push(comb(n,k)*Math.pow(p,k)*Math.pow(1-p,n-k));
    var mx=Math.max.apply(null,probs);
    probs.forEach(function(pr,k){
      var h=(pr/mx)*82, x=24+k*29;
      s+='<rect x="'+x+'" y="'+(98-h).toFixed(1)+'" width="20" height="'+h.toFixed(1)+'" rx="4" fill="#67e8f9"/>';
      s+='<text x="'+(x+10)+'" y="112" text-anchor="middle" fill="#9fb6dc" font-size="9" font-family="DM Mono,monospace">'+k+'</text>';
    });
    svg.innerHTML=s;
  }
  binEl.addEventListener('input',drawBin); drawBin();

  var PG="def bayes(prior, sens, fpr):\n    tp = prior * sens\n    fp = (1 - prior) * fpr\n    return tp / (tp + fp)\n\nprint('Rare disease (0.1% prior):', round(bayes(0.001, 0.99, 0.01)*100, 1), '%')\nprint('Common flu (20% prior):    ', round(bayes(0.20, 0.99, 0.01)*100, 1), '%')\n";
  var FB="Rare disease (0.1% prior): 9.0 %\nCommon flu (20% prior):     96.1 %";
  var ta=document.getElementById('pgP023'); ta.value=PG; C.tabKey(ta);
  document.getElementById('pgP023Reset').onclick=function(){ ta.value=PG; document.getElementById('pgP023Out').textContent='Output appears here…'; };
  document.getElementById('pgP023Run').onclick=function(){
    var b=this, out=document.getElementById('pgP023Out'), st=document.getElementById('pgP023State');
    b.disabled=true; st.textContent='Running…';
    window.SERVE_PY.run(ta.value,'').then(function(r){ out.textContent=r.timeout?'Timed out.':(r.error?'⚠ '+window.SERVE_PY.friendlyErr(r.error):(r.out||'(no output)')); })
      .catch(function(){ out.textContent=ta.value===PG?FB+'\n\n(Offline fallback)':'Reconnect to run edited code.'; })
      .then(function(){ b.disabled=false; st.textContent=''; });
  };
})();
