(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var ACT=[42,40,45,48,50,55,58,60,64,96,112,76];
  var FC =[41,42,44,49,51,54,59,62,66,92,106,78];
  var MO =['J','F','M','A','M','J','J','A','S','O','N','D'];
  var slm='fest';
  function draw(ctx,proj,u,mk,t){
    for(var i=0;i<12;i++){
      var x=-110+i*20;
      var ah=ACT[i]*0.82+Math.sin(t*1.8+i)*1.2;
      var fh=(mk==='fest'?FC[i]:62)*0.82;
      E3.box3(ctx,proj,x*u,(52-ah/2)*u,-16*u,10*u,ah*u,12*u,'#38bdf8ee','#0284c788','#0369a188','#fff5');
      E3.box3(ctx,proj,x*u,(52-fh/2)*u, 16*u,10*u,fh*u,12*u,(mk==='fest'?'#facc15ee':'#fb7185ee'),(mk==='fest'?'#ca8a0488':'#e11d4888'),(mk==='fest'?'#a1620788':'#be123c88'),'#fff5');
      E3.label3(ctx,MO[i],proj(x*u,66*u,0).x,proj(x*u,66*u,0).y,'#94a3b8',7.4);
    }
    E3.label3(ctx,'CYAN=ACTUAL   GOLD='+(mk==='fest'?'MODEL':'NAIVE MEAN'),proj(0,-58*u,0).x,proj(0,-58*u,0).y,'#e2eeff',8.2);
  }
  E3.make3D('canvas-p185-hero',{yaw:0.36,pitch:0.26,orbit:0.12,cy:0.56,render:function(ctx,st,proj,u){draw(ctx,proj,u,'fest',st.time);}});
  var cS=E3.make3D('canvas-sales-3d',{yaw:0.30,pitch:0.24,orbit:0.05,cy:0.56,zoom:1.06,render:function(ctx,st,proj,u){draw(ctx,proj,u,slm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-slm]')).forEach(function(b){
    b.onclick=function(){
      slm=b.dataset.slm;
      Array.prototype.slice.call(document.querySelectorAll('[data-slm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('slPill')||{}).textContent= slm==='fest'?'Seasonal Forecast tracks Diwali surge · WAPE = 7.4% (vs Naive 28.6%!)':'Naive Mean completely misses Diwali peak → massive stock-out loss! WAPE = 28.6%';
      cS.redraw(); C.award('explorer');
    };
  });
  var alEl=document.getElementById('slAlpha');
  function upd(){
    if(!alEl) return;
    var a=+alEl.value;
    document.getElementById('slAlphaV').textContent=a.toFixed(2);
    var level=ACT[0], preds=[ACT[0]], err=0, tot=0;
    for(var i=1;i<ACT.length;i++){
      preds.push(Math.round(level));
      err += Math.abs(ACT[i]-level); tot += ACT[i];
      level = a*ACT[i] + (1-a)*level;
    }
    var wape = (100*err/tot).toFixed(1);
    document.getElementById('slOut').textContent =
      'Actual  : ' + ACT.slice(6).join('  ') + '\n' +
      'Pred(α) : ' + preds.slice(6).join('  ') + '\n' +
      'WAPE (Feb–Dec): ' + wape + '%   (higher α reacts faster to Diwali jump!)';
  }
  if(alEl){ alEl.oninput=upd; upd(); }
})();
