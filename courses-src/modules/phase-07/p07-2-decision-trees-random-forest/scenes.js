(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  E3.make3D('canvas-p072-hero', {yaw:0.52, pitch:0.32, orbit:0.20, cy:0.56, render:function(ctx,st,proj,u){
    var nodes=[[0,-50,0,'#fb923c'],[-52,-8,14,'#34d399'],[52,-8,-10,'#60a5fa'],[-78,34,20,'#34d399'],[-26,34,20,'#fbbf24'],[26,34,-10,'#60a5fa'],[78,34,-10,'#fb7185']];
    [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]].forEach(function(e){
      E3.line3(ctx,proj(nodes[e[0]][0]*u,nodes[e[0]][1]*u,nodes[e[0]][2]*u),proj(nodes[e[1]][0]*u,nodes[e[1]][1]*u,nodes[e[1]][2]*u),'#fff8',2.0);
    });
    nodes.forEach(function(n,i){
      var dy=Math.sin(st.time*2+i)*3*u;
      E3.box3(ctx,proj,n[0]*u,n[1]*u+dy,n[2]*u,24*u,20*u,18*u,n[3]+'dd',n[3]+'55',n[3]+'44','#fff');
    });
  }});

  var depth=1;
  var DINFO={
    1:'Depth 1 → Train 71% · Val 70% (High Bias / Underfit)',
    2:'Depth 2 → Train 86% · Val 85% (Sweet Spot! Clean splits)',
    3:'Depth 3 → Train 91% · Val 87% (Rich interactions)',
    4:'Depth 10 → Train 99% · Val 74% (High Variance / OVERFIT shards!)'
  };
  var cT=E3.make3D('canvas-tree-3d',{yaw:0.50,pitch:0.36,orbit:0.08,cy:0.54,zoom:1.15,render:function(ctx,st,proj,u){
    var n = depth===1 ? 2 : (depth===2 ? 2 : (depth===3 ? 4 : 6));
    var nz = depth===1 ? 1 : (depth===2 ? 2 : (depth===3 ? 2 : 4));
    var cols=['#34d399','#fb923c','#60a5fa','#a78bfa'];
    for(var ix=0; ix<n; ix++){
      for(var iz=0; iz<nz; iz++){
        var w = 160/n, d = 120/nz;
        var cx = (-80 + w/2 + ix*w)*u, cz = (-60 + d/2 + iz*d)*u;
        var h = (26 + ((ix*5+iz*3)%4)*16)*u;
        var col = cols[(ix+iz*2)% (depth===4?4:2)];
        E3.box3(ctx,proj,cx,46*u-h/2,cz,(w-6)*u,h,(d-6)*u,col+'cc',col+'55',col+'44','#fff7');
      }
    }
  }});
  Array.prototype.slice.call(document.querySelectorAll('[data-tdepth]')).forEach(function(b){
    b.onclick=function(){
      depth=+b.dataset.tdepth;
      Array.prototype.slice.call(document.querySelectorAll('[data-tdepth]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('dtPill')||{}).textContent=DINFO[depth];
      cT.redraw(); C.award('explorer');
    };
  });

  /* Binomial majority vote approx for p=0.65 independent trees */
  var rfSl=document.getElementById('rfN');
  function majAcc(n, p){
    if(n===1) return p*100;
    var mu=n*p, sd=Math.sqrt(n*p*(1-p));
    var z=(n/2 - mu)/sd;
    // erf approx
    var t=1/(1+0.3275911*Math.abs(z)/Math.SQRT2);
    var erf=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-z*z/2);
    var cdf = z>=0 ? 0.5*(1+erf) : 0.5*(1-erf);
    return Math.min(99.9, (1-cdf)*100);
  }
  if(rfSl) rfSl.oninput=function(){
    var n=+rfSl.value;
    document.getElementById('rfNLbl').textContent = n + (n===1?' tree':' trees');
    document.getElementById('rfAcc').textContent = 'Majority-Vote Ensemble Accuracy: ~'+majAcc(n,0.65).toFixed(1)+'% (vs 65% single tree!)';
  };
})();
