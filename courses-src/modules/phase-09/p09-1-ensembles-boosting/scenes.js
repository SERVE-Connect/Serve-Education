(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var TRUE_Y = [40, 62, 50, 82, 34, 74];
  var MEAN0 = 57;
  var stage = 2, eta = 0.4;
  function predAt(i, m){
    var p = MEAN0;
    for(var s=0; s<m; s++) p += eta * (TRUE_Y[i] - p);
    return p;
  }
  function draw(ctx, proj, u, m){
    TRUE_Y.forEach(function(y, i){
      var x = (-95 + i*38)*u;
      var p = predAt(i, m);
      var err = Math.abs(y - p);
      var hP = p*1.15*u, hE = Math.max(4, err*1.6)*u;
      E3.box3(ctx,proj,x,50*u-hP/2,-16*u,24*u,hP,20*u,'#34d399cc','#10b98155','#05966944','#fff7');
      E3.box3(ctx,proj,x,50*u-hE/2, 22*u,24*u,hE,20*u,'#fb7185dd','#e11d4855','#be123c44','#fff');
      var tp=proj(x,50*u-hE-9*u,22*u);
      E3.label3(ctx,'Δ'+err.toFixed(1),tp.x,tp.y,'#fda4af',7.8);
    });
    var lp1=proj(-118*u,46*u,-16*u), lp2=proj(-118*u,46*u,22*u);
    E3.label3(ctx,'ŷ pred',lp1.x,lp1.y,'#6ee7b7',8.0);
    E3.label3(ctx,'|error|',lp2.x,lp2.y,'#fda4af',8.0);
  }
  E3.make3D('canvas-p091-hero',{yaw:0.48,pitch:0.32,orbit:0.18,cy:0.56,render:function(ctx,st,proj,u){ draw(ctx,proj,u,Math.floor(st.time)%6); }});
  var cB=E3.make3D('canvas-boost-3d',{yaw:0.42,pitch:0.32,orbit:0.06,cy:0.58,zoom:1.15,render:function(ctx,st,proj,u){ draw(ctx,proj,u,stage); }});
  var sl=document.getElementById('bstM');
  function upd(){
    stage=+sl.value;
    var mse = TRUE_Y.reduce(function(acc,y,i){ var d=y-predAt(i,stage); return acc+d*d; },0)/TRUE_Y.length;
    (document.getElementById('bstMLbl')||{}).textContent='Stage '+stage+' (η = 0.4)';
    (document.getElementById('bstPill')||{}).textContent='Stage '+stage+' Residual RMSE = '+Math.sqrt(mse).toFixed(2)+' (green ŷ approaches true y!)';
    (cB&&cB.redraw()); C.award('explorer');
  }
  if(sl){ sl.oninput=upd; upd(); }
})();
