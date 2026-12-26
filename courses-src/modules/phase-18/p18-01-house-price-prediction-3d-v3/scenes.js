(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var D = {
    area:[650,800,950,1100,1200,1350,1500,1650,1800,2000,2250,2500],
    bed:[1,2,2,2,2,3,3,3,3,3,4,4],
    bath:[1,1,2,2,2,2,2,3,3,3,3,4],
    age:[12,15,10,8,10,6,9,5,5,4,3,2],
    price:[24,29,36,41,45,52,58,66,75,82,95,120]
  };
  var N = D.area.length, mx=0, my=0, sxy=0, sxx=0, i;
  for(i=0;i<N;i++){ mx+=D.area[i]; my+=D.price[i]; } mx/=N; my/=N;
  for(i=0;i<N;i++){ sxy+=(D.area[i]-mx)*(D.price[i]-my); sxx+=Math.pow(D.area[i]-mx,2); }
  var M_BEST = sxy/sxx, C_BEST = my - M_BEST*mx;
  function pred(a){ return M_BEST*a + C_BEST; }
  document.getElementById('mV').textContent = M_BEST.toFixed(3);
  document.getElementById('cV').textContent = C_BEST.toFixed(2);

  /* Data table + CSV */
  var CSV = 'Area,Bedrooms,Bathrooms,Age,Price\n' + D.area.map(function(a,k){ return [a,D.bed[k],D.bath[k],D.age[k],D.price[k]].join(','); }).join('\n') + '\n';
  document.querySelector('#dataTable tbody').innerHTML = D.area.map(function(a,k){
    return '<tr><td>'+a+'</td><td>'+D.bed[k]+'</td><td>'+D.bath[k]+'</td><td>'+D.age[k]+'</td><td>'+D.price[k]+'</td></tr>';
  }).join('');
  document.getElementById('dlCsv').onclick = function(){
    var b = new Blob([CSV], { type:'text/csv' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'house_data.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };
  document.getElementById('cpCsv').onclick = function(){
    var btn = this; C.copyText(CSV).then(function(){ btn.textContent='Copied ✓'; setTimeout(function(){ btn.textContent='Copy CSV text'; }, 1500); });
  };

  /* 1. Hero 3D Wireframe House + Orbiting Feature Nodes */
  E3.make3D('canvas-hero-ml', {
    yaw: 0.58, pitch: 0.28, orbit: 0.24, cy: 0.56,
    render: function(ctx, st, proj, u){
      var base=52*u, w=68*u, d=52*u, h=48*u;
      ctx.beginPath();
      for(var k=0;k<=48;k++){
        var a=k/48*Math.PI*2, p=proj(Math.cos(a)*114*u, base, Math.sin(a)*114*u);
        k?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);
      }
      ctx.strokeStyle='rgba(103,232,249,0.28)'; ctx.lineWidth=1.5; ctx.stroke();
      E3.box3(ctx, proj, 0, base-h/2, 0, w, h, d, 'rgba(103,232,249,0.16)', 'rgba(15,40,86,0.48)', 'rgba(26,56,110,0.45)', '#67e8f9');
      var rApexF=proj(0,base-h-32*u,d/2), rApexB=proj(0,base-h-32*u,-d/2);
      var c0=proj(-w/2-6*u,base-h,d/2+5*u), c1=proj(w/2+6*u,base-h,d/2+5*u), c2=proj(w/2+6*u,base-h,-d/2-5*u), c3=proj(-w/2-6*u,base-h,-d/2-5*u);
      E3.poly3(ctx,[c0,rApexF,rApexB,c3],'rgba(255,153,51,0.28)','#ffbe55',1.3);
      E3.poly3(ctx,[c1,rApexF,rApexB,c2],'rgba(255,153,51,0.18)','#ffbe55',1.3);
      var core = proj(0, base-h*0.5, 0);
      [{lbl:'AREA',col:'#67e8f9',off:0},{lbl:'BEDS',col:'#a78bfa',off:1.57},{lbl:'BATHS',col:'#34d399',off:3.14},{lbl:'AGE',col:'#ff9933',off:4.71}].forEach(function(tk){
        var ang = st.time*0.75 + tk.off;
        var p = proj(Math.cos(ang)*114*u, Math.sin(st.time*1.6+tk.off)*16*u+4*u, Math.sin(ang)*114*u);
        E3.line3(ctx, p, core, tk.col+'55', 1.2);
        E3.sphere3(ctx, p, 4.8*u, tk.col, tk.col+'30');
        E3.label3(ctx, tk.lbl, p.x+8*u, p.y+3*u, '#fff', Math.max(9.5,Math.round(10*u)), 'left');
      });
    }
  });

  /* 2. Step 2: 3D House Cutaway & 3D Regression Plane */
  var h3Mode = 'house';
  function getSliders(){
    return { area:+document.getElementById('areaS').value, bed:+document.getElementById('bedS').value, bath:+document.getElementById('bathS').value, age:+document.getElementById('ageS').value };
  }
  function updH3(){
    var s=getSliders(), p=pred(s.area);
    document.getElementById('areaV').textContent=s.area; document.getElementById('bedV').textContent=s.bed;
    document.getElementById('bathV').textContent=s.bath; document.getElementById('ageV').textContent=s.age;
    document.getElementById('h3StatArea').textContent=s.area+' sq ft';
    document.getElementById('h3StatRooms').textContent=s.bed+' Bed · '+s.bath+' Bath · '+s.age+' yr';
    document.getElementById('h3StatPrice').textContent='₹'+p.toFixed(1)+' Lakh';
    document.getElementById('priceRead').textContent='Area '+s.area+' sq ft → predicted price ₹'+p.toFixed(1)+' Lakh';
  }
  var cH3 = E3.make3D('canvas-house3d', {
    yaw: 0.62, pitch: 0.42, orbit: 0.11, zoom: 1.5, cy: 0.56,
    render: function(ctx, st, proj, u){
      var s=getSliders(), base=24*u;
      if(h3Mode === 'house'){
        var scaleA = 0.72 + (s.area-500)/2100*0.5, W=140*scaleA*u, Dp=100*scaleA*u, tAge=s.age/30;
        E3.box3(ctx,proj,0,base+4*u,0,W+28*u,8*u,Dp+28*u,'rgba(30,52,92,0.88)','rgba(12,24,48,0.92)','rgba(16,32,62,0.92)','rgba(103,232,249,0.34)');
        var wallT=tAge>0.5?'rgba(182,138,94,0.88)':'rgba(202,224,255,0.9)', wallS=tAge>0.5?'rgba(130,94,62,0.84)':'rgba(116,152,208,0.75)', wallF=tAge>0.5?'rgba(154,112,72,0.82)':'rgba(142,175,226,0.78)';
        E3.box3(ctx,proj,-W*0.24,base-17*u,0,W*0.46,34*u,Dp*0.86,wallT,wallS,wallF,'#ffffff66');
        var total=s.bed+s.bath, cols=total>6?3:2, rows=Math.ceil(total/cols), rw=(W*0.48)/cols, rd=(Dp*0.86)/rows;
        for(var k=0;k<total;k++){
          var c=k%cols, r=Math.floor(k/cols), isBed=k<s.bed, bh=(isBed?32:22)*u;
          E3.box3(ctx,proj,W*0.02+c*rw+rw*0.5,base-bh/2,-Dp*0.43+r*rd+rd*0.5,rw*0.88,bh,rd*0.86,
            isBed?'rgba(96,165,250,0.92)':'rgba(52,211,153,0.92)',
            isBed?'rgba(37,99,235,0.72)':'rgba(5,150,105,0.72)',
            isBed?'rgba(59,130,246,0.8)':'rgba(16,185,129,0.8)','#ffffff77');
        }
        var pt = proj(0, base-56*u+Math.sin(st.time*2.2)*3*u, 0);
        E3.label3(ctx, '₹'+pred(s.area).toFixed(1)+' L', pt.x, pt.y, '#ffbe55', Math.max(12,Math.round(13*u)));
      } else {
        var gx=112*u, gz=74*u, gy=54*u;
        function px(a){ return -gx+(a-500)/2100*2*gx; }
        function pz(b){ return -gz+(b-1)/3*2*gz; }
        function py(pr){ return gy-(pr/125)*2*gy; }
        E3.poly3(ctx,[proj(-gx,gy,-gz),proj(gx,gy,-gz),proj(gx,gy,gz),proj(-gx,gy,gz)],'rgba(18,32,62,0.62)','rgba(103,232,249,0.4)',1.2);
        E3.poly3(ctx,[proj(px(500),py(pred(500)),pz(1)),proj(px(2600),py(pred(2600)),pz(1)),proj(px(2600),py(pred(2600)+3),pz(4)),proj(px(500),py(pred(500)+3),pz(4))],'rgba(255,153,51,0.24)','#ffbe55',1.5);
        var showErr = h3Mode === 'errors';
        for(var j=0;j<N;j++){
          var prHat=pred(D.area[j]), err=Math.abs(D.price[j]-prHat);
          var dp=proj(px(D.area[j]),py(D.price[j]),pz(D.bed[j])), fp=proj(px(D.area[j]),py(prHat),pz(D.bed[j]));
          if(showErr){
            var big=err>5; E3.line3(ctx,dp,fp,big?'#fb7185':'#34d399',big?3:2.2);
            E3.sphere3(ctx,dp,4.6*u,big?'#fda4af':'#6ee7b7');
          } else {
            E3.line3(ctx,dp,fp,'rgba(103,232,249,0.55)',1.1);
            E3.sphere3(ctx,dp,4.2*u,'#67e8f9');
          }
        }
        var up=proj(px(s.area),py(pred(s.area)),pz(Math.min(4,s.bed)));
        E3.sphere3(ctx,up,7*u,'#ff9933','rgba(255,153,51,0.28)');
      }
    }
  });
  ['areaS','bedS','bathS','ageS'].forEach(function(id){
    document.getElementById(id).addEventListener('input', function(){ updH3(); if(cH3) cH3.redraw(); });
  });
  updH3();
  Array.prototype.slice.call(document.querySelectorAll('[data-h3mode]')).forEach(function(btn){
    btn.onclick = function(){
      h3Mode = btn.dataset.h3mode;
      Array.prototype.slice.call(document.querySelectorAll('[data-h3mode]')).forEach(function(b){ b.classList.toggle('on', b===btn); b.setAttribute('aria-pressed', b===btn); });
      document.getElementById('h3Status').textContent = h3Mode==='house' ? '3D House · Drag to orbit · Sliders resize live' : (h3Mode==='errors' ? 'Error Bars · Red = >5L gap · Green = close fit' : '3D Price Plane · Area × Bedrooms → Price');
      if(cH3) cH3.redraw();
    };
  });
  var PRESETS = {
    pune:{area:1100,bed:2,bath:2,age:6,note:'Pune 2BHK: reasonable baseline — yet micro-locations like Kothrud vs Hinjewadi still diverge!'},
    mumbai:{area:600,bed:1,bath:1,age:14,note:'Mumbai Studio: area alone dramatically underestimates coastal city premiums.'},
    tier2:{area:2300,bed:4,bath:3,age:4,note:'Tier-2 4BHK: proves why a production model must include City/Locality!'}
  };
  Array.prototype.slice.call(document.querySelectorAll('[data-preset]')).forEach(function(btn){
    btn.onclick = function(){
      var p=PRESETS[btn.dataset.preset]; if(!p) return;
      document.getElementById('areaS').value=p.area; document.getElementById('bedS').value=p.bed;
      document.getElementById('bathS').value=p.bath; document.getElementById('ageS').value=p.age;
      document.getElementById('presetNote').textContent=p.note;
      updH3(); if(cH3) cH3.redraw(); C.award('explorer');
    };
  });

  /* Fit Lab SVG */
  function renderFit(mode){
    var svg=document.getElementById('fitSvg'), W=420,H=185,L=38,R=14,T=14,B=26,x0=500,x1=2600,y0=0,y1=135;
    function X(v){ return L+(v-x0)/(x1-x0)*(W-L-R); } function Y(v){ return H-B-(v-y0)/(y1-y0)*(H-T-B); }
    var meanP=D.price.reduce(function(a,b){return a+b;},0)/N;
    var pts=D.area.map(function(a,k){return {a:a,p:D.price[k]};}), path='', tr=0, te='', lbl='', col='#ff9933';
    if(mode==='under'){ path='M'+X(x0)+','+Y(meanP)+' L'+X(x1)+','+Y(meanP); tr=D.price.reduce(function(a,p){return a+Math.abs(p-meanP);},0)/N; te='~26.4 L'; lbl='Underfit (Too Simple)'; col='#a78bfa'; }
    else if(mode==='over'){ path=pts.map(function(pt,k){return (k?'L':'M')+X(pt.a).toFixed(1)+','+Y(pt.p).toFixed(1);}).join(' '); tr=0; te='~14.2 L (memorized noise!)'; lbl='Overfit (Too Wiggly)'; col='#fb7185'; }
    else { path='M'+X(x0)+','+Y(pred(x0))+' L'+X(x1)+','+Y(pred(x1)); tr=D.price.reduce(function(a,p,k){return a+Math.abs(pred(D.area[k])-p);},0)/N; te='~5.7 L (balanced!)'; lbl='Good Fit (Linear)'; }
    var s=''; [0,40,80,120].forEach(function(v){ s+='<line x1="'+L+'" y1="'+Y(v)+'" x2="'+(W-R)+'" y2="'+Y(v)+'" stroke="rgba(125,170,235,0.16)"/><text x="'+(L-6)+'" y="'+(Y(v)+3)+'" text-anchor="end" fill="#9fb6dc" font-size="9" font-family="DM Mono,monospace">'+v+'</text>'; });
    s+='<path d="'+path+'" fill="none" stroke="'+col+'" stroke-width="2.6" stroke-linejoin="round"/>';
    pts.forEach(function(pt){ s+='<circle cx="'+X(pt.a)+'" cy="'+Y(pt.p)+'" r="4" fill="#67e8f9" stroke="#061224" stroke-width="1"/>'; });
    s+='<text x="'+((L+W-R)/2)+'" y="'+(H-5)+'" text-anchor="middle" fill="#9fb6dc" font-size="9.5" font-family="DM Mono,monospace">'+lbl+'</text>';
    svg.innerHTML=s;
    document.getElementById('fitReadout').innerHTML='<span style="color:#67e8f9">Train MAE: <b>'+tr.toFixed(1)+' L</b></span><span style="color:'+col+'">Unseen Test MAE: <b>'+te+'</b></span>';
  }
  renderFit('good');
  Array.prototype.slice.call(document.querySelectorAll('[data-fit]')).forEach(function(b){
    b.onclick = function(){ Array.prototype.slice.call(document.querySelectorAll('[data-fit]')).forEach(function(x){ x.classList.toggle('on', x===b); x.setAttribute('aria-pressed', x===b); }); renderFit(b.dataset.fit); };
  });

  /* Step 3: Pyodide Playground */
  var PG_DEF = "# Sample Indian housing data (Area in sq ft, Price in Lakh)\narea  = [650, 800, 950, 1100, 1200, 1350, 1500, 1650, 1800, 2000, 2250, 2500]\nprice = [24, 29, 36, 41, 45, 52, 58, 66, 75, 82, 95, 120]\n\nn = len(area)\nmx, my = sum(area) / n, sum(price) / n\nm = sum((x - mx) * (y - my) for x, y in zip(area, price)) / sum((x - mx) ** 2 for x in area)\nc = my - m * mx\n\nnew_area = 1600\nprint('slope m =', round(m, 4))\nprint('intercept c =', round(c, 2))\nprint('Predicted price for', new_area, 'sq ft =', round(m * new_area + c, 1), 'Lakh')\n";
  var PG_FB = "slope m = 0.049\nintercept c = -12.17\nPredicted price for 1600 sq ft = 66.2 Lakh";
  var pg=document.getElementById('pgCode'); pg.value=PG_DEF; C.tabKey(pg);
  document.getElementById('pgReset').onclick = function(){ pg.value=PG_DEF; document.getElementById('pgOut').textContent='Output appears here…'; };
  document.getElementById('pgRun').onclick = function(){
    var b=this, out=document.getElementById('pgOut'), st=document.getElementById('pgState');
    b.disabled=true; st.textContent='Starting Python…'; out.textContent='…';
    window.SERVE_PY.run(pg.value, '').then(function(r){
      out.textContent = r.timeout ? 'Timed out.' : (r.error ? '⚠ '+window.SERVE_PY.friendlyErr(r.error) : (r.out||'(no output)'));
    }).catch(function(){ out.textContent = pg.value===PG_DEF ? PG_FB+'\n\n(Offline fallback output)' : 'Needs internet to run edited Python.'; })
      .then(function(){ b.disabled=false; st.textContent=''; });
  };

  /* Step 4: 3D Loss Bowl + Gradient Descent + Outlier Whale */
  var lossMetric='mae', hasOutlier=false, gdTimer=null, mSlider=document.getElementById('mS');
  function maeForO(m){ var s=0, cnt=N; for(var k=0;k<N;k++) s+=Math.abs(m*D.area[k]+C_BEST-D.price[k]); if(hasOutlier){s+=Math.abs(m*1600+C_BEST-140); cnt++;} return s/cnt; }
  function mseForO(m){ var s=0, cnt=N; for(var k=0;k<N;k++){var e=m*D.area[k]+C_BEST-D.price[k]; s+=e*e;} if(hasOutlier){var eo=m*1600+C_BEST-140; s+=eo*eo; cnt++;} return s/cnt; }
  var BEST_MAE=maeForO(M_BEST);
  function updLoss(){
    var m=+mSlider.value, e=lossMetric==='mae'?maeForO(m):mseForO(m);
    document.getElementById('mSv').textContent=m.toFixed(3);
    document.getElementById('gdReadout').textContent='m = '+m.toFixed(3)+' · '+(lossMetric==='mae'?'MAE = '+e.toFixed(1)+' L':'MSE = '+e.toFixed(0))+(hasOutlier?' (with whale)':'');
    document.getElementById('maeRead').textContent='MAE = '+maeForO(m).toFixed(1)+' Lakh'+(maeForO(m)<=BEST_MAE+1.5?' 🎯 Sweet spot!':' — slide toward m ≈ 0.049.');
  }
  var cLoss = E3.make3D('canvas-loss3d', {
    yaw:0.42, pitch:0.38, orbit:0.08,
    render: function(ctx, st, proj, u){
      var isMae=lossMetric==='mae', mMin=0.02, mMax=0.08, maxE=isMae?(hasOutlier?58:48):(hasOutlier?4200:2900);
      var xSpan=144*u, zSpan=60*u, yBase=66*u, yH=126*u;
      function mx2(m){ return -xSpan+(m-mMin)/(mMax-mMin)*2*xSpan; }
      function ey(e){ return yBase-Math.min(1,e/maxE)*yH; }
      for(var zi=-2;zi<=2;zi++){
        var z=zi/2*zSpan; ctx.beginPath();
        for(var k=0;k<=22;k++){ var mv=mMin+k/22*(mMax-mMin), ev=(isMae?maeForO(mv):mseForO(mv))+Math.abs(zi)*(isMae?2.6:150), p=proj(mx2(mv),ey(ev),z); k?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y); }
        ctx.strokeStyle=zi===0?'rgba(103,232,249,0.92)':'rgba(167,139,250,0.34)'; ctx.lineWidth=zi===0?2.5:1.2; ctx.stroke();
      }
      var bp=proj(mx2(M_BEST),ey(isMae?maeForO(M_BEST):mseForO(M_BEST)),0);
      E3.sphere3(ctx,bp,6.2*u,'#34d399'); E3.label3(ctx,'MIN m='+M_BEST.toFixed(3),bp.x,bp.y+17*u,'#6ee7b7',Math.max(9,Math.round(9.5*u)));
      var curM=+mSlider.value, cp=proj(mx2(curM),ey(isMae?maeForO(curM):mseForO(curM)),0);
      E3.line3(ctx,cp,proj(mx2(curM),yBase,0),'rgba(255,153,51,0.45)',1.4);
      E3.sphere3(ctx,cp,7*u,'#ff9933','rgba(255,153,51,0.28)'); E3.label3(ctx,'YOU',cp.x,cp.y-13*u,'#fff',Math.max(9,Math.round(9.5*u)));
    }
  });
  mSlider.addEventListener('input', function(){ updLoss(); if(cLoss) cLoss.redraw(); });
  updLoss();
  Array.prototype.slice.call(document.querySelectorAll('[data-loss]')).forEach(function(b){
    b.onclick = function(){ lossMetric=b.dataset.loss; Array.prototype.slice.call(document.querySelectorAll('[data-loss]')).forEach(function(x){ x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b); }); updLoss(); if(cLoss) cLoss.redraw(); };
  });
  document.getElementById('outlierBtn').onclick = function(){
    hasOutlier=!hasOutlier; this.classList.toggle('on',hasOutlier); this.setAttribute('aria-pressed',hasOutlier);
    this.textContent=hasOutlier?'🐳 Remove Outlier (₹140 L)':'🐳 Add Outlier (₹140 L)';
    updLoss(); if(cLoss) cLoss.redraw(); C.award('explorer');
  };
  document.getElementById('gdRunBtn').onclick = function(){
    var btn=this; if(gdTimer) clearInterval(gdTimer); btn.disabled=true;
    var m=+mSlider.value; if(Math.abs(m-M_BEST)<0.004) m=0.022; var step=0;
    gdTimer=setInterval(function(){
      step++; m-=(m-M_BEST)*0.24; mSlider.value=Math.max(0.02,Math.min(0.08,m)).toFixed(3);
      updLoss(); if(cLoss) cLoss.redraw();
      if(Math.abs(m-M_BEST)<0.0008||step>40){ clearInterval(gdTimer); gdTimer=null; btn.disabled=false; C.award('explorer'); }
    }, 45);
  };

  /* Train/Test Split Shuffler & Beat the Model */
  function fitLine(idxs){
    var mx2=0, my2=0, num=0, den=0; idxs.forEach(function(k){ mx2+=D.area[k]; my2+=D.price[k]; }); mx2/=idxs.length; my2/=idxs.length;
    idxs.forEach(function(k){ num+=(D.area[k]-mx2)*(D.price[k]-my2); den+=(D.area[k]-mx2)*(D.area[k]-mx2); });
    var m=den?num/den:M_BEST; return {m:m,c:my2-m*mx2};
  }
  function renderSplit(){
    var order=[]; for(var k=0;k<N;k++) order.push(k);
    for(var j=N-1;j>0;j--){ var r=Math.floor(Math.random()*(j+1)), t=order[j]; order[j]=order[r]; order[r]=t; }
    var testSet={}; order.slice(0,3).forEach(function(k){ testSet[k]=true; });
    var tr=[], te=[]; for(var h=0;h<N;h++) (testSet[h]?te:tr).push(h);
    var md=fitLine(tr);
    var trM=tr.reduce(function(a,k){return a+Math.abs(md.m*D.area[k]+md.c-D.price[k]);},0)/tr.length;
    var teM=te.reduce(function(a,k){return a+Math.abs(md.m*D.area[k]+md.c-D.price[k]);},0)/te.length;
    document.getElementById('splitGrid').innerHTML=D.area.map(function(a,k){
      return '<div class="split-pill '+(testSet[k]?'te':'tr')+'">'+a+' sf · ₹'+D.price[k]+'L<span>'+(testSet[k]?'TEST':'TRAIN')+'</span></div>';
    }).join('');
    document.getElementById('splitStats').innerHTML='<span style="color:#67e8f9">Train MAE: <b>'+trM.toFixed(1)+' L</b></span><span style="color:#ffbe55">Test MAE: <b>'+teM.toFixed(1)+' L</b></span>';
  }
  renderSplit(); document.getElementById('shuffleSplitBtn').onclick = renderSplit;

  var MYSTERY=[{area:950,bed:2,actual:38},{area:1750,bed:3,actual:79},{area:2450,bed:4,actual:112}];
  document.getElementById('beatGrid').innerHTML=MYSTERY.map(function(m,idx){
    return '<div class="guess3-item"><b>House #'+(idx+1)+'</b><div class="note">'+m.area+' sq ft · '+m.bed+' Bed</div><input type="range" min="15" max="140" step="1" value="60" id="bg'+idx+'"><div>Guess: <strong id="bgv'+idx+'" style="color:#ffbe55">₹60 L</strong></div><div class="g-res" id="bgr'+idx+'"></div></div>';
  }).join('');
  MYSTERY.forEach(function(m,idx){ document.getElementById('bg'+idx).addEventListener('input',function(){ document.getElementById('bgv'+idx).textContent='₹'+this.value+' L'; }); });
  document.getElementById('beatRevealBtn').onclick=function(){
    var uS=0,mS=0;
    MYSTERY.forEach(function(m,idx){ var g=+document.getElementById('bg'+idx).value, mp=pred(m.area); uS+=Math.abs(g-m.actual); mS+=Math.abs(mp-m.actual); document.getElementById('bgr'+idx).textContent='Real ₹'+m.actual+'L · Model ₹'+mp.toFixed(1)+'L'; });
    var uM=uS/3, mM=mS/3;
    document.getElementById('beatScore').innerHTML='<span style="color:#ffbe55">Your MAE: <b>'+uM.toFixed(1)+' L</b></span><span style="color:#67e8f9">Model MAE: <b>'+mM.toFixed(1)+' L</b></span><span style="color:#6ee7b7">'+(uM<=mM?'🏆 You beat the AI!':'🤖 Linear Regression wins!')+'</span>';
  };

  /* 3D Feature Importance Bars */
  var featBars=[{lbl:'AREA',val:94,col:'#67e8f9'},{lbl:'BEDS',val:46,col:'#a78bfa'},{lbl:'BATHS',val:38,col:'#34d399'},{lbl:'AGE',val:24,col:'#ff9933'}];
  E3.make3D('canvas-feat3d', {
    yaw:-0.44, pitch:0.36, orbit:0.07,
    render: function(ctx, st, proj, u){
      var baseY=70*u;
      E3.poly3(ctx,[proj(-140*u,baseY,-50*u),proj(140*u,baseY,-50*u),proj(140*u,baseY,50*u),proj(-140*u,baseY,50*u)],'rgba(14,28,56,0.82)','rgba(103,232,249,0.34)',1.2);
      featBars.forEach(function(b,idx){
        var h=b.val*1.32*u, cx=(-96+idx*64)*u;
        E3.box3(ctx,proj,cx,baseY-h/2,0,32*u,h,32*u,b.col+'ee',b.col+'66',b.col+'48','#ffffff88');
        var tp=proj(cx,baseY-h-12*u,0), bp=proj(cx,baseY+17*u,16*u);
        E3.label3(ctx,String(b.val),tp.x,tp.y,'#fff',Math.max(10,Math.round(11*u)));
        E3.label3(ctx,b.lbl,bp.x,bp.y,b.col,Math.max(9.5,Math.round(10*u)));
      });
    }
  });
})();
