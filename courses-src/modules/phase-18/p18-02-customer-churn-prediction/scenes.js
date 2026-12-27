(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var PTS=[
    [-68,-44,48,0.88],[-52,-36,42,0.82],[-74,-22,34,0.77],[-44,-50,30,0.74],[-60,-18,52,0.86],
    [-30,-28,22,0.65],[-48, -8,38,0.70],[-18,-38,44,0.72],[-24,-10,20,0.58],[-10,-26,12,0.52],
    [ 10,  4, 8,0.34],[ 28,-12,18,0.46],[  6, 18,-14,0.28],[ 36,  8,-18,0.22],[ 44,-22, 4,0.40],
    [ 58, 12,-28,0.16],[ 68, 28,-38,0.11],[ 52, 34,-24,0.14],[ 76, 18,-44,0.08],[ 40, 28,-30,0.19],
    [ 22, 36,-22,0.18],[ 64, -4,-18,0.25],[  0,  8, -8,0.36],[-36, 18, -4,0.42],[ 18,-34,18,0.55],
    [-12, 26,-16,0.30],[ 48, 24,-40,0.12],[-58,-52,20,0.79]
  ];
  var chm='all';
  function draw(ctx,proj,u,mode,t){
    E3.line3(ctx,proj(-85*u,50*u,-55*u),proj(85*u,50*u,-55*u),'#47556988',1.2);
    E3.line3(ctx,proj(-85*u,50*u,-55*u),proj(-85*u,-65*u,-55*u),'#47556988',1.2);
    E3.line3(ctx,proj(-85*u,50*u,-55*u),proj(-85*u,50*u,65*u),'#47556988',1.2);
    E3.label3(ctx,'LOW TENURE → LOYAL',proj(0,66*u,-55*u).x,proj(0,66*u,-55*u).y,'#94a3b8',7.4);
    E3.label3(ctx,'HIGH BILL',proj(-92*u,-68*u,-55*u).x,proj(-92*u,-68*u,-55*u).y,'#94a3b8',7.2);
    PTS.forEach(function(p,i){
      var hi = (mode==='all') || (mode==='risk' && p[3]>=0.6) || (mode==='safe' && p[3]<0.3);
      var col = p[3]>=0.6 ? '#fb7185' : (p[3]>=0.35 ? '#facc15' : '#34d399');
      var sp = proj(p[0]*u,(p[1]+Math.sin(t*2+i)*1.5)*u,p[2]*u);
      E3.sphere3(ctx,sp,(hi?5.6:2.6)*u,hi?col:(col+'33'),hi&&p[3]>=0.6?col+'44':null);
    });
  }
  E3.make3D('canvas-p182-hero',{yaw:0.46,pitch:0.26,orbit:0.15,cy:0.54,render:function(ctx,st,proj,u){draw(ctx,proj,u,'all',st.time);}});
  var cC=E3.make3D('canvas-churn-3d',{yaw:0.44,pitch:0.24,orbit:0.06,cy:0.54,zoom:1.06,render:function(ctx,st,proj,u){draw(ctx,proj,u,chm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-chm]')).forEach(function(b){
    b.onclick=function(){
      chm=b.dataset.chm;
      Array.prototype.slice.call(document.querySelectorAll('[data-chm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('chPill')||{}).textContent= chm==='risk'?'High-Risk Cluster (p ≥ 0.6): target with priority retention!' : (chm==='safe'?'Loyal Base (p < 0.3): skip discounts to avoid margin waste!':'Showing 28 telecom accounts · Red = Churners · Green = Retained');
      (cC&&cC.redraw()); C.award('explorer');
    };
  });
  var thr=document.getElementById('chThr'),cost=document.getElementById('chCost'),ltv=document.getElementById('chLtv');
  function updR(){
    if(!thr) return;
    var th=+thr.value, co=+cost.value, lv=+ltv.value;
    document.getElementById('chThrV').textContent=th.toFixed(2);
    document.getElementById('chCostV').textContent=co;
    document.getElementById('chLtvV').textContent=lv;
    var targeted=0, trueSaves=0;
    PTS.forEach(function(p){ if(p[3]>=th){ targeted++; if(p[3]>=0.55) trueSaves += 0.45; }});
    var spent = targeted * co;
    var value = Math.round(trueSaves * lv);
    var net = value - spent;
    document.getElementById('chRoiOut').textContent =
      'Accounts contacted  : ' + targeted + ' / ' + PTS.length + '\n' +
      'Expected saves (45%): ' + trueSaves.toFixed(1) + ' subscribers\n' +
      'Offer budget spent  : ₹' + spent.toLocaleString() + '\n' +
      'Saved LTV value     : ₹' + value.toLocaleString() + '\n' +
      'NET RETENTION PROFIT: ' + (net>=0?'+':'') + '₹' + net.toLocaleString();
  }
  if(thr){ thr.oninput=updR; cost.oninput=updR; ltv.oninput=updR; updR(); }
})();
