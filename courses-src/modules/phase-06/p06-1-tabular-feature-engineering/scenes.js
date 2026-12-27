(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var inner=[], outer=[];
  for(var i=0;i<14;i++){
    var a=i*(Math.PI*2/14);
    inner.push([Math.cos(a)*0.38, Math.sin(a)*0.38]);
    outer.push([Math.cos(a+0.2)*0.92, Math.sin(a+0.2)*0.92]);
  }

  function renderRing(ctx, proj, u, alpha, showPlane){
    if(showPlane && alpha > 0.25){
      var py = (42 - alpha*42)*u;
      E3.poly3(ctx,[proj(-72*u,py,-72*u),proj(72*u,py,-72*u),proj(72*u,py,72*u),proj(-72*u,py,72*u)],'#34d3992e','#34d399cc',1.6);
    }
    var draw = function(list, col){
      list.forEach(function(p){
        var r2 = p[0]*p[0]+p[1]*p[1];
        var y = (46 - r2*96*alpha)*u;
        var sp = proj(p[0]*68*u, y, p[1]*68*u);
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 4.8*u, 0, Math.PI*2);
        ctx.fillStyle=col; ctx.fill(); ctx.strokeStyle='#fff8'; ctx.lineWidth=1; ctx.stroke();
      });
    };
    draw(outer, '#fb923cdd');
    draw(inner, '#38bdf8ee');
  }

  E3.make3D('canvas-p061-hero', {yaw:0.55, pitch:0.32, orbit:0.20, cy:0.58, render:function(ctx,st,proj,u){
    var a = 0.55 + 0.45*Math.sin(st.time*1.1);
    renderRing(ctx, proj, u, a, true);
  }});

  var lift = 1.0;
  var cP = E3.make3D('canvas-poly-3d', {yaw:0.52, pitch:0.30, orbit:0.08, cy:0.58, render:function(ctx,st,proj,u){
    renderRing(ctx, proj, u, lift, true);
    var lp = proj(0, -56*u, 0);
    E3.label3(ctx, lift<0.15?'2D Flat: Inseparable!':'z = x² + y² Lifts Outer Ring!', lp.x, lp.y, lift<0.15?'#fda4af':'#6ee7b7', 9.2);
  }});
  var sl = document.getElementById('liftSl');
  if(sl) sl.oninput = function(){
    lift = (+sl.value)/100;
    (document.getElementById('liftLbl')||{}).textContent= sl.value + '% (' + (lift<0.2?'2D Flat':lift<0.6?'Lifting…':'3D Separable!') + ')';
    var acc = lift < 0.2 ? 50 : Math.min(100, Math.round(50 + lift*50));
    (document.getElementById('polyAcc')||{}).textContent= 'Linear Plane Accuracy: ' + acc + '%' + (acc===100?' (Clean Slice!)':'');
    cP.redraw(); C.award('explorer');
  };

  /* Feature Ablation */
  var FAB = {
    raw:   ['CV R² = 0.72 · Train R² = 0.74 (Baseline)', 'Just raw sqft, bedrooms & raw city name.'],
    ratio: ['CV R² = 0.81 · Train R² = 0.83 (+0.09 lift!)', 'Adding price_per_sqft & beds_per_room captures housing efficiency directly!'],
    inter: ['CV R² = 0.86 · Train R² = 0.88 (+0.14 lift!)', 'Interactions (sqft × metro) & quantile age bins unlocked non-linear pricing!'],
    poly5: ['CV R² = 0.61 · Train R² = 0.99 (OVERFIT!)', '500+ polynomial terms memorized training noise — always prune with CV!']
  };
  Array.prototype.slice.call(document.querySelectorAll('[data-fab]')).forEach(function(b){
    b.onclick=function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-fab]')).forEach(function(x){x.classList.toggle('on',x===b);});
      var d=FAB[b.dataset.fab];
      document.getElementById('fabScore').textContent=d[0];
      document.getElementById('fabNote').textContent=d[1];
      C.award('explorer');
    };
  });
})();
