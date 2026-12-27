(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* Hero: Floating filter ring removing red outlier cube */
  E3.make3D('canvas-p051-hero', {yaw:0.46, pitch:0.32, orbit:0.20, cy:0.54, render:function(ctx,st,proj,u){
    var vals=[14,16,15,18,17,19,16,48];
    vals.forEach(function(v,i){
      var x=(-84+i*24)*u, h=v*1.8*u;
      var bad=i===7;
      var col=bad?'#fb7185':'#34d399';
      var dy=bad?Math.sin(st.time*3)*4*u:0;
      E3.box3(ctx,proj,x,48*u-h/2+dy,0,16*u,h,16*u,col+'dd',col+'55',col+'44',bad?'#fff':'#fff5');
    });
    /* Fence line */
    E3.line3(ctx,proj(-100*u,-6*u,0),proj(100*u,-6*u,0),'#ffbe55dd',2.2);
    var lp=proj(0,-16*u,0); E3.label3(ctx,'IQR upper fence (29m)',lp.x,lp.y,'#fde68a',9.0);
  }});

  /* 3D Outlier Shift */
  var oMode = 'raw';
  var BASE = [10,12,13,14,15,16,17,18,21,25];
  function getVals(){
    if(oMode==='raw') return BASE.concat([48]);
    if(oMode==='clip') return BASE.concat([29]);
    return BASE.slice();
  }
  function stats(a){
    var s=a.slice().sort(function(x,y){return x-y;});
    var m=s.reduce(function(p,c){return p+c;},0)/s.length;
    var md=s.length%2?s[s.length>>1]:(s[(s.length>>1)-1]+s[s.length>>1])/2;
    return {mean:m, med:md, rng:s[s.length-1]-s[0]};
  }
  var cO = E3.make3D('canvas-out-3d', {yaw:0.40, pitch:0.28, orbit:0.06, cy:0.58, render:function(ctx,st,proj,u){
    var vals = getVals(), stt = stats(vals);
    vals.forEach(function(v,i){
      var x = (-110 + i*22)*u, h = v*1.9*u;
      var out = (oMode!=='drop' && i===vals.length-1);
      var col = out ? (oMode==='clip'?'#ffbe55':'#fb7185') : '#60a5fa';
      E3.box3(ctx,proj,x,52*u-h/2,0,15*u,h,18*u,col+'dd',col+'55',col+'44',out?'#fff':'#fff5');
      if(out || i===0){ var p=proj(x,52*u-h-9*u,0); E3.label3(ctx,v+'m',p.x,p.y,'#f8fafc',8.0); }
    });
    // Mean & Median bars side-by-side at back
    var mh=stt.mean*1.9*u, mdh=stt.med*1.9*u;
    E3.box3(ctx,proj,-40*u,52*u-mh/2,-42*u,28*u,mh,20*u,'#a78bfadd','#7c3aed55','#6d28d944','#fff');
    E3.box3(ctx,proj,20*u,52*u-mdh/2,-42*u,28*u,mdh,20*u,'#34d399dd','#10b98155','#05966944','#fff');
    var pm=proj(-40*u,52*u-mh-10*u,-42*u), pmd=proj(20*u,52*u-mdh-10*u,-42*u);
    E3.label3(ctx,'Mean '+stt.mean.toFixed(1),pm.x,pm.y,'#ddd6fe',8.6);
    E3.label3(ctx,'Med '+stt.med.toFixed(1),pmd.x,pmd.y,'#6ee7b7',8.6);
  }});
  function updO(){
    var stt=stats(getVals());
    (document.getElementById('outStats')||{}).textContent= 'Mean = '+stt.mean.toFixed(1)+' min · Median = '+stt.med.toFixed(1)+' min · Range = '+stt.rng+'m';
    (document.getElementById('outTip')||{}).textContent= oMode==='raw' ? '48m storm outlier drags Mean well above Median!' : (oMode==='clip' ? 'Winsorized to 29m fence — preserves row count while taming pull.' : 'Outlier row dropped — Mean converges right toward Median!');
  }
  updO();
  Array.prototype.slice.call(document.querySelectorAll('[data-omode]')).forEach(function(b){
    b.onclick=function(){
      oMode=b.dataset.omode;
      Array.prototype.slice.call(document.querySelectorAll('[data-omode]')).forEach(function(x){x.classList.toggle('on',x===b);});
      updO(); cO.redraw(); C.award('explorer');
    };
  });

  /* Schema Validation Runner */
  var valBtn=document.getElementById('runValBtn');
  if(valBtn) valBtn.onclick=function(){
    var rows=[
      ['price NOT NULL','FAIL','1 missing (Order #4)'],
      ['0 < price <= 10000','FAIL','1 extreme outlier (Order #17: ₹99,999)'],
      ['1.0 <= rating <= 5.0','FAIL','2 missing ratings (#3, #12)'],
      ['city canonical Title Case','FAIL','3 messy entries ("  pune ", "BENGALURU", "mumbai")'],
      ['No duplicate composite keys','FAIL','1 duplicate (Order #16 mirrors #1)'],
      ['mins > 0 & integer','PASS','18/18 valid positive integers (max=48m)']
    ];
    document.getElementById('valOut').innerHTML='<table><thead><tr><th>Contract Rule</th><th>Status</th><th>Detail</th></tr></thead><tbody>'+
      rows.map(function(r){ return '<tr><td><b>'+r[0]+'</b></td><td style="color:'+(r[1]==='PASS'?'#34d399':'#fb7185')+'"><b>'+r[1]+'</b></td><td>'+r[2]+'</td></tr>'; }).join('')+'</tbody></table>';
    C.award('explorer');
  };
})();
