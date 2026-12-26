(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  function drawSVM(ctx, proj, u, mode, t){
    if(mode==='linear'){
      E3.poly3(ctx,[proj(0,-66*u,-66*u),proj(0,66*u,-66*u),proj(0,66*u,66*u),proj(0,-66*u,66*u)],'#e879f930','#e879f9ee',2.0);
      E3.poly3(ctx,[proj(-24*u,-62*u,-62*u),proj(-24*u,62*u,-62*u),proj(-24*u,62*u,62*u),proj(-24*u,-62*u,62*u)],'#ffffff0a','#60a5fa88',1.2);
      E3.poly3(ctx,[proj(24*u,-62*u,-62*u),proj(24*u,62*u,-62*u),proj(24*u,62*u,62*u),proj(24*u,-62*u,62*u)],'#ffffff0a','#34d39988',1.2);
      var pts=[[-24,-22,20,0,1],[-24,25,-18,0,1],[-58,-12,-28,0,0],[-68,18,22,0,0],[-52,32,0,0,0],[24,-18,-18,1,1],[24,24,22,1,1],[62,-10,20,1,0],[70,22,-15,1,0],[50,-32,10,1,0]];
      pts.forEach(function(p){
        var sp=proj(p[0]*u,(p[1]+Math.sin(t*2)*1.5)*u,p[2]*u);
        ctx.beginPath(); ctx.arc(sp.x,sp.y,(p[4]?7.4:5.0)*u,0,Math.PI*2);
        ctx.fillStyle=p[3]?'#34d399':'#60a5fa'; ctx.fill();
        ctx.strokeStyle=p[4]?'#facc15':'#fff6'; ctx.lineWidth=p[4]?2.6:1; ctx.stroke();
      });
    } else {
      E3.poly3(ctx,[proj(-80*u,4*u,-70*u),proj(80*u,4*u,-70*u),proj(80*u,4*u,70*u),proj(-80*u,4*u,70*u)],'#e879f92e','#e879f9ee',1.8);
      for(var i=0;i<16;i++){
        var a=i*Math.PI*2/16, inn=(i%2===0), r=inn?28:68;
        var y=inn?-26:34;
        var sp=proj(Math.cos(a)*r*u,y*u,Math.sin(a)*r*u);
        ctx.beginPath(); ctx.arc(sp.x,sp.y,5.4*u,0,Math.PI*2);
        ctx.fillStyle=inn?'#34d399':'#fb7185'; ctx.fill();
        ctx.strokeStyle='#fff8'; ctx.lineWidth=1; ctx.stroke();
      }
      var lp=proj(0,-58*u,0); E3.label3(ctx,'RBF Kernel lifts inner cluster cleanly above plane!',lp.x,lp.y,'#f5d0fe',9.4);
    }
  }

  E3.make3D('canvas-p073-hero',{yaw:0.55,pitch:0.32,orbit:0.20,cy:0.54,render:function(ctx,st,proj,u){ drawSVM(ctx,proj,u,'linear',st.time); }});
  var svmMode='linear';
  var cS=E3.make3D('canvas-svm-3d',{yaw:0.46,pitch:0.34,orbit:0.08,cy:0.54,zoom:1.15,render:function(ctx,st,proj,u){ drawSVM(ctx,proj,u,svmMode,st.time); }});
  Array.prototype.slice.call(document.querySelectorAll('[data-svm]')).forEach(function(b){
    b.onclick=function(){
      svmMode=b.dataset.svm;
      Array.prototype.slice.call(document.querySelectorAll('[data-svm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      document.getElementById('svmPill').textContent = svmMode==='linear'
        ? 'Linear SVM: Gold-ringed Support Vectors prop up the widest margin!'
        : 'RBF Kernel: Implicit 3D similarity separates non-linear rings without writing polynomial features!';
      cS.redraw(); C.award('explorer');
    };
  });

  var kSl=document.getElementById('knnK');
  if(kSl) kSl.oninput=function(){
    var k=+kSl.value;
    document.getElementById('knnKLbl').textContent='k = '+k;
    document.getElementById('knnNote').textContent = k<=3 ? 'k = '+k+': Jagged boundary — sensitive to single noisy labels (Overfit / High Variance)!' : (k>=17 ? 'k = '+k+': Super smooth boundary — may blur small local clusters (Underfit / High Bias)!' : 'k = '+k+': Balanced neighborhood voting (odd k avoids binary ties!).');
  };
})();
