(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* Hero: Floating multi-hue data scatter cluster */
  var pts = [[-50,30,-20,'#a78bfa'],[-25,10,15,'#a78bfa'],[-10,-15,0,'#34d399'],[20,-28,20,'#34d399'],[45,-40,-10,'#34d399'],[-35,-20,40,'#ffbe55'],[30,22,-30,'#60a5fa'],[5,40,25,'#60a5fa'],[55,10,35,'#fb7185'],[-55,-5,-35,'#ffbe55'],[10,0,-40,'#34d399'],[-15,28,35,'#a78bfa']];
  E3.make3D('canvas-p043-hero', {yaw:0.48, pitch:0.30, orbit:0.22, cy:0.54, render:function(ctx,st,proj,u){
    E3.line3(ctx,proj(-70*u,50*u,0),proj(70*u,50*u,0),'#64748b88',1.3);
    E3.line3(ctx,proj(-70*u,50*u,0),proj(-70*u,-55*u,0),'#64748b88',1.3);
    E3.line3(ctx,proj(-70*u,50*u,0),proj(-70*u,50*u,60*u),'#64748b88',1.3);
    pts.forEach(function(p,i){
      var sp=proj(p[0]*u, (p[1]+Math.sin(st.time*2+i)*3)*u, p[2]*u);
      ctx.beginPath(); ctx.arc(sp.x, sp.y, (5.5+sp.s*1.8)*u, 0, Math.PI*2);
      ctx.fillStyle=p[3]+'dd'; ctx.fill();
      ctx.strokeStyle='#fff6'; ctx.lineWidth=1; ctx.stroke();
    });
  }});

  /* 3D Correlation Surface */
  var labels = ['price','qty','mins','rating'];
  var MAT_CLEAN = [
    [ 1.00, -0.35,  0.12,  0.34],
    [-0.35,  1.00, -0.18, -0.10],
    [ 0.12, -0.18,  1.00, -0.84],
    [ 0.34, -0.10, -0.84,  1.00]
  ];
  var MAT_GLITCH = [
    [ 1.00, -0.14,  0.02, -0.02],
    [-0.14,  1.00, -0.18, -0.10],
    [ 0.02, -0.18,  1.00, -0.84],
    [-0.02, -0.10, -0.84,  1.00]
  ];
  var cMode = 'clean';
  var cM = E3.make3D('canvas-corr-3d', {yaw:0.62, pitch:0.42, orbit:0.08, cy:0.58, render:function(ctx,st,proj,u){
    var M = cMode==='clean' ? MAT_CLEAN : MAT_GLITCH;
    for(var r=0; r<4; r++){
      for(var c=0; c<4; c++){
        var v = M[r][c];
        var h = Math.max(8, Math.abs(v)*78)*u;
        var x = (c-1.5)*40*u, z = (r-1.5)*40*u;
        var col = v > 0.7 ? '#34d399' : (v > 0.05 ? '#60a5fa' : (v < -0.4 ? '#fb7185' : '#ffbe55'));
        E3.box3(ctx, proj, x, 46*u-h/2, z, 28*u, h, 28*u, col+'dd', col+'55', col+'44', '#fff5');
        var tp = proj(x, 46*u-h-8*u, z);
        E3.label3(ctx, v.toFixed(2), tp.x, tp.y, '#f8fafc', 7.6);
      }
      var rl = proj(-102*u, 52*u, (r-1.5)*40*u), cl = proj((r-1.5)*40*u, 56*u, 98*u);
      E3.label3(ctx, labels[r], rl.x, rl.y, '#cbd5e1', 8.4);
      E3.label3(ctx, labels[r], cl.x, cl.y, '#cbd5e1', 8.4);
    }
  }});
  Array.prototype.slice.call(document.querySelectorAll('[data-cmode]')).forEach(function(b){
    b.onclick = function(){
      cMode = b.dataset.cmode;
      Array.prototype.slice.call(document.querySelectorAll('[data-cmode]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      (document.getElementById('corrPill')||{}).textContent= cMode==='clean'
        ? 'mins ↔ rating: r = −0.84 · price ↔ rating: r = +0.34'
        : 'Outlier Alert! price ↔ rating collapsed from +0.34 → −0.02 due to one ₹99,999 typo!';
      cM.redraw(); C.award('explorer');
    };
  });

  /* Chart-Chooser */
  var CHARTS = {
    uni_num: ['Univariate · Histogram + KDE / Boxplot', 'Spot skew, bimodality, and IQR outlier whiskers on a single numeric feature.', 'sns.histplot(df["mins"], kde=True); sns.boxplot(x=df["mins"])'],
    uni_cat: ['Univariate · Bar / Countplot', 'Spot dominant categories or rare labels (< 5 rows) before One-Hot encoding. (Prefer bar charts over pie charts!)', 'sns.countplot(data=df, y="city", order=df["city"].value_counts().index)'],
    bi_nn:   ['Bivariate · Scatter Plot (+ Trendline)', 'Detect linear vs curved relationships, clusters, and bivariate outliers immediately.', 'sns.regplot(data=df, x="mins", y="rating")'],
    bi_cn:   ['Bivariate · Violin / Boxplot by Group', 'Compare spread and medians across cities or product categories.', 'sns.violinplot(data=df, x="cat", y="mins")'],
    multi:   ['Multivariate · Correlation Heatmap / PairPlot / Hue Scatter', 'Spot interactions across 3–6 columns simultaneously before feature engineering.', 'sns.pairplot(df[["price","qty","mins","rating","cat"]], hue="cat")']
  };
  function showCh(k){
    var d = CHARTS[k];
    document.getElementById('chartCard').innerHTML = '<b>'+d[0]+'</b><p class="note" style="margin:6px 0">'+d[1]+'</p><pre class="code" style="margin:0"><code>'+C.esc(d[2])+'</code></pre>';
  }
  showCh('uni_num');
  Array.prototype.slice.call(document.querySelectorAll('[data-ch]')).forEach(function(b){
    b.onclick = function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-ch]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      showCh(b.dataset.ch); C.award('explorer');
    };
  });
})();
