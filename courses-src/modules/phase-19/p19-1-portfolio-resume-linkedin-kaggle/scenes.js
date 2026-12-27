(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var NODES=[
    {k:'github',   n:'GitHub',    x:  0,y:-58,z: 10,c:'#f472b6',p:'GitHub · Pin 4–6 end-to-end repos with live URLs, clean folders & green CI badges!'},
    {k:'docs',     n:'README',    x:-78,y:-18,z: 24,c:'#38bdf8',p:'Project Docs · Lead with problem, metric comparison table, architecture diagram & screenshot!'},
    {k:'blog',     n:'Tech Blog', x: 78,y:-18,z: 24,c:'#facc15',p:'Blog Writing · Write 600 words explaining ONE bug you solved or trade-off you chose!'},
    {k:'resume',   n:'Resume',    x:-64,y: 38,z:-18,c:'#34d399',p:'Resume · 1 page, ATS-clean single column, every project bullet follows XYZ with real metrics!'},
    {k:'linkedin', n:'LinkedIn',  x: 64,y: 38,z:-18,c:'#60a5fa',p:'LinkedIn · Clear headline + Featured demos + 1 build-in-public post every week!'},
    {k:'kaggle',   n:'Kaggle',    x:  0,y: 52,z: 28,c:'#a78bfa',p:'Kaggle · Publish clean storytelling EDA notebooks & join 1 tabular playground competition!'}
  ];
  var pfm='github';
  function draw(ctx,proj,u,sk,t){
    var ctr=proj(0,0,0);
    E3.sphere3(ctx,ctr,10*u,'#fff','rgba(167,139,250,0.35)');
    E3.label3(ctx,'YOU',ctr.x,ctr.y+3*u,'#0f172a',7.2);
    NODES.forEach(function(nd,i){
      var hi=(nd.k===sk);
      var sp=proj(nd.x*u,(nd.y+Math.sin(t*2+i)*2.5)*u,nd.z*u);
      E3.line3(ctx,ctr,sp,hi?nd.c+'ee':nd.c+'44',hi?2.8:1.2);
      E3.sphere3(ctx,sp,(hi?9.5:6.4)*u,hi?nd.c:nd.c+'aa',hi?nd.c+'44':null);
      E3.label3(ctx,nd.n,sp.x,sp.y-14*u,hi?'#fff':'#cbd5e1',hi?8.6:7.4);
    });
  }
  E3.make3D('canvas-p191-hero',{yaw:0.30,pitch:0.22,orbit:0.16,cy:0.52,render:function(ctx,st,proj,u){draw(ctx,proj,u,'github',st.time);}});
  var cP=E3.make3D('canvas-port-3d',{yaw:0.24,pitch:0.22,orbit:0.06,cy:0.52,zoom:1.06,render:function(ctx,st,proj,u){draw(ctx,proj,u,pfm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-pfm]')).forEach(function(b){
    b.onclick=function(){
      pfm=b.dataset.pfm;
      Array.prototype.slice.call(document.querySelectorAll('[data-pfm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      var pill=NODES.filter(function(n){return n.k===pfm;})[0].p;
      (document.getElementById('pfPill')||{}).textContent=pill;
      cP.redraw(); C.award('explorer');
    };
  });
  var px=document.getElementById('pfX'), py=document.getElementById('pfY'), pz=document.getElementById('pfZ');
  function upd(){
    if(!px) return;
    var bullet='• ' + px.value.trim() + ', ' + py.value.trim() + ', by ' + pz.value.trim() + '.';
    var ok=/\d/.test(bullet);
    document.getElementById('pfOut').textContent=bullet + '\n\nStrength Check: ' + (ok ? '✅ Strong! Contains concrete numeric proof.' : '⚠ Add a number (% lift, ms latency, or ₹ saved)!');
  }
  if(px){ px.oninput=upd; py.oninput=upd; pz.oninput=upd; upd(); }
})();
