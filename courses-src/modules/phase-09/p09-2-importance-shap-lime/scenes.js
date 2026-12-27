(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var APPS = {
    ok: {
      lbl: '50% Base + 24% CIBIL + 14% Income + 8% Tenure − 10% EMI = 86%',
      bars: [['Base',50,50,'#60a5fa'],['+CIBIL',24,74,'#34d399'],['+Income',14,88,'#34d399'],['+Tenure',8,96,'#34d399'],['−EMI',-10,86,'#fb7185'],['Final',86,86,'#facc15']]
    },
    rej: {
      lbl: '50% Base − 22% CIBIL − 16% High DTI + 12% Stable Job = 24%',
      bars: [['Base',50,50,'#60a5fa'],['−CIBIL',-22,28,'#fb7185'],['−DTI',-16,12,'#fb7185'],['+Job',12,24,'#34d399'],['−Late',0,24,'#64748b'],['Final',24,24,'#facc15']]
    }
  };
  var cur='ok';
  function draw(ctx, proj, u, key){
    var bars = APPS[key].bars;
    bars.forEach(function(b, i){
      var x=(-95+i*38)*u, val=b[1], endY=b[2], col=b[3];
      var isTot = (i===0 || i===bars.length-1);
      var bot = isTot ? 0 : (endY - val);
      var top = isTot ? endY : endY;
      var yLow = 50 - Math.min(bot, top)*0.95, yHigh = 50 - Math.max(bot, top)*0.95;
      var h = Math.max(8, (yLow - yHigh))*u;
      E3.box3(ctx,proj,x,(yLow+yHigh)/2*u,0,26*u,h,22*u,col+'dd',col+'55',col+'44','#fff8');
      var tp=proj(x,yHigh*u-10*u,0), bp=proj(x,64*u,12*u);
      E3.label3(ctx,isTot?(val+'%'):((val>0?'+':'')+val+'%'),tp.x,tp.y,'#f8fafc',8.2);
      E3.label3(ctx,b[0],bp.x,bp.y,col,8.0);
    });
  }
  E3.make3D('canvas-p092-hero',{yaw:0.46,pitch:0.30,orbit:0.16,cy:0.56,render:function(ctx,st,proj,u){ draw(ctx,proj,u,'ok'); }});
  var cS=E3.make3D('canvas-shap-3d',{yaw:0.38,pitch:0.28,orbit:0.06,cy:0.56,zoom:1.15,render:function(ctx,st,proj,u){ draw(ctx,proj,u,cur); }});
  Array.prototype.slice.call(document.querySelectorAll('[data-app]')).forEach(function(b){
    b.onclick=function(){
      cur=b.dataset.app;
      Array.prototype.slice.call(document.querySelectorAll('[data-app]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('shapPill')||{}).textContent=APPS[cur].lbl;
      (cS&&cS.redraw()); C.award('explorer');
    };
  });
})();
