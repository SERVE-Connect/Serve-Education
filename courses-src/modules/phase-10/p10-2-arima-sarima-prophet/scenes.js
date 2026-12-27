(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var HIST = [32,26,28,18,12,16,6,0];
  var hz = 6;
  function draw(ctx, proj, u, h){
    for(var i=0;i<HIST.length-1;i++){
      var x0=(-116+i*16)*u, x1=(-116+(i+1)*16)*u;
      E3.line3(ctx,proj(x0,HIST[i]*u,0),proj(x1,HIST[i+1]*u,0),'#60a5faff',2.8);
    }
    var lastX=-116+(HIST.length-1)*16, lastY=0;
    for(var s=1;s<=h;s++){
      var px=(lastX+s*16)*u, py=(lastY - s*3.8 + Math.sin(s*1.2)*4)*u;
      var px0=(lastX+(s-1)*16)*u, py0=(s===1?lastY:(lastY-(s-1)*3.8+Math.sin((s-1)*1.2)*4))*u;
      var w0=(s===1?0:Math.sqrt(s-1)*11)*u, w1=Math.sqrt(s)*11*u;
      E3.poly3(ctx,[proj(px0,py0-w0,0),proj(px,py-w1,0),proj(px,py+w1,0),proj(px0,py0+w0,0)],'rgba(129,140,248,0.28)','#818cf888',0.8);
      E3.line3(ctx,proj(px0,py0,0),proj(px,py,0),'#34d399ee',2.8);
      var sp=proj(px,py,0);
      ctx.beginPath(); ctx.arc(sp.x,sp.y,3.8*u,0,Math.PI*2); ctx.fillStyle='#34d399'; ctx.fill();
    }
    E3.line3(ctx,proj(lastX*u,-58*u,0),proj(lastX*u,58*u,0),'#facc15aa',1.4);
    var lp=proj(lastX*u,-66*u,0); E3.label3(ctx,'TODAY',lp.x,lp.y,'#fde047',8.4);
  }
  E3.make3D('canvas-p102-hero',{yaw:0.38,pitch:0.24,orbit:0.16,cy:0.56,render:function(ctx,st,proj,u){ draw(ctx,proj,u,6); }});
  var cF=E3.make3D('canvas-fc-3d',{yaw:0.30,pitch:0.20,orbit:0.05,cy:0.58,zoom:1.15,render:function(ctx,st,proj,u){ draw(ctx,proj,u,hz); }});
  var sl=document.getElementById('fcH');
  if(sl) sl.oninput=function(){
    hz=+sl.value;
    (document.getElementById('fcHLbl')||{}).textContent=hz+(hz===1?' step ahead':' steps ahead');
    (document.getElementById('fcPill')||{}).textContent='95% Band Width at step +'+hz+': ±'+(12*Math.sqrt(hz)).toFixed(1)+' units (uncertainty grows ~√h!)';
    (cF&&cF.redraw()); C.award('explorer');
  };
})();
