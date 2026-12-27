(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var N=16, sep=1.0;
  function drawCurve(ctx, proj, u, pts, z, col, lw){
    for(var i=0;i<pts.length-1;i++){
      var x0=(-112+i*(224/(pts.length-1)))*u, x1=(-112+(i+1)*(224/(pts.length-1)))*u;
      E3.line3(ctx, proj(x0, pts[i]*u, z*u), proj(x1, pts[i+1]*u, z*u), col, lw);
    }
  }
  function draw(ctx, proj, u, s){
    var tr=[], se=[], re=[], ob=[];
    for(var i=0;i<N;i++){
      var t = 28 - i*3.0;
      var sn = Math.sin(i*1.1)*18;
      var rs = Math.sin(i*3.7)*7;
      tr.push(t); se.push(sn); re.push(rs); ob.push(t + sn*0.7 + rs*0.6);
    }
    drawCurve(ctx,proj,u,ob, -54*s, '#60a5faff', 3.0);
    drawCurve(ctx,proj,u,tr, -18*s, '#facc15ee', 2.6);
    drawCurve(ctx,proj,u,se,  18*s, '#34d399ee', 2.6);
    drawCurve(ctx,proj,u,re,  54*s, '#fb7185ee', 2.2);
    if(s > 0.3){
      E3.label3(ctx,'Observed',proj(-116*u,ob[0]*u,-54*s*u).x,proj(-116*u,ob[0]*u,-54*s*u).y-10,'#93c5fd',8.0);
      E3.label3(ctx,'Trend',proj(-116*u,tr[0]*u,-18*s*u).x,proj(-116*u,tr[0]*u,-18*s*u).y-10,'#fde047',8.0);
      E3.label3(ctx,'Season',proj(-116*u,se[0]*u,18*s*u).x,proj(-116*u,se[0]*u,18*s*u).y-10,'#6ee7b7',8.0);
      E3.label3(ctx,'Resid',proj(-116*u,re[0]*u,54*s*u).x,proj(-116*u,re[0]*u,54*s*u).y-10,'#fda4af',8.0);
    }
  }
  E3.make3D('canvas-p101-hero',{yaw:0.48,pitch:0.32,orbit:0.18,cy:0.54,render:function(ctx,st,proj,u){ draw(ctx,proj,u,0.65+0.35*Math.sin(st.time)); }});
  var cT=E3.make3D('canvas-ts-3d',{yaw:0.46,pitch:0.30,orbit:0.08,cy:0.54,zoom:1.15,render:function(ctx,st,proj,u){ draw(ctx,proj,u,sep); }});
  var sl=document.getElementById('tsExp');
  if(sl) sl.oninput=function(){
    sep=(+sl.value)/100;
    (document.getElementById('tsExpLbl')||{}).textContent=sl.value+'%'+(sep<0.2?' (Collapsed)':' (Pulled Apart!)');
    (cT&&cT.redraw()); C.award('explorer');
  };
  var ma=document.getElementById('maW');
  if(ma) ma.oninput=function(){
    var k=+ma.value;
    document.getElementById('maWLbl').textContent='k = '+k;
    document.getElementById('maOut').textContent = k===1?'k = 1: Raw noisy signal (zero smoothing).':(k===7?'k = 7: Heavy smoothing — ultra clean trend, but seasonal peaks flatten and lag!':'k = '+k+': Balanced smoothing — tames noise while preserving shape.');
  };
})();
