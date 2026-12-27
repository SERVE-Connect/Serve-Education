(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var step=0;
  var NODES = [
    {n:'THOUGHT', x:-72, y:-22, z:0, c:'#60a5fa'},
    {n:'ACTION',  x: 0,  y:-44, z:20, c:'#facc15'},
    {n:'OBSERVE', x: 72, y:-18, z:0, c:'#c084fc'},
    {n:'ANSWER',  x: 0,  y: 36, z:-12, c:'#34d399'}
  ];
  var MSG = [
    'Thought: "I shouldn\'t guess Pune\'s SLA — I\'ll call the SQLite tool first."',
    'Action: run_tool("query_pune_sla", {"city": "Pune"})  [allowlisted ✓]',
    'Observation: {"city": "Pune", "avg_mins": 12.8} → adding 10% buffer = 14.1m',
    'Final Answer: "Pune\'s average delivery time is 12.8m (14.1m with 10% buffer)."'
  ];
  function draw(ctx, proj, u, s, t){
    var edges=[[0,1],[1,2],[2,3],[2,0]];
    edges.forEach(function(e, i){
      var A=NODES[e[0]], B=NODES[e[1]];
      var pa=proj(A.x*u,A.y*u,A.z*u), pb=proj(B.x*u,B.y*u,B.z*u);
      var act=(i===s);
      E3.line3(ctx,pa,pb,act?'#facc15ee':'#ffffff44',act?2.8:1.4);
      if(act){
        var f=(t*0.9)%1;
        ctx.beginPath(); ctx.arc(pa.x+(pb.x-pa.x)*f, pa.y+(pb.y-pa.y)*f, 4.5*u, 0, Math.PI*2);
        ctx.fillStyle='#facc15'; ctx.fill();
      }
    });
    NODES.forEach(function(nd, i){
      var active=(i===s);
      var dy=active?Math.sin(t*3)*4*u:0;
      E3.box3(ctx,proj,nd.x*u,nd.y*u+dy,nd.z*u,46*u,26*u,22*u,nd.c+(active?'ee':'66'),nd.c+'44',nd.c+'33',active?'#fff':'#fff4');
      var lp=proj(nd.x*u,nd.y*u+dy,nd.z*u+14*u);
      E3.label3(ctx,nd.n,lp.x,lp.y+3,active?'#041226':'#e2e8f0',8.4);
    });
  }
  E3.make3D('canvas-p133-hero',{yaw:0.46,pitch:0.28,orbit:0.18,cy:0.52,render:function(ctx,st,proj,u){ draw(ctx,proj,u,Math.floor(st.time)%4,st.time); }});
  var cA=E3.make3D('canvas-agent-3d',{yaw:0.40,pitch:0.24,orbit:0.06,cy:0.52,zoom:1.15,render:function(ctx,st,proj,u){ draw(ctx,proj,u,step,st.time); }});
  Array.prototype.slice.call(document.querySelectorAll('[data-ag]')).forEach(function(b){
    b.onclick=function(){
      step=+b.dataset.ag;
      Array.prototype.slice.call(document.querySelectorAll('[data-ag]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('agPill')||{}).textContent=MSG[step];
      (cA&&cA.redraw()); C.award('explorer');
    };
  });
})();
