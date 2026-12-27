(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE; if(!E3||!C) return;

  E3.make3D('canvas-p023-hero',{yaw:0.55,pitch:0.35,orbit:0.22,cy:0.52,render:function(ctx,st,proj,u){
    var p=Math.sin(st.time*1.3)*8*u;
    E3.box3(ctx,proj,-28*u,p,0,48*u,88*u,48*u,'#34d399cc','#05966966','#10b98188','#fff7');
    E3.box3(ctx,proj,36*u,-p,0,48*u,58*u,48*u,'#fb7185cc','#be123c66','#e11d4888','#fff7');
    E3.label3(ctx,'P(A|B)',st.w/2,26,'#ffbe55',12);
  }});

  /* 2D Bayes Grid handled by engine-widgets.js [data-viz2d="bayes"] */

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
