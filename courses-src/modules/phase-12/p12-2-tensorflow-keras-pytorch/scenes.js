(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var rank='2d';
  function draw(ctx, proj, u, r){
    if(r==='2d'){
      for(var i=0;i<4;i++) for(var j=0;j<5;j++){
        E3.box3(ctx,proj,(j-2)*28*u,(i-1.5)*22*u,0,22*u,16*u,14*u,'#f87171cc','#ef444455','#dc262644','#fff6');
      }
      var lp=proj(0,-64*u,0); E3.label3(ctx,'(Batch, Features) — rank 2',lp.x,lp.y,'#fecaca',9.2);
    } else if(r==='3d'){
      var cs=['#ef4444','#22c55e','#3b82f6'];
      for(var c=0;c<3;c++){
        var z=(c-1)*34*u;
        E3.box3(ctx,proj,0,0,z,96*u,74*u,12*u,cs[c]+'aa',cs[c]+'44',cs[c]+'33','#fff8');
        var cp=proj(56*u,0,z); E3.label3(ctx,['R','G','B'][c],cp.x,cp.y,'#f8fafc',8.5);
      }
      var lp3=proj(0,-58*u,0); E3.label3(ctx,'PyTorch: (C,H,W) · Keras: (H,W,C)',lp3.x,lp3.y,'#fde68a',9.0);
    } else {
      var bcs=['#ef4444','#22c55e','#3b82f6'];
      for(var b=0;b<3;b++){
        var bx=(-76+b*76)*u;
        for(var ch=0;ch<3;ch++){
          E3.box3(ctx,proj,bx,0,(ch-1)*18*u,52*u,48*u,8*u,bcs[ch]+'99',bcs[ch]+'44',bcs[ch]+'33','#fff7');
        }
        var bp=proj(bx,40*u,0); E3.label3(ctx,'Img '+(b+1),bp.x,bp.y,'#e2e8f0',8.2);
      }
      var lp4=proj(0,-54*u,0); E3.label3(ctx,'4D Batch (B, C, H, W) → GPU parallel!',lp4.x,lp4.y,'#93c5fd',9.2);
    }
  }
  E3.make3D('canvas-p122-hero',{yaw:0.50,pitch:0.32,orbit:0.20,cy:0.54,render:function(ctx,st,proj,u){ draw(ctx,proj,u,'3d'); }});
  var cT=E3.make3D('canvas-ten-3d',{yaw:0.46,pitch:0.30,orbit:0.08,cy:0.54,zoom:1.12,render:function(ctx,st,proj,u){ draw(ctx,proj,u,rank); }});
  var TINFO={
    '2d':'Tabular 2D: (32, 10) → 32 samples × 10 engineered features',
    '3d':'RGB Image 3D: PyTorch uses channels-first (3, 224, 224); Keras uses channels-last (224, 224, 3)!',
    '4d':'Mini-batch 4D: GPU processes 32 images simultaneously in one matrix pass!'
  };
  Array.prototype.slice.call(document.querySelectorAll('[data-trk]')).forEach(function(b){
    b.onclick=function(){
      rank=b.dataset.trk;
      Array.prototype.slice.call(document.querySelectorAll('[data-trk]')).forEach(function(x){x.classList.toggle('on',x===b);});
      document.getElementById('tenPill').textContent=TINFO[rank];
      cT.redraw(); C.award('explorer');
    };
  });
})();
