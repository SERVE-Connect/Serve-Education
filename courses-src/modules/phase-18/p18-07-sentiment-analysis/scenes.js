(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var TOKS=[
    {w:'awesome',    x: 82,y:-24,z: 10,c:'#34d399',neg:false},
    {w:'fast',       x: 62,y: 12,z: 24,c:'#34d399',neg:false},
    {w:'mast',       x: 70,y: -2,z:-18,c:'#34d399',neg:false},
    {w:'average',    x:  0,y: 26,z:  0,c:'#facc15',neg:false},
    {w:'okay',       x:  8,y:-20,z: 16,c:'#facc15',neg:false},
    {w:'broken',     x:-82,y:-18,z: 14,c:'#fb7185',neg:false},
    {w:'bekaar',     x:-66,y: 16,z:-16,c:'#fb7185',neg:false},
    {w:'not good',   x:-58,y:-32,z: 26,c:'#f43f5e',neg:true},
    {w:'not bad',    x: 42,y: 28,z:-10,c:'#2dd4bf',neg:true}
  ];
  var snm='all';
  function draw(ctx,proj,u,mk,t){
    E3.line3(ctx,proj(-105*u,0,0),proj(105*u,0,0),'#47556988',1.4);
    E3.label3(ctx,'← NEGATIVE',proj(-90*u,52*u,0).x,proj(-90*u,52*u,0).y,'#fda4af',7.6);
    E3.label3(ctx,'POSITIVE →',proj( 90*u,52*u,0).x,proj( 90*u,52*u,0).y,'#6ee7b7',7.6);
    TOKS.forEach(function(tk,i){
      var hi = (mk==='all') || tk.neg;
      var sp=proj(tk.x*u,(tk.y+Math.sin(t*2+i)*2)*u,tk.z*u);
      E3.sphere3(ctx,sp,(hi?6.8:3.4)*u,hi?tk.c:(tk.c+'33'),hi&&tk.neg?tk.c+'55':null);
      if(hi) E3.label3(ctx,tk.w,sp.x,sp.y-11*u,tk.neg?'#fff':'#cbd5e1',tk.neg?8.6:7.6);
    });
  }
  E3.make3D('canvas-p187-hero',{yaw:0.32,pitch:0.22,orbit:0.14,cy:0.54,render:function(ctx,st,proj,u){draw(ctx,proj,u,'all',st.time);}});
  var cN=E3.make3D('canvas-sent-3d',{yaw:0.26,pitch:0.22,orbit:0.06,cy:0.54,zoom:1.08,render:function(ctx,st,proj,u){draw(ctx,proj,u,snm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-snm]')).forEach(function(b){
    b.onclick=function(){
      snm=b.dataset.snm;
      Array.prototype.slice.call(document.querySelectorAll('[data-snm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('snPill')||{}).textContent= snm==='neg'?'Negation Flip: "not good" flips LEFT (−), "not bad" flips RIGHT (+)!' : 'Green = Positive (+weight) · Coral = Negative (−weight) · Amber = Neutral';
      cN.redraw(); C.award('explorer');
    };
  });
  var POS={good:2,great:2.5,awesome:3,fast:1.5,love:2.5,mast:2.5,worth:1.5,best:2.5};
  var NEG={bad:-2,poor:-2,broken:-3,slow:-1.5,worst:-3,bekaar:-2.5,late:-1.5,fake:-3};
  var NEGS={not:1,no:1,never:1};
  var inp=document.getElementById('snInput'), out=document.getElementById('snOut');
  function score(){
    if(!inp||!out) return;
    var words=inp.value.toLowerCase().replace(/[^a-z\s]/g,' ').split(/\s+/).filter(Boolean);
    var tot=0, hits=[];
    for(var i=0;i<words.length;i++){
      var w=words[i], inv=(i>0 && NEGS[words[i-1]]);
      var base=(POS[w]||NEG[w]||0);
      if(base!==0){
        var eff=inv?-base:base;
        tot+=eff;
        hits.push((inv?words[i-1]+' ':'')+w+' ('+(eff>0?'+':'')+eff+')');
      }
    }
    var lbl=tot>=1.0?'POSITIVE':(tot<=-1.0?'NEGATIVE':'NEUTRAL');
    out.textContent='Predicted Label : '+lbl+'  (score = '+tot.toFixed(1)+')\nMatched Signals : '+(hits.join(', ')||'none — try words like awesome, fast, not good, bekaar!');
  }
  if(inp){ document.getElementById('snBtn').onclick=function(){score();C.award('explorer');}; score(); }
})();
