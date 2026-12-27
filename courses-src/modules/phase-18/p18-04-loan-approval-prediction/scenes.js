(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var CASES={
    good:{vals:[['BASE',50,0,'#60a5fa'],['CIBIL',18,50,'#34d399'],['LOW DTI',12,68,'#34d399'],['TENURE',8,80,'#34d399'],['HIST',-7,88,'#fb7185'],['FINAL',81,0,'#facc15']],pill:'Applicant A · Base 50 + CIBIL(+18) + Low DTI(+12) + Stable Job(+8) − Short Hist(−7) = 81 APPROVED'},
    bad: {vals:[['BASE',50,0,'#60a5fa'],['CIBIL',-16,50,'#fb7185'],['HIGH DTI',-14,34,'#fb7185'],['TENURE',6,20,'#34d399'],['UTIL',8,26,'#34d399'],['FINAL',34,0,'#fb7185']],pill:'Applicant B · Declined (34) · Top adverse reasons: Low CIBIL (−16), High DTI (−14)'}
  };
  var lnm='good';
  function draw(ctx,proj,u,k,t){
    var arr=CASES[k].vals;
    arr.forEach(function(b,i){
      var x = -110 + i*44;
      var h = Math.max(6, Math.abs(b[1])*1.2);
      var y0 = b[1]>=0 ? (56 - (b[2]+b[1])*1.2) : (56 - b[2]*1.2);
      var cy = y0 + h/2 + Math.sin(t*1.8+i*0.5)*1.2;
      E3.box3(ctx,proj,x*u,cy*u,0,26*u,h*u,22*u,b[3]+'ee',b[3]+'88',b[3]+'66','#fff8');
      E3.label3(ctx,(b[1]>0&&i>0&&i<5?'+':'')+b[1],proj(x*u,(y0-10)*u,0).x,proj(x*u,(y0-10)*u,0).y,b[3],8.2);
      E3.label3(ctx,b[0],proj(x*u,68*u,0).x,proj(x*u,68*u,0).y,'#cbd5e1',7.0);
    });
  }
  E3.make3D('canvas-p184-hero',{yaw:0.32,pitch:0.22,orbit:0.12,cy:0.56,render:function(ctx,st,proj,u){draw(ctx,proj,u,'good',st.time);}});
  var cL=E3.make3D('canvas-loan-3d',{yaw:0.26,pitch:0.20,orbit:0.05,cy:0.56,zoom:1.05,render:function(ctx,st,proj,u){draw(ctx,proj,u,lnm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-lnm]')).forEach(function(b){
    b.onclick=function(){
      lnm=b.dataset.lnm;
      Array.prototype.slice.call(document.querySelectorAll('[data-lnm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('lnPill')||{}).textContent=CASES[lnm].pill;
      cL.redraw(); C.award('explorer');
    };
  });
  var cb=document.getElementById('lnCibil'), inc=document.getElementById('lnInc'), emi=document.getElementById('lnEmi');
  function upd(){
    if(!cb) return;
    var c=+cb.value, i=+inc.value, e=+emi.value, dti=e/i;
    document.getElementById('lnCibilV').textContent=c;
    document.getElementById('lnIncV').textContent=i;
    document.getElementById('lnEmiV').textContent=e;
    var score = 50 + (c-700)*0.22 + (0.40-dti)*65;
    var dec = (c>=650 && dti<=0.50 && score>=58) ? 'APPROVED' : (score>=46 ? 'MANUAL UNDERWRITER REVIEW' : 'DECLINED');
    var reasons = [];
    if(c<680) reasons.push('Low CIBIL score ('+c+')');
    if(dti>0.45) reasons.push('Elevated DTI ('+(dti*100).toFixed(1)+'%)');
    document.getElementById('lnOut').textContent =
      'DTI Ratio    : ' + (dti*100).toFixed(1) + '%  (target ≤ 45%)\n' +
      'Risk Score   : ' + Math.max(0,Math.min(100,score)).toFixed(1) + ' / 100\n' +
      'Decision     : ' + dec + (reasons.length ? '\nReason Codes : ' + reasons.join(' · ') : '\nReason Codes : Strong credit & healthy EMI load!');
  }
  if(cb){ cb.oninput=upd; inc.oninput=upd; emi.oninput=upd; upd(); }
})();
