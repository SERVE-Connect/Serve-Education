(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE; if(!E3||!C) return;

  E3.make3D('canvas-p024-hero',{yaw:0.6,pitch:0.42,orbit:0.2,cy:0.54,render:function(ctx,st,proj,u){
    var o=proj(0,0,0), ax=proj(88*u,0,0), ay=proj(0,-82*u,0), az=proj(0,0,88*u);
    E3.line3(ctx,o,ax,'#67e8f9',3); E3.line3(ctx,o,ay,'#34d399',3); E3.line3(ctx,o,az,'#fb7185',3);
    var ev=proj(70*u,-52*u,35*u);
    E3.line3(ctx,o,ev,'#ffbe55',3.2); E3.sphere3(ctx,ev,6*u,'#ffbe55','rgba(255,190,85,0.35)');
    E3.label3(ctx,'∇f',ev.x+10,ev.y,'#ffbe55',11,'left');
  }});

  /* 3D Matrix Transform Grid with Eigenvector axis */
  var aEl=document.getElementById('matA'), bEl=document.getElementById('matB'), dEl=document.getElementById('matD');
  var cMat=E3.make3D('canvas-mat-3d',{yaw:0.22,pitch:0.42,orbit:0.06,cy:0.55,render:function(ctx,st,proj,u){
    var a=+aEl.value, b=+bEl.value, d=+dEl.value, s=38*u;
    function T(x,y){ return proj((a*x+b*y)*s, 0, (d*y)*s); }
    for(var i=-3;i<=3;i++){
      E3.line3(ctx,T(i,-3),T(i,3),'rgba(103,232,249,0.35)',1.1);
      E3.line3(ctx,T(-3,i),T(3,i),'rgba(167,139,250,0.35)',1.1);
    }
    var o=T(0,0);
    // Transformed basis i-hat, j-hat
    E3.line3(ctx,o,T(1.8,0),'#67e8f9',3.2);
    E3.sphere3(ctx,T(1.8,0),4.5*u,'#67e8f9');
    E3.line3(ctx,o,T(0,1.8),'#c084fc',3.2);
    E3.sphere3(ctx,T(0,1.8),4.5*u,'#c084fc');
    // Upper triangular matrix [[a,b],[0,d]] ALWAYS has eigenvector [1, 0] with λ1 = a!
    E3.line3(ctx,T(-2.4,0),T(2.4,0),'#ffbe55',2);
    E3.label3(ctx,'eigenvector (λ₁='+a.toFixed(1)+')',T(2.2,0).x,T(2.2,0).y-10,'#ffbe55',10);
  }});
  function updMat(){
    var a=+aEl.value, b=+bEl.value, d=+dEl.value;
    document.getElementById('matAV').textContent=a.toFixed(1);
    document.getElementById('matBV').textContent=b.toFixed(1);
    document.getElementById('matDV').textContent=d.toFixed(1);
    document.getElementById('matInfo').textContent='Eigenvalues: λ₁ = '+a.toFixed(2)+', λ₂ = '+d.toFixed(2)+' · det = '+(a*d).toFixed(2);
    cMat.redraw();
  }
  [aEl,bEl,dEl].forEach(function(el){ el.addEventListener('input',function(){ updMat(); C.award('explorer'); }); });
  updMat();

  /* 3D Gradient Surface Walker */
  var gx=2.2, gy=1.8, eta=0.22;
  var cGrad=E3.make3D('canvas-grad-3d',{yaw:0.55,pitch:0.44,orbit:0.08,cy:0.62,render:function(ctx,st,proj,u){
    function f(x,y){ return x*x + 0.6*y*y; }
    function P(x,y){ return proj(x*42*u, 48*u - f(x,y)*13*u, y*42*u); }
    for(var r=-2.5;r<=2.5;r+=0.5){
      ctx.beginPath();
      for(var c=-2.5;c<=2.5;c+=0.25){ var p=P(c,r); c===-2.5?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y); }
      ctx.strokeStyle='rgba(103,232,249,0.28)'; ctx.lineWidth=1; ctx.stroke();
    }
    for(var c2=-2.5;c2<=2.5;c2+=0.5){
      ctx.beginPath();
      for(var r2=-2.5;r2<=2.5;r2+=0.25){ var p2=P(c2,r2); r2===-2.5?ctx.moveTo(p2.x,p2.y):ctx.lineTo(p2.x,p2.y); }
      ctx.strokeStyle='rgba(167,139,250,0.25)'; ctx.lineWidth=1; ctx.stroke();
    }
    E3.sphere3(ctx,P(0,0),5.5*u,'#34d399','rgba(52,211,153,0.35)');
    var cur=P(gx,gy);
    E3.sphere3(ctx,cur,7.5*u,'#ff9933','rgba(255,153,51,0.35)');
    E3.label3(ctx,'MIN (0,0)',P(0,0).x,P(0,0).y+16,'#6ee7b7',9.5);
  }});
  function updGrad(){
    var fv=gx*gx+0.6*gy*gy, dfx=2*gx, dfy=1.2*gy;
    document.getElementById('gradInfo').textContent='('+gx.toFixed(2)+', '+gy.toFixed(2)+') · f='+fv.toFixed(2)+' · ∇f=('+dfx.toFixed(2)+', '+dfy.toFixed(2)+')';
    cGrad.redraw();
  }
  document.getElementById('btnGradStep').onclick=function(){
    gx-=eta*(2*gx); gy-=eta*(1.2*gy); updGrad(); C.award('explorer');
  };
  document.getElementById('btnGradReset').onclick=function(){ gx=2.2; gy=1.8; updGrad(); };
  updGrad();

  var PG="def mat_vec(M, v):\n    return [sum(a*b for a,b in zip(row, v)) for row in M]\n\nM = [[1.5, 0.5], [0.0, 1.0]]\nprint('Transform [1, 0] (eigenvector):', mat_vec(M, [1, 0]))\nprint('Transform [0, 1]:              ', mat_vec(M, [0, 1]))\n\nx, y, lr = 2.2, 1.8, 0.2\nfor step in range(4):\n    x, y = x - lr * (2*x), y - lr * (1.2*y)\n    print(f'step {step+1}: x={x:.2f}, y={y:.2f}, f={x*x+0.6*y*y:.3f}')\n";
  var FB="Transform [1, 0] (eigenvector): [1.5, 0.0]\nTransform [0, 1]:               [0.5, 1.0]\nstep 1: x=1.32, y=1.37, f=2.865\nstep 2: x=0.79, y=1.04, f=1.275\nstep 3: x=0.48, y=0.79, f=0.600\nstep 4: x=0.29, y=0.60, f=0.297";
  var ta=document.getElementById('pgP024'); ta.value=PG; C.tabKey(ta);
  document.getElementById('pgP024Reset').onclick=function(){ ta.value=PG; document.getElementById('pgP024Out').textContent='Output appears here…'; };
  document.getElementById('pgP024Run').onclick=function(){
    var b=this, out=document.getElementById('pgP024Out'), st=document.getElementById('pgP024State');
    b.disabled=true; st.textContent='Running…';
    window.SERVE_PY.run(ta.value,'').then(function(r){ out.textContent=r.timeout?'Timed out.':(r.error?'⚠ '+window.SERVE_PY.friendlyErr(r.error):(r.out||'(no output)')); })
      .catch(function(){ out.textContent=ta.value===PG?FB+'\n\n(Offline fallback)':'Reconnect to run edited code.'; })
      .then(function(){ b.disabled=false; st.textContent=''; });
  };
})();
