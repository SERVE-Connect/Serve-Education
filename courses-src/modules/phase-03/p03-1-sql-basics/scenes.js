(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE; if(!E3||!C) return;

  E3.make3D('canvas-p031-hero',{yaw:0.55,pitch:0.32,orbit:0.22,cy:0.54,render:function(ctx,st,proj,u){
    var tbls=[['customers',-66,'#67e8f9'],['orders',0,'#34d399'],['products',66,'#ffbe55']];
    tbls.forEach(function(t,i){
      var y=Math.sin(st.time*2+i)*6*u;
      E3.box3(ctx,proj,t[1]*u,y,0,50*u,66*u,36*u,t[2]+'cc',t[2]+'55',t[2]+'44','#fff7');
      var p=proj(t[1]*u,y,22*u); E3.label3(ctx,t[0],p.x,p.y+4,'#041226',9.5);
    });
  }});

  var stage=0;
  var MSG=[
    'FROM orders: loads all 30 raw rows',
    'WHERE status = Delivered: drops Cancelled/Returned → 27 rows',
    'SELECT columns: keeps only order_id, qty, delivery_mins',
    'DISTINCT & ORDER BY: deduplicates & sorts slowest → fastest',
    'LIMIT 5: returns final top 5 rows cleanly!'
  ];
  var cP=E3.make3D('canvas-sqlpipe-3d',{yaw:0.42,pitch:0.34,orbit:0.08,cy:0.55,render:function(ctx,st,proj,u){
    var counts=[30,27,27,18,5];
    var steps=['FROM','WHERE','SELECT','ORDER','LIMIT'];
    steps.forEach(function(lbl,i){
      var x=(-120+i*60)*u, active=i<=stage, curr=i===stage;
      var h=(16+counts[i]*2.6)*u;
      var col=curr?'#ff9933':(active?'#34d399':'#475569');
      E3.box3(ctx,proj,x,48*u-h/2,0,38*u,h,34*u,col+'dd',col+'55',col+'44',curr?'#fff':'#fff5');
      var tp=proj(x,48*u-h-12*u,0), bp=proj(x,64*u,18*u);
      E3.label3(ctx,counts[i]+'r',tp.x,tp.y,curr?'#ffbe55':'#dbe6fb',9.5);
      E3.label3(ctx,lbl,bp.x,bp.y,col,9.5);
    });
  }});
  Array.prototype.slice.call(document.querySelectorAll('[data-sqp]')).forEach(function(b){
    b.onclick=function(){
      stage=+b.dataset.sqp;
      Array.prototype.slice.call(document.querySelectorAll('[data-sqp]')).forEach(function(x){ x.classList.toggle('on',x===b); });
      (document.getElementById('sqpInfo')||{}).textContent=MSG[stage];
      cP.redraw(); C.award('explorer');
    };
  });

  var runBtn=document.getElementById('sqlRun1');
  if(runBtn) runBtn.onclick=function(){
    var q=document.getElementById('sqlEd1').value, out=document.getElementById('sqlOut1'), st=document.getElementById('sqlState1');
    runBtn.disabled=true; st.textContent='Running SQLite…';
    window.SERVE_SQL.run('qc_db', q).then(function(r){
      if(r.error) out.innerHTML='<p class="msg bad">⚠ '+C.esc(r.error)+'</p>';
      else out.innerHTML='<p class="note">'+r.rows.length+' row(s) in '+r.ms+' ms</p>'+r.html;
    }).catch(function(){ out.innerHTML='<p class="msg bad">Needs internet to initialize SQLite/Pyodide engine.</p>'; })
      .then(function(){ runBtn.disabled=false; st.textContent=''; });
  };
})();
