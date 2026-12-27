(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;
  function sig(z){ return 1 / (1 + Math.exp(-z)); }

  function drawSigSurface(ctx, proj, u, w, tau){
    var N=10;
    for(var ix=0; ix<N; ix++){
      for(var iz=0; iz<N; iz++){
        var x0=-1+ix*2/N, x1=-1+(ix+1)*2/N;
        var z0=-1+iz*2/N, z1=-1+(iz+1)*2/N;
        var p00=sig(w*(x0+0.6*z0)*3), p10=sig(w*(x1+0.6*z0)*3), p11=sig(w*(x1+0.6*z1)*3), p01=sig(w*(x0+0.6*z1)*3);
        var avg=(p00+p10+p11+p01)/4;
        var col = avg >= tau ? 'rgba(52,211,153,0.52)' : 'rgba(251,191,36,0.45)';
        var Y=function(p){ return (48 - p*92)*u; };
        E3.poly3(ctx,[proj(x0*82*u,Y(p00),z0*74*u),proj(x1*82*u,Y(p10),z0*74*u),proj(x1*82*u,Y(p11),z1*74*u),proj(x0*82*u,Y(p01),z1*74*u)],col,'#ffffff28',0.8);
      }
    }
    var ty=(48-tau*92)*u;
    E3.poly3(ctx,[proj(-86*u,ty,-78*u),proj(86*u,ty,-78*u),proj(86*u,ty,78*u),proj(-86*u,ty,78*u)],'rgba(96,165,250,0.16)','#60a5fadd',1.6);
  }

  E3.make3D('canvas-p071-hero', {yaw:0.58, pitch:0.34, orbit:0.18, cy:0.58, render:function(ctx,st,proj,u){
    drawSigSurface(ctx, proj, u, 1.4, 0.5);
  }});

  var sw=1.2, tau=0.5;
  var cS=E3.make3D('canvas-sig-3d', {yaw:0.52, pitch:0.34, orbit:0.06, cy:0.58, zoom:1.15, render:function(ctx,st,proj,u){
    drawSigSurface(ctx, proj, u, sw, tau);
    var lp=proj(0,-58*u,0); E3.label3(ctx,'Green = Predict 1 (p ≥ '+tau.toFixed(2)+') · Amber = Predict 0',lp.x,lp.y,'#f8fafc',9.4);
  }});
  var slW=(document.getElementById('sigW')||{value:1}), slT=(document.getElementById('sigT')||{value:0});
  function upd(){
    sw=+slW.value; tau=+slT.value;
    (document.getElementById('sigWLbl')||{}).textContent=sw.toFixed(1);
    (document.getElementById('sigTLbl')||{}).textContent=tau.toFixed(2);
    (document.getElementById('sigPill')||{}).textContent= 'w = '+sw.toFixed(1)+' · Slice τ = '+tau.toFixed(2) + (tau>0.6?' (high precision, fewer false positives!)':(tau<0.4?' (high recall, catches more positives!)':' (balanced threshold!)'));
    cS.redraw(); C.award('explorer');
  }
  if(slW && slT){ slW.oninput=upd; slT.oninput=upd; }
})();
