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

  function erfc(x){
    var t=1/(1+0.5*Math.abs(x));
    var tau=t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));
    return x>=0?tau:2-tau;
  }
  var nEl=document.getElementById('abN'), aEl=document.getElementById('abPa'), bEl=document.getElementById('abPb');
  function calc(){
    var n=+nEl.value, pa=+aEl.value/100, pb=+bEl.value/100;
    var pool=(pa+pb)/2, se=Math.sqrt(pool*(1-pool)*(2/n))||1e-6;
    var z=(pb-pa)/se, pval=erfc(Math.abs(z)/Math.SQRT2);
    var seDiff=Math.sqrt(pa*(1-pa)/n+pb*(1-pb)/n);
    return {n:n,pa:pa,pb:pb,z:z,pval:pval,lo:(pb-pa-1.96*seDiff)*100,hi:(pb-pa+1.96*seDiff)*100};
  }
  var cAb=E3.make3D('canvas-ab-3d',{yaw:0.3,pitch:0.32,orbit:0.06,cy:0.62,render:function(ctx,st,proj,u){
    var d=calc(), base=52*u;
    E3.poly3(ctx,[proj(-155*u,base,-40*u),proj(155*u,base,-40*u),proj(155*u,base,40*u),proj(-155*u,base,40*u)],'rgba(10,22,46,0.82)','rgba(103,232,249,0.28)',1.1);
    for(var i=-10;i<=10;i++){
      var zv=i*0.38, h=(6+Math.exp(-zv*zv/2)*112)*u, tail=Math.abs(zv)>=1.96;
      var col=tail?'#fb7185':'#67e8f9';
      E3.box3(ctx,proj,i*13*u,base-h/2,0,9.5*u,h,24*u,col+'cc',col+'55',col+'38','#fff5');
    }
    var cz=Math.max(-3.8,Math.min(3.8,d.z)), markerX=(cz/3.8)*130*u;
    var mh=(6+Math.exp(-cz*cz/2)*112)*u, mp=proj(markerX,base-mh-10*u,0);
    E3.line3(ctx,proj(markerX,base,0),mp,'#ffbe55',2.5);
    E3.sphere3(ctx,mp,7*u,'#ffbe55','rgba(255,190,85,0.35)');
    E3.label3(ctx,'z='+d.z.toFixed(2),mp.x,mp.y-12*u,'#fff',10.5);
  }});
  function upd(){
    var d=calc();
    document.getElementById('abNV').textContent=d.n;
    document.getElementById('abPaV').textContent=(d.pa*100).toFixed(1)+'%';
    document.getElementById('abPbV').textContent=(d.pb*100).toFixed(1)+'%';
    var sig=d.pval<0.05;
    document.getElementById('abVerdict').textContent='z = '+d.z.toFixed(2)+' · p = '+d.pval.toFixed(4)+(sig?' · ✅ Reject H₀ (Significant!)':' · ⏳ Keep H₀ (Noise)');
    document.getElementById('abStats').innerHTML=
      '<span style="color:#67e8f9">Lift: <b>'+((d.pb-d.pa)*100).toFixed(2)+' pp</b></span>'+
      '<span style="color:#ffbe55">95% CI: <b>['+d.lo.toFixed(2)+'%, '+d.hi.toFixed(2)+'%]</b></span>'+
      '<span style="color:'+(sig?'#34d399':'#fb7185')+'">Verdict: <b>'+(sig?'Ship Variant B':'Collect more data')+'</b></span>';
    cAb.redraw();
  }
  [nEl,aEl,bEl].forEach(function(el){ el.addEventListener('input',function(){ upd(); C.award('explorer'); }); });
  upd();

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
