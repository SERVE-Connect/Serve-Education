(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE; if(!E3||!C) return;

  E3.make3D('canvas-p012-hero',{yaw:0.55,pitch:0.32,orbit:0.24,cy:0.54,render:function(ctx,st,proj,u){
    var layers=[['try / with','#34d399',36],['def fn()','#67e8f9',0],['for / if','#a78bfa',-36]];
    layers.forEach(function(l,i){
      var y=(l[2]+Math.sin(st.time*2+i)*6)*u;
      E3.box3(ctx,proj,0,y,0,104*u,20*u,70*u,l[1]+'cc',l[1]+'55',l[1]+'44','#fff7');
      var p=proj(0,y,0); E3.label3(ctx,l[0],p.x,p.y+4,'#041226',11);
    });
  }});

  var stkStep=0;
  var STK_MSG=[
    'Frame 1: main() starts the pipeline',
    'Frame 2: load_data() pushed on top of main()',
    'Frame 3: parse_price("N/A") raises ValueError!',
    'Caught by try/except in load_data() — pipeline survives!'
  ];
  var cStk=E3.make3D('canvas-stack-3d',{yaw:0.46,pitch:0.32,orbit:0.08,cy:0.62,render:function(ctx,st,proj,u){
    var base=52*u;
    E3.poly3(ctx,[proj(-95*u,base,-60*u),proj(95*u,base,-60*u),proj(95*u,base,60*u),proj(-95*u,base,60*u)],'rgba(10,22,46,0.8)','rgba(103,232,249,0.28)',1.1);
    var frames=[{n:'main()',c:'#67e8f9'}];
    if(stkStep>=1) frames.push({n:'load_data() [try]',c:'#34d399'});
    if(stkStep===2) frames.push({n:'parse_price("N/A") 💥',c:'#fb7185'});
    if(stkStep===3) frames.push({n:'except ValueError → skip',c:'#ffbe55'});
    frames.forEach(function(fr,idx){
      var y=base-18*u-idx*42*u;
      E3.box3(ctx,proj,0,y,0,136*u,30*u,74*u,fr.c+'dd',fr.c+'66',fr.c+'44','#fff8');
      var p=proj(0,y,0); E3.label3(ctx,fr.n,p.x,p.y+4,'#041226',10.5);
    });
  }});
  Array.prototype.slice.call(document.querySelectorAll('[data-stk]')).forEach(function(b){
    b.onclick=function(){
      stkStep=+b.dataset.stk;
      Array.prototype.slice.call(document.querySelectorAll('[data-stk]')).forEach(function(x){ x.classList.toggle('on',x===b); });
      (document.getElementById('stkInfo')||{}).textContent=STK_MSG[stkStep];
      cStk.redraw(); C.award('explorer');
    };
  });

  var PG="import csv, io, json\nraw_csv = 'city,amount\\nPune,450\\nMumbai,N/A\\nBengaluru,890'\nreader = csv.DictReader(io.StringIO(raw_csv))\nclean = []\nfor row in reader:\n    try:\n        clean.append({'city': row['city'], 'amount': float(row['amount'])})\n    except ValueError:\n        print('Skipped bad row:', row['city'])\nprint(json.dumps(clean))\n";
  var FB="Skipped bad row: Mumbai\n[{\"city\": \"Pune\", \"amount\": 450.0}, {\"city\": \"Bengaluru\", \"amount\": 890.0}]";
  var ta=document.getElementById('pgP012'); ta.value=PG; C.tabKey(ta);
  document.getElementById('pgP012Reset').onclick=function(){ ta.value=PG; document.getElementById('pgP012Out').textContent='Output appears here…'; };
  document.getElementById('pgP012Run').onclick=function(){
    var b=this, out=document.getElementById('pgP012Out'), st=document.getElementById('pgP012State');
    b.disabled=true; st.textContent='Running…';
    window.SERVE_PY.run(ta.value,'').then(function(r){
      out.textContent=r.timeout?'Timed out.':(r.error?'⚠ '+window.SERVE_PY.friendlyErr(r.error):(r.out||'(no output)'));
    }).catch(function(){ out.textContent=ta.value===PG?FB+'\n\n(Offline fallback)':'Reconnect to run edited code.'; })
      .then(function(){ b.disabled=false; st.textContent=''; });
  };
})();
