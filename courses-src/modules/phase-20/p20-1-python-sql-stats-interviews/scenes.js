(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var PILL={
    py: 'Python · Focus: dict/Counter O(n), Two Sum, sliding window & clean edge-case tests!',
    sql:'SQL · Focus: DENSE_RANK ties, LEFT JOIN NULL trap, self-joins & LAG retention cohorts!',
    st: 'Stats · Focus: p-value meaning, Type I/II trade-off, A/B peeking & Simpson’s paradox!'
  };
  var BARS=[{k:'py',n:'PYTHON',x:-72,h:84,c:'#38bdf8'},{k:'sql',n:'SQL',x:0,h:92,c:'#34d399'},{k:'st',n:'STATS',x:72,h:78,c:'#c084fc'}];
  var ivm='py';
  function draw(ctx,proj,u,sk,t){
    BARS.forEach(function(b,i){
      var hi=(b.k===sk);
      var ht=b.h+Math.sin(t*2+i)*2;
      E3.box3(ctx,proj,b.x*u,(52-ht/2)*u,0,36*u,ht*u,36*u,hi?b.c+'ff':b.c+'66',hi?b.c+'bb':b.c+'44',hi?b.c+'99':b.c+'33',hi?'#fff':'#fff4');
      E3.label3(ctx,b.n,proj(b.x*u,68*u,0).x,proj(b.x*u,68*u,0).y,hi?'#fff':'#94a3b8',8.2);
    });
  }
  E3.make3D('canvas-p201-hero',{yaw:0.40,pitch:0.24,orbit:0.14,cy:0.55,render:function(ctx,st,proj,u){draw(ctx,proj,u,'sql',st.time);}});
  var cI=E3.make3D('canvas-iv1-3d',{yaw:0.34,pitch:0.22,orbit:0.06,cy:0.55,zoom:1.06,render:function(ctx,st,proj,u){draw(ctx,proj,u,ivm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-ivm]')).forEach(function(b){
    b.onclick=function(){
      ivm=b.dataset.ivm;
      Array.prototype.slice.call(document.querySelectorAll('[data-ivm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('ivPill')||{}).textContent=PILL[ivm];
      cI.redraw(); C.award('explorer');
    };
  });
  var CARDS=[
    ['SQL · NOT IN + NULL trap','Q: Why can WHERE id NOT IN (SELECT mgr_id FROM t) return 0 rows?\n\nA: If even ONE NULL exists inside the subquery, x NOT IN (1, NULL) evaluates to UNKNOWN — use NOT EXISTS or LEFT JOIN ... IS NULL!'],
    ['STATS · What is a p-value?','Q: Does p = 0.03 mean a 97% chance your hypothesis is true?\n\nA: NO! It means: assuming H0 (no effect) is true, there is a 3% chance of seeing data at least this extreme!'],
    ['STATS · A/B Testing Peeking','Q: Why is stopping an A/B test on Day 2 when p < 0.05 dangerous?\n\nA: Repeated peeking inflates false positives from 5% to 20–30%! Pre-register sample size & run full cycle!'],
    ['PYTHON · Mutable default arg','Q: Why is def add(x, buf=[]): dangerous in Python?\n\nA: The default list is shared across calls! Always write buf=None and set buf = [] inside.'],
    ['STATS · Simpson’s Paradox','Q: Conversion wins in mobile AND desktop separately — yet loses overall! How?\n\nA: Traffic mix shifted (e.g., variant B got mostly harder-converting mobile traffic). Stratify!']
  ];
  var ci=0, revealed=false;
  var fdOut=document.getElementById('fdOut'), fdIdx=document.getElementById('fdIdx');
  function showCard(){
    if(!fdOut) return;
    fdIdx.textContent='Card '+(ci+1)+' / '+CARDS.length;
    fdOut.textContent=CARDS[ci][0]+'\n'+ (revealed ? CARDS[ci][1] : CARDS[ci][1].split('\n\n')[0]+'\n\n[Click "Reveal Model Answer" to check!]');
  }
  if(fdOut){
    document.getElementById('fdNext').onclick=function(){ ci=(ci+1)%CARDS.length; revealed=false; showCard(); C.award('explorer'); };
    document.getElementById('fdShow').onclick=function(){ revealed=true; showCard(); C.award('explorer'); };
    showCard();
  }
})();
