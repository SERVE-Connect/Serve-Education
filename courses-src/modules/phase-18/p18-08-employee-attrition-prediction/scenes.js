(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var BARS=[
    {x:-66,z:-24,h:31,lbl:'OT + LOW SAT',c:'#fb7185',ot:true},
    {x:-22,z:-24,h:19,lbl:'OT + MID SAT',c:'#f59e0b',ot:true},
    {x: 22,z:-24,h:12,lbl:'OT + HI SAT', c:'#facc15',ot:true},
    {x:-66,z: 24,h:16,lbl:'NO OT LOW',   c:'#f59e0b',ot:false},
    {x:-22,z: 24,h: 9,lbl:'NO OT MID',   c:'#34d399',ot:false},
    {x: 22,z: 24,h: 6,lbl:'NO OT HI',    c:'#34d399',ot:false}
  ];
  var atm='all';
  function draw(ctx,proj,u,mk,t){
    BARS.forEach(function(b,i){
      var hi=(mk==='all')||b.ot;
      var ht=b.h*2.4+Math.sin(t*1.8+i)*1.2;
      E3.box3(ctx,proj,(b.x+20)*u,(54-ht/2)*u,b.z*u,26*u,ht*u,24*u,hi?b.c+'ee':b.c+'33',hi?b.c+'88':b.c+'22',hi?b.c+'66':b.c+'22','#fff6');
      if(hi){
        E3.label3(ctx,b.h+'%',proj((b.x+20)*u,(54-ht-10)*u,b.z*u).x,proj((b.x+20)*u,(54-ht-10)*u,b.z*u).y,b.c,8.4);
      }
    });
    E3.label3(ctx,'BACK = OVERTIME YES   FRONT = NO OVERTIME',proj(0,68*u,0).x,proj(0,68*u,0).y,'#94a3b8',7.4);
  }
  E3.make3D('canvas-p188-hero',{yaw:0.42,pitch:0.28,orbit:0.14,cy:0.56,render:function(ctx,st,proj,u){draw(ctx,proj,u,'all',st.time);}});
  var cA=E3.make3D('canvas-attr-3d',{yaw:0.36,pitch:0.26,orbit:0.06,cy:0.56,zoom:1.06,render:function(ctx,st,proj,u){draw(ctx,proj,u,atm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-atm]')).forEach(function(b){
    b.onclick=function(){
      atm=b.dataset.atm;
      Array.prototype.slice.call(document.querySelectorAll('[data-atm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('atPill')||{}).textContent= atm==='ot'?'Overtime Burnout Zone: 31% risk when paired with low satisfaction!':'Overall Attrition: 16% · Overtime = Yes jumps to 31% risk!';
      cA.redraw(); C.award('explorer');
    };
  });
  var tm=document.getElementById('atTeam'), rt=document.getElementById('atRate'), sv=document.getElementById('atSave');
  function upd(){
    if(!tm) return;
    var n=+tm.value, r=+rt.value, s=+sv.value;
    document.getElementById('atTeamV').textContent=n;
    document.getElementById('atRateV').textContent=r;
    document.getElementById('atSaveV').textContent=s;
    var leavers=n*(r/100), saved=leavers*(s/100), savedLakh=saved*9.0;
    document.getElementById('atOut').textContent =
      'Expected departures / yr : ' + leavers.toFixed(1) + ' employees\n' +
      'People retained (target) : ' + saved.toFixed(1) + ' employees\n' +
      'Est. replacement savings : ₹' + savedLakh.toFixed(1) + ' Lakh / yr  (@ ₹9L avg hiring+ramp cost)';
  }
  if(tm){ tm.oninput=upd; rt.oninput=upd; sv.oninput=upd; upd(); }
})();
