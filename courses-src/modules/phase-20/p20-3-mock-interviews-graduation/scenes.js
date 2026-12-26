(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var TCOL=['#fff','#38bdf8','#a78bfa','#f97316','#34d399','#facc15'];
  var TINFO=[
    '57 / 57 Modules · 20 Phases · 10 Capstones · You Are Ready to Build & Get Hired!',
    'Track 1 (P1–P13): Python, OOP, 55 Drills, Stats, Probability, Linear Alg, Real SQLite (210 Drills), NumPy, Pandas & EDA',
    'Track 2 (P14–P24): Cleaning, Feature Engineering, Pune Realty Detective, Supervised/Unsupervised ML & Model Evaluation',
    'Track 3 (P25–P36): XGBoost/LightGBM/CatBoost, SHAP/LIME, Time Series, NLP, Deep Learning, Transformers, RAG & Agents',
    'Track 4 (P37–P43): FastAPI/Flask, Streamlit/Docker, MLflow Pipelines, CI/CD Data Drift, AWS/Azure/GCP/Databricks & Git',
    'Track 5 (P44–P57): 10 End-to-End Capstones, Portfolio/Resume/Kaggle & Full Interview Graduation!'
  ];
  var STARS=[];
  for(var i=0;i<20;i++){
    var tr=i<4?1:(i<8?2:(i<13?3:(i<17?4:5)));
    var ang=(i/20)*Math.PI*2;
    var rad=68+(tr%2)*24;
    STARS.push({n:'P'+(i+1),t:tr,x:Math.cos(ang)*rad,y:(tr-3)*22,z:Math.sin(ang)*rad});
  }
  var trm=0;
  function draw(ctx,proj,u,sel,t){
    var ctr=proj(0,0,0);
    E3.sphere3(ctx,ctr,11*u,'#facc15','rgba(250,204,21,0.35)');
    E3.label3(ctx,'DS 2026',ctr.x,ctr.y+3*u,'#1b1200',6.8);
    STARS.forEach(function(s,i){
      var hi=(sel===0)||(s.t===sel);
      var col=TCOL[s.t];
      var sp=proj(s.x*u,(s.y+Math.sin(t*1.8+i)*2.4)*u,s.z*u);
      if(hi) E3.line3(ctx,ctr,sp,col+'44',1.1);
      E3.sphere3(ctx,sp,(hi?6.0:2.8)*u,hi?col:col+'33',hi?col+'33':null);
      if(hi) E3.label3(ctx,s.n,sp.x,sp.y-10*u,'#e2eeff',6.8);
    });
  }
  E3.make3D('canvas-p203-hero',{yaw:0.35,pitch:0.26,orbit:0.18,cy:0.52,render:function(ctx,st,proj,u){draw(ctx,proj,u,0,st.time);}});
  var cG=E3.make3D('canvas-grad-3d',{yaw:0.30,pitch:0.28,orbit:0.10,cy:0.52,zoom:1.08,render:function(ctx,st,proj,u){draw(ctx,proj,u,trm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-trm]')).forEach(function(b){
    b.onclick=function(){
      trm=+b.dataset.trm;
      Array.prototype.slice.call(document.querySelectorAll('[data-trm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      document.getElementById('grPill').textContent=TINFO[trm];
      cG.redraw(); C.award('explorer');
    };
  });
  var els=['mkR1','mkR2','mkR3','mkR4'].map(function(id){return document.getElementById(id);});
  function upd(){
    if(!els[0]) return;
    var vals=els.map(function(e){return +e.value;});
    els.forEach(function(e,i){document.getElementById(e.id+'V').textContent=vals[i];});
    var avg=(vals[0]+vals[1]+vals[2]+vals[3])/4.0;
    var minV=Math.min.apply(null,vals);
    var rec=(avg>=3.25 && minV>=3) ? 'STRONG HIRE! Ready to target top DS offers!' : (avg>=2.75 && minV>=2 ? 'LEAN HIRE — polish your lowest-scoring round for 1 week!' : 'NO HIRE YET — revisit weak phase drills & practice out loud!');
    document.getElementById('mkOut').textContent='Average Score : '+avg.toFixed(2)+' / 4.00   (Lowest Round: '+minV+')\nDebrief Call  : '+rec;
  }
  if(els[0]){ els.forEach(function(e){e.oninput=upd;}); upd(); }
})();
