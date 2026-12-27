(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  function loss(x, z){ return 0.12 + 0.9*Math.pow(x-0.32,2) + 0.08*Math.pow(z+0.2,2); }
  var GRID=[[-0.7,-0.7],[0,-0.7],[0.7,-0.7],[-0.7,0],[0,0],[0.7,0],[-0.7,0.7],[0,0.7],[0.7,0.7]];
  var RAND=[[-0.82,0.55],[-0.55,-0.32],[-0.21,0.72],[0.08,-0.65],[0.30,-0.18],[0.45,0.42],[0.64,-0.51],[0.80,0.12],[-0.38,0.10]];
  var sMode='grid';

  function drawSurf(ctx, proj, u, m){
    var N=8;
    for(var ix=0; ix<N; ix++){
      for(var iz=0; iz<N; iz++){
        var x0=-1+ix*2/N, x1=-1+(ix+1)*2/N, z0=-1+iz*2/N, z1=-1+(iz+1)*2/N;
        var Y=function(x,z){ return (48 - loss(x,z)*78)*u; };
        E3.poly3(ctx,[proj(x0*78*u,Y(x0,z0),z0*68*u),proj(x1*78*u,Y(x1,z0),z0*68*u),proj(x1*78*u,Y(x1,z1),z1*68*u),proj(x0*78*u,Y(x0,z1),z1*68*u)],'rgba(34,211,238,0.20)','#22d3ee44',0.8);
      }
    }
    var pts = m==='grid' ? GRID : RAND;
    pts.forEach(function(p, i){
      var y=(48 - loss(p[0],p[1])*78 - 6)*u;
      var best = (m==='rand' && i===4) || (m==='grid' && i===4);
      var sp=proj(p[0]*78*u, y, p[1]*68*u);
      ctx.beginPath(); ctx.arc(sp.x,sp.y,(best?7.5:5.0)*u,0,Math.PI*2);
      ctx.fillStyle = best ? '#34d399' : (m==='grid' ? '#fb7185' : '#facc15');
      ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.2; ctx.stroke();
    });
  }

  E3.make3D('canvas-p082-hero',{yaw:0.55,pitch:0.34,orbit:0.18,cy:0.56,render:function(ctx,st,proj,u){ drawSurf(ctx,proj,u,'rand'); }});
  var cS=E3.make3D('canvas-cv-3d',{yaw:0.48,pitch:0.34,orbit:0.08,cy:0.58,zoom:1.15,render:function(ctx,st,proj,u){ drawSurf(ctx,proj,u,sMode); }});
  Array.prototype.slice.call(document.querySelectorAll('[data-srch]')).forEach(function(b){
    b.onclick=function(){
      sMode=b.dataset.srch;
      Array.prototype.slice.call(document.querySelectorAll('[data-srch]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('srchPill')||{}).textContent= sMode==='grid'
        ? 'Grid Search: Best Val Loss = 0.21 (tested only 3 values along critical X axis!)'
        : 'Random Search: Best Val Loss = 0.12 (nailed the narrow optimum valley in 9 fits!)';
      cS.redraw(); C.award('explorer');
    };
  });

  function drawFold(k){
    var h='';
    for(var i=0;i<5;i++){
      var v=(i===k);
      h+='<div style="flex:1;padding:12px 6px;border-radius:10px;text-align:center;font-weight:700;font-size:.82rem;background:'+(v?'#f59e0b':'#1e293b')+';color:'+(v?'#041226':'#e2e8f0')+';border:1px solid '+(v?'#fcd34d':'#334155')+'">'+(v?'VAL':'TRAIN')+'<br>Fold '+(i+1)+'</div>';
    }
    document.getElementById('foldBar').innerHTML=h;
  }
  drawFold(0);
  Array.prototype.slice.call(document.querySelectorAll('[data-fold]')).forEach(function(b){
    b.onclick=function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-fold]')).forEach(function(x){x.classList.toggle('on',x===b);});
      drawFold(+b.dataset.fold); C.award('explorer');
    };
  });
})();
