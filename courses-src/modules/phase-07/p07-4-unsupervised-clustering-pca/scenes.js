(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var PTS = [
    [-58,-22,12,0],[-48,-10,-5,0],[-64,-6,18,0],[-44,-28,15,0],
    [52,-18,-12,1],[62,-6,8,1],[44,-24,6,1],[58,2,-18,1],
    [0,38,18,2],[12,28,28,2],[-12,44,6,2],[4,30,-4,2],
    [-82,42,-36,-1],[84,-46,38,-1] // noise points!
  ];
  var CENTROIDS = {
    km0: [[-10,-36,0],[10,0,10],[0,10,-15]],
    km1: [[-38,-22,6],[36,-16,-4],[2,28,10]],
    km2: [[-54,-16,10],[54,-12,-4],[1,35,12]]
  };
  var COLS = ['#60a5fa','#34d399','#c084fc'];
  var mode='km0';

  function draw(ctx, proj, u, m, t){
    var isDb = (m==='db');
    PTS.forEach(function(p){
      var isNoise = (p[3]===-1);
      var col = isDb && isNoise ? '#64748b' : (isNoise ? '#fb7185' : COLS[p[3]]);
      var sp = proj(p[0]*u, (p[1]+Math.sin(t*2)*1.5)*u, p[2]*u);
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 5.2*u, 0, Math.PI*2);
      ctx.fillStyle=col; ctx.fill(); ctx.strokeStyle='#fff7'; ctx.lineWidth=1; ctx.stroke();
      if(isDb && isNoise) E3.label3(ctx,'-1 noise',sp.x,sp.y-10*u,'#94a3b8',7.8);
    });
    if(!isDb){
      var cs = CENTROIDS[m];
      cs.forEach(function(c, ci){
        var sp = proj(c[0]*u, c[1]*u, c[2]*u);
        E3.box3(ctx,proj,c[0]*u,c[1]*u,c[2]*u,14*u,14*u,14*u,'#facc15ee','#eab30888','#ca8a0488','#fff');
        E3.label3(ctx,'C'+(ci+1),sp.x,sp.y-14*u,'#fde047',8.5);
      });
    }
  }

  E3.make3D('canvas-p074-hero',{yaw:0.50,pitch:0.32,orbit:0.20,cy:0.54,render:function(ctx,st,proj,u){ draw(ctx,proj,u,'km2',st.time); }});
  var cC=E3.make3D('canvas-clus-3d',{yaw:0.46,pitch:0.32,orbit:0.08,cy:0.54,zoom:1.15,render:function(ctx,st,proj,u){ draw(ctx,proj,u,mode,st.time); }});
  var MINFO={
    km0:'Iter 0: 3 random gold centroids dropped — notice they sit far from real cluster centers!',
    km1:'Iter 1: Assign nearest points → recompute cluster means → centroids march closer!',
    km2:'Iter 2: Converged! Centroids lock onto cluster hearts (still pulled slightly by red outliers).',
    db:'DBSCAN: Dense islands colored cleanly, and isolated outliers automatically tagged -1 (noise)!'
  };
  Array.prototype.slice.call(document.querySelectorAll('[data-cl]')).forEach(function(b){
    b.onclick=function(){
      mode=b.dataset.cl;
      Array.prototype.slice.call(document.querySelectorAll('[data-cl]')).forEach(function(x){x.classList.toggle('on',x===b);});
      document.getElementById('clPill').textContent=MINFO[mode];
      cC.redraw(); C.award('explorer');
    };
  });
})();
