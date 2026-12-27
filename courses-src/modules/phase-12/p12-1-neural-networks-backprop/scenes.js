(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var LAYERS = [[-92,[-30,0,30],'#60a5fa'],[-30,[-42,-14,14,42],'#34d399'],[32,[-30,0,30],'#c084fc'],[92,[0],'#facc15']];
  var mode='fwd';
  function draw(ctx, proj, u, m, t){
    for(var l=0; l<LAYERS.length-1; l++){
      var A=LAYERS[l], B=LAYERS[l+1];
      A[1].forEach(function(ay){
        B[1].forEach(function(by){
          var pa=proj(A[0]*u,ay*u,0), pb=proj(B[0]*u,by*u,0);
          var fade = m==='van' ? (l===0 ? 0.12 : (l===1 ? 0.35 : 0.9)) : 0.35;
          var col = m==='fwd' ? 'rgba(56,189,248,'+fade+')' : 'rgba(251,113,133,'+fade+')';
          E3.line3(ctx, pa, pb, col, m==='van' && l===2 ? 2.2 : 1.1);
          var ph = (t*0.8 + l*0.3) % 1;
          var p = m==='fwd' ? ph : (1 - ph);
          var mx = pa.x + (pb.x-pa.x)*p, my = pa.y + (pb.y-pa.y)*p;
          if((m!=='van') || l>=1){
            ctx.beginPath(); ctx.arc(mx, my, (m==='van'&&l===1?2.0:2.8)*u, 0, Math.PI*2);
            ctx.fillStyle = m==='fwd' ? '#38bdf8' : '#fb7185'; ctx.fill();
          }
        });
      });
    }
    LAYERS.forEach(function(L){
      L[1].forEach(function(ny){
        var sp=proj(L[0]*u, ny*u, 0);
        ctx.beginPath(); ctx.arc(sp.x,sp.y,8.5*u,0,Math.PI*2);
        ctx.fillStyle=L[2]+'dd'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.4; ctx.stroke();
      });
    });
    var labels=['Input (3)','Hidden 1 (4)','Hidden 2 (3)','Out (1)'];
    LAYERS.forEach(function(L,i){
      var bp=proj(L[0]*u, 62*u, 0); E3.label3(ctx,labels[i],bp.x,bp.y,'#cbd5e1',8.0);
    });
  }
  E3.make3D('canvas-p121-hero',{yaw:0.22,pitch:0.14,orbit:0.14,cy:0.50,render:function(ctx,st,proj,u){ draw(ctx,proj,u,'fwd',st.time); }});
  var cM=E3.make3D('canvas-mlp-3d',{yaw:0.18,pitch:0.12,orbit:0.05,cy:0.50,zoom:1.1,render:function(ctx,st,proj,u){ draw(ctx,proj,u,mode,st.time); }});
  var MINFO={
    fwd:'Forward Pass (cyan): data flows left → right through weights & activations to produce ŷ!',
    bwd:'Backprop (rose): chain-rule error ∂L/∂w travels right → left so every layer updates!',
    van:'Vanishing Gradient: deep Sigmoid multiplies numbers < 0.25 repeatedly → early layers freeze near 0!'
  };
  Array.prototype.slice.call(document.querySelectorAll('[data-mlp]')).forEach(function(b){
    b.onclick=function(){
      mode=b.dataset.mlp;
      Array.prototype.slice.call(document.querySelectorAll('[data-mlp]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('mlpPill')||{}).textContent=MINFO[mode];
      (cM&&cM.redraw()); C.award('explorer');
    };
  });

  var ACTS={
    relu:['ReLU: max(0, x)','Derivative = 1 for x > 0 (NO vanishing gradient!), 0 for x ≤ 0. Default choice for hidden layers! (Watch out for Dead ReLU → use LeakyReLU.)'],
    sig: ['Sigmoid: 1 / (1 + e⁻ˣ)','Output (0, 1) — great for binary classification OUTPUT layer. Max derivative is ONLY 0.25 → stalls deep hidden stacks!'],
    tanh:['Tanh: (eˣ − e⁻ˣ) / (eˣ + e⁻ˣ)','Output (−1, 1), zero-centered (helps RNNs/LSTMs), but still saturates near ±1.'],
    gelu:['GELU: x · Φ(x)','Smooth probabilistic bend used inside GPT, BERT, Gemini & modern Vision Transformers!']
  };
  function showA(k){ document.getElementById('actCard').innerHTML='<b>'+ACTS[k][0]+'</b><p class="note" style="margin-top:6px">'+ACTS[k][1]+'</p>'; }
  showA('relu');
  Array.prototype.slice.call(document.querySelectorAll('[data-act]')).forEach(function(b){
    b.onclick=function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-act]')).forEach(function(x){x.classList.toggle('on',x===b);});
      showA(b.dataset.act); C.award('explorer');
    };
  });
})();
