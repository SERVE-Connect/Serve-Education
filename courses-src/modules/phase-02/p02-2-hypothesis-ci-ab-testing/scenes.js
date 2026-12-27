(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE; if(!E3||!C) return;

  E3.make3D('canvas-p022-hero',{yaw:0.42,pitch:0.32,orbit:0.18,cy:0.58,render:function(ctx,st,proj,u){
    var base=54*u;
    for(var i=-6;i<=6;i++){
      var z=i*0.6, h=(10+Math.exp(-z*z/2)*96)*u, rej=Math.abs(z)>=1.96;
      var col=rej?'#fb7185':'#67e8f9';
      E3.box3(ctx,proj,i*17*u,base-h/2,0,12*u,h,26*u,col+'dd',col+'55',col+'44','#fff6');
    }
    var p=proj(Math.sin(st.time*1.2)*78*u,base-55*u,0);
    E3.sphere3(ctx,p,6*u,'#ffbe55','rgba(255,190,85,0.35)');
  }});

  /* 2D A/B Hypothesis Curve handled by engine-widgets.js [data-viz2d="abtest"] */

  var PG="import math\nn_a, conv_a = 1000, 100\nn_b, conv_b = 1000, 132\npa, pb = conv_a / n_a, conv_b / n_b\npool = (conv_a + conv_b) / (n_a + n_b)\nse = math.sqrt(pool * (1 - pool) * (1/n_a + 1/n_b))\nz = (pb - pa) / se\npval = math.erfc(abs(z) / math.sqrt(2))\nprint(f'Lift = {(pb-pa)*100:.2f}%, z = {z:.2f}, two-sided p = {pval:.4f}')\nprint('Significant at alpha=0.05?', pval < 0.05)\n";
  var FB="Lift = 3.20%, z = 2.23, two-sided p = 0.0257\nSignificant at alpha=0.05? True";
  var ta=document.getElementById('pgP022'); ta.value=PG; C.tabKey(ta);
  document.getElementById('pgP022Reset').onclick=function(){ ta.value=PG; document.getElementById('pgP022Out').textContent='Output appears here…'; };
  document.getElementById('pgP022Run').onclick=function(){
    var b=this, out=document.getElementById('pgP022Out'), st=document.getElementById('pgP022State');
    b.disabled=true; st.textContent='Running…';
    window.SERVE_PY.run(ta.value,'').then(function(r){ out.textContent=r.timeout?'Timed out.':(r.error?'⚠ '+window.SERVE_PY.friendlyErr(r.error):(r.out||'(no output)')); })
      .catch(function(){ out.textContent=ta.value===PG?FB+'\n\n(Offline fallback)':'Reconnect to run edited code.'; })
      .then(function(){ b.disabled=false; st.textContent=''; });
  };
})();
