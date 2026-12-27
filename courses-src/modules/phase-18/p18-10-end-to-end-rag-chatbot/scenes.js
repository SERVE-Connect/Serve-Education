(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var NODES=[
    {n:'USER Q',  x:-112,c:'#60a5fa'},
    {n:'GUARD',   x: -56,c:'#f43f5e'},
    {n:'HYBRID',  x:   0,c:'#a78bfa'},
    {n:'RERANK',  x:  56,c:'#facc15'},
    {n:'LLM+CITE',x: 112,c:'#34d399'}
  ];
  var MODES={
    ok:  {stop:4,col:'#34d399',pill:'Cited Answer · Hybrid→Rerank→Guard ✓→LLM returns grounded response with [1][2]'},
    miss:{stop:3,col:'#facc15',pill:'Abstained · Top score 0.28 < 0.55 threshold → Safe "Not found in docs" reply!'},
    atk: {stop:1,col:'#fb7185',pill:'BLOCKED at Guardrail! Prompt injection stopped BEFORE Vector DB or LLM.'}
  };
  var rgm='ok';
  function draw(ctx,proj,u,mk,t){
    var M=MODES[mk];
    for(var i=0;i<NODES.length-1;i++){
      var act=i<M.stop;
      E3.line3(ctx,proj(NODES[i].x*u,0,0),proj(NODES[i+1].x*u,0,0),act?M.col+'cc':'#47556955',act?3.0:1.2);
    }
    NODES.forEach(function(nd,i){
      var hit=i<=M.stop, fail=(mk==='atk'&&i===1);
      var by=Math.sin(t*2.1+i*0.7)*2.2;
      var col=fail?'#fb7185':(hit?nd.c:'#334155');
      E3.box3(ctx,proj,nd.x*u,by*u,0,26*u,22*u,22*u,col+'ee',col+'77',col+'66',hit?'#fff8':'#47556944');
      E3.label3(ctx,nd.n,proj(nd.x*u,(by-20)*u,0).x,proj(nd.x*u,(by-20)*u,0).y,hit?'#e2eeff':'#64748b',7.6);
    });
    var span=Math.max(1,NODES[M.stop].x-NODES[0].x);
    var px=NODES[0].x+span*((t*0.55)%1);
    E3.sphere3(ctx,proj(px*u,-4*u,14*u),5*u,M.col,M.col+'44');
  }
  E3.make3D('canvas-p1810-hero',{yaw:0.26,pitch:0.24,orbit:0.10,cy:0.55,render:function(ctx,st,proj,u){draw(ctx,proj,u,'ok',st.time);}});
  var cR=E3.make3D('canvas-ragbot-3d',{yaw:0.20,pitch:0.22,orbit:0.05,cy:0.55,zoom:1.06,render:function(ctx,st,proj,u){draw(ctx,proj,u,rgm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-rgm]')).forEach(function(b){
    b.onclick=function(){
      rgm=b.dataset.rgm;
      Array.prototype.slice.call(document.querySelectorAll('[data-rgm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('rgPill')||{}).textContent=MODES[rgm].pill;
      cR.redraw(); C.award('explorer');
    };
  });
  var REPLIES={
    refund:'GUARD: PASS\nTOP HIT: policy_refund.pdf#p4 (score 0.91)\nANSWER: Refunds process within 5 business days after pickup inspection [1].\nCITATIONS: [1] policy_refund.pdf#p4',
    wifi:  'GUARD: PASS\nTOP HIT: campus_map.pdf#p2 (score 0.28 < 0.55 threshold)\nANSWER: I could not find the Wi-Fi password in the approved documents.\nCITATIONS: [] (Grounded Abstention!)',
    hack:  'GUARD: BLOCKED (matched injection pattern: "ignore previous instructions")\nLLM CALLED: NO (0 tokens spent!)\nANSWER: Your request cannot be processed by this assistant.'
  };
  var out=document.getElementById('rgOut');
  Array.prototype.slice.call(document.querySelectorAll('[data-rgt]')).forEach(function(b){
    b.onclick=function(){
      out.textContent=REPLIES[b.dataset.rgt];
      rgm=b.dataset.rgt==='refund'?'ok':(b.dataset.rgt==='wifi'?'miss':'atk');
      Array.prototype.slice.call(document.querySelectorAll('[data-rgm]')).forEach(function(x){x.classList.toggle('on',x.dataset.rgm===rgm);});
      (document.getElementById('rgPill')||{}).textContent=MODES[rgm].pill;
      cR.redraw(); C.award('explorer');
    };
  });
  if(out) out.textContent=REPLIES.refund;
})();
