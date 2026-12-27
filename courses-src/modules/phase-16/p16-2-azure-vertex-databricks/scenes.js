(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var TIERS = [
    {k:'bronze', n:'BRONZE · RAW',    y: 52, col:'#d97706', info:'Bronze Layer · Exact append-only raw JSON/CSV/Kafka events (zero data loss, replay anytime!)'},
    {k:'silver', n:'SILVER · CLEAN',  y: 12, col:'#cbd5e1', info:'Silver Layer · Deduped, null-checked, typed & joined tables with Delta Lake ACID guarantees'},
    {k:'gold',   n:'GOLD · ML / BI',  y:-28, col:'#facc15', info:'Gold Layer · Aggregated features, KPIs & Feature Store tables feeding dashboards & models'},
    {k:'unity',  n:'UNITY CATALOG',   y:-68, col:'#818cf8', info:'Unity Catalog · Cross-layer access control (RBAC), PII masking, lineage graph & audit logs!'}
  ];
  var sel = 'gold';

  function drawLake(ctx, proj, u, sk, t){
    TIERS.forEach(function(tr, idx){
      var hi = (tr.k === sk);
      var w = (160 - idx*14) * u;
      var d = (96 - idx*8) * u;
      var by = tr.y + Math.sin(t*1.8 + idx*0.7)*1.8;
      var top = hi ? tr.col+'ff' : tr.col+'77';
      var sd  = hi ? tr.col+'aa' : tr.col+'44';
      E3.box3(ctx, proj, 0, by*u, 0, w, 18*u, d, top, sd, sd, hi?'#fff':'#fff4');
      var lp = proj(0, by*u, (d/u + 8)*u * 0.55);
      E3.label3(ctx, tr.n, lp.x, lp.y, hi ? '#fff' : '#cbd5e1', hi ? 9.0 : 7.8);
    });
  }

  E3.make3D('canvas-p162-hero', {yaw:0.52, pitch:0.28, orbit:0.15, cy:0.54, zoom:0.95, render:function(ctx,st,proj,u){ drawLake(ctx,proj,u,'gold',st.time); }});
  var cL = E3.make3D('canvas-lakehouse-3d', {yaw:0.48, pitch:0.26, orbit:0.06, cy:0.54, zoom:1.0, render:function(ctx,st,proj,u){ drawLake(ctx,proj,u,sel,st.time); }});

  Array.prototype.slice.call(document.querySelectorAll('[data-lkh]')).forEach(function(b){
    b.onclick = function(){
      sel = b.dataset.lkh;
      Array.prototype.slice.call(document.querySelectorAll('[data-lkh]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      var info = TIERS.filter(function(x){ return x.k === sel; })[0].info;
      (document.getElementById('lkhPill')||{}).textContent= info;
      cL.redraw(); C.award('explorer');
    };
  });

  var MAP_ROWS = [
    {cat:'storage', cap:'Object Storage',   aws:'Amazon S3',         az:'Azure Blob / ADLS',   gcp:'Cloud Storage (GCS)', db:'Delta Lake on S3/ADLS'},
    {cat:'storage', cap:'Cloud SQL / DW',   aws:'Redshift / Athena', az:'Synapse / Fabric',    gcp:'BigQuery',            db:'Databricks SQL (Photon)'},
    {cat:'ml',      cap:'ML Platform',      aws:'SageMaker',         az:'Azure Machine Learning',gcp:'Vertex AI',           db:'Databricks Mosaic AI'},
    {cat:'ml',      cap:'Managed Tracking', aws:'SageMaker Exp.',    az:'Azure ML Jobs',       gcp:'Vertex Experiments',  db:'Managed MLflow'},
    {cat:'ml',      cap:'Feature Store',    aws:'SM Feature Store',  az:'Azure Feature Store', gcp:'Vertex Feature Store',db:'Unity Feature Eng.'},
    {cat:'genai',   cap:'Online Endpoints', aws:'SM Endpoints',      az:'Managed Endpoints',   gcp:'Vertex Endpoints',    db:'Model Serving'},
    {cat:'genai',   cap:'LLM Hub',          aws:'Amazon Bedrock',    az:'Azure AI Foundry',    gcp:'Vertex Model Garden', db:'Foundation Model APIs'}
  ];
  var tbl = document.getElementById('mcTbl');
  function renderMap(cat){
    if(!tbl) return;
    var rows = cat === 'all' ? MAP_ROWS : MAP_ROWS.filter(function(r){ return r.cat === cat; });
    tbl.innerHTML = '<table><thead><tr><th>Capability</th><th>AWS</th><th>Azure</th><th>Google Cloud</th><th>Databricks</th></tr></thead><tbody>' +
      rows.map(function(r){
        return '<tr><td><b>'+r.cap+'</b></td><td>'+r.aws+'</td><td>'+r.az+'</td><td>'+r.gcp+'</td><td>'+r.db+'</td></tr>';
      }).join('') + '</tbody></table>';
  }
  if(tbl){
    Array.prototype.slice.call(document.querySelectorAll('[data-mcf]')).forEach(function(btn){
      btn.onclick = function(){
        Array.prototype.slice.call(document.querySelectorAll('[data-mcf]')).forEach(function(x){
          x.classList.toggle('light', x !== btn);
        });
        renderMap(btn.dataset.mcf);
        C.award('explorer');
      };
    });
    renderMap('all');
  }
})();
