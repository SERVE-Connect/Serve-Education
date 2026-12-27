(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var DOCS = [
    {n:'Refund Policy', x:-68, y:-26, z: 18, g:'refund', c:'#34d399'},
    {n:'Returns SLA',   x:-46, y:-10, z: 32, g:'refund', c:'#34d399'},
    {n:'Scholarship',   x: 62, y:-24, z:-12, g:'fees',   c:'#60a5fa'},
    {n:'Fee Waiver',    x: 78, y: -4, z: 10, g:'fees',   c:'#60a5fa'},
    {n:'SQL Window',    x:  0, y: 42, z:-34, g:'sql',    c:'#c084fc'},
    {n:'CTE Guide',     x: 24, y: 34, z:-20, g:'sql',    c:'#c084fc'}
  ];
  var QUERIES = {
    refund: {x:-56, y:-20, z:20, lbl:'Top-2 Retrieved: Refund Policy (0.94) · Returns SLA (0.89)'},
    fees:   {x: 68, y:-16, z: 0, lbl:'Top-2 Retrieved: Scholarship (0.93) · Fee Waiver (0.88)'},
    sql:    {x: 12, y: 36, z:-28,lbl:'Top-2 Retrieved: SQL Window (0.95) · CTE Guide (0.87)'}
  };
  var rq='refund';
  function draw(ctx, proj, u, qk, t){
    var Q = QUERIES[qk];
    var qp = proj(Q.x*u, Q.y*u, Q.z*u);
    DOCS.forEach(function(d, i){
      var hit = (d.g === qk);
      var sp = proj(d.x*u, (d.y+Math.sin(t*2+i)*2)*u, d.z*u);
      if(hit) E3.line3(ctx, qp, sp, '#34d399ee', 2.4);
      ctx.beginPath(); ctx.arc(sp.x,sp.y,(hit?7.0:4.6)*u,0,Math.PI*2);
      ctx.fillStyle = hit ? '#34d399' : (d.c+'66'); ctx.fill();
      ctx.strokeStyle = hit ? '#fff' : '#fff3'; ctx.lineWidth = hit?1.6:1; ctx.stroke();
      E3.label3(ctx, d.n, sp.x, sp.y-11*u, hit?'#6ee7b7':'#94a3b8', hit?8.6:7.6);
    });
    E3.box3(ctx,proj,Q.x*u,Q.y*u,Q.z*u,14*u,14*u,14*u,'#facc15ee','#eab30888','#ca8a0488','#fff');
    E3.label3(ctx,'QUERY',qp.x,qp.y+18*u,'#fde047',8.4);
  }
  E3.make3D('canvas-p132-hero',{yaw:0.46,pitch:0.28,orbit:0.18,cy:0.54,render:function(ctx,st,proj,u){ draw(ctx,proj,u,'refund',st.time); }});
  var cR=E3.make3D('canvas-rag-3d',{yaw:0.40,pitch:0.28,orbit:0.08,cy:0.54,zoom:1.12,render:function(ctx,st,proj,u){ draw(ctx,proj,u,rq,st.time); }});
  Array.prototype.slice.call(document.querySelectorAll('[data-rq]')).forEach(function(b){
    b.onclick=function(){
      rq=b.dataset.rq;
      Array.prototype.slice.call(document.querySelectorAll('[data-rq]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('ragPill')||{}).textContent=QUERIES[rq].lbl;
      (cR&&cR.redraw()); C.award('explorer');
    };
  });

  var SAMPLE = "Refunds are processed within five business days after pickup inspection is approved by our Pune operations hub for eligible items".split(' ');
  var cs=document.getElementById('chkSz'), co=document.getElementById('chkOv');
  function updC(){
    if(!cs || !co) return;
    var sz=+cs.value, ov=Math.min(+co.value, sz-1), step=sz-ov;
    document.getElementById('chkSzLbl').textContent=sz;
    document.getElementById('chkOvLbl').textContent=ov;
    var chunks=[];
    for(var i=0; i<SAMPLE.length; i+=step){
      chunks.push(SAMPLE.slice(i, i+sz).join(' '));
      if(i+sz >= SAMPLE.length) break;
    }
    document.getElementById('chkOut').innerHTML = chunks.map(function(ch, idx){
      return '<div class="card"><b>Chunk #'+(idx+1)+'</b><p class="note">'+C.esc(ch)+'</p></div>';
    }).join('');
  }
  if(cs && co){ cs.oninput=updC; co.oninput=updC; updC(); }
})();
