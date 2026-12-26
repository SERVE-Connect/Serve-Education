(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var manualStep = -1;
  function drawConv(ctx, proj, u, step){
    var kr = Math.floor(step / 3), kc = step % 3;
    for(var r=0; r<5; r++){
      for(var c=0; c<5; c++){
        var inK = (r>=kr && r<kr+3 && c>=kc && c<kc+3);
        var x = (-94 + c*24)*u, y = (-44 + r*22)*u;
        E3.box3(ctx,proj,x,y,0,19*u,17*u,12*u,inK?'#facc15dd':'#38bdf877',inK?'#eab30855':'#0284c733',inK?'#ca8a0444':'#0369a122',inK?'#fff':'#fff4');
      }
    }
    for(var or=0; or<3; or++){
      for(var oc=0; oc<3; oc++){
        var act = (or===kr && oc===kc);
        var ox = (54 + oc*26)*u, oy = (-22 + or*22)*u;
        E3.box3(ctx,proj,ox,oy,18*u,20*u,18*u,14*u,act?'#34d399ee':'#47556966',act?'#10b98166':'#33415533',act?'#05966944':'#1e293b22',act?'#fff':'#fff3');
      }
    }
    var src=proj((-94+(kc+1)*24)*u,(-44+(kr+1)*22)*u,8*u);
    var dst=proj((54+kc*26)*u,(-22+kr*22)*u,18*u);
    E3.line3(ctx,src,dst,'#facc15dd',2.0);
    E3.label3(ctx,'Input 5×5',proj(-46*u,-66*u,0).x,proj(-46*u,-66*u,0).y,'#93c5fd',8.6);
    E3.label3(ctx,'Output 3×3',proj(80*u,-52*u,18*u).x,proj(80*u,-52*u,18*u).y,'#6ee7b7',8.6);
  }
  E3.make3D('canvas-p123-hero',{yaw:0.42,pitch:0.26,orbit:0.12,cy:0.54,render:function(ctx,st,proj,u){ drawConv(ctx,proj,u,Math.floor(st.time*1.2)%9); }});
  var cC=E3.make3D('canvas-cnn-3d',{yaw:0.34,pitch:0.24,orbit:0.04,cy:0.54,zoom:1.12,render:function(ctx,st,proj,u){
    var s = manualStep>=0 ? manualStep : (Math.floor(st.time*1.1)%9);
    drawConv(ctx,proj,u,s);
  }});
  var sl=document.getElementById('convStep');
  if(sl) sl.oninput=function(){
    manualStep=+sl.value;
    document.getElementById('convLbl').textContent='Row '+Math.floor(manualStep/3)+', Col '+(manualStep%3)+' (manual)';
    cC.redraw(); C.award('explorer');
  };

  var GATES={
    forget:['Forget Gate — fₜ = σ(W_f · [hₜ₋₁, xₜ] + b_f)','Decides what OLD memory to erase from the Cell State highway cₜ (e.g. when a new sentence topic begins, drop the old subject gender!).'],
    input: ['Input Gate — iₜ = σ(…) ⊙ tanh(…)','Decides which NEW facts from the current token xₜ deserve to be written onto the Cell State cₜ.'],
    output:['Output Gate — oₜ = σ(…) ⊙ tanh(cₜ)','Filters what slice of long-term memory gets exposed as the current hidden prediction hₜ!']
  };
  function showG(k){ document.getElementById('gateCard').innerHTML='<b>'+GATES[k][0]+'</b><p class="note" style="margin-top:6px">'+GATES[k][1]+'</p>'; }
  showG('forget');
  Array.prototype.slice.call(document.querySelectorAll('[data-gate]')).forEach(function(b){
    b.onclick=function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-gate]')).forEach(function(x){x.classList.toggle('on',x===b);});
      showG(b.dataset.gate); C.award('explorer');
    };
  });
})();
