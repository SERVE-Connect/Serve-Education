(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* 1. Hero 3D Python Data Orbit (stays crisp & zoomed in Hero!) */
  E3.make3D('canvas-p011-hero', {
    yaw:0.5, pitch:0.3, orbit:0.25, cy:0.52, zoom:1.18,
    render:function(ctx,st,proj,u){
      var core=proj(0,0,0);
      E3.box3(ctx,proj,0,0,0,46*u,46*u,46*u,'rgba(56,189,248,0.85)','rgba(14,116,144,0.65)','rgba(37,99,235,0.7)','#e0f2fe');
      E3.label3(ctx,'PY',core.x,core.y+4*u,'#041226',Math.max(12,Math.round(14*u)));
      [{t:'LIST',c:'#67e8f9',o:0},{t:'TUPLE',c:'#a78bfa',o:1.57},{t:'SET',c:'#34d399',o:3.14},{t:'DICT',c:'#ff9933',o:4.71}].forEach(function(n){
        var ang=st.time*0.7+n.o, p=proj(Math.cos(ang)*100*u,Math.sin(st.time*1.8+n.o)*22*u,Math.sin(ang)*100*u);
        E3.line3(ctx,p,core,n.c+'55',1.3);
        E3.sphere3(ctx,p,6*u,n.c,n.c+'33');
        E3.label3(ctx,n.t,p.x+10*u,p.y+4*u,'#fff',Math.max(9.5,Math.round(10*u)),'left');
      });
    }
  });

  /* 2. String Slicer */
  var S='MARGDARSHAK', sEl=document.getElementById('slStart'), eEl=document.getElementById('slEnd');
  function updSlice(){
    var a=+sEl.value, b=+eEl.value;
    document.getElementById('slStartV').textContent=a;
    document.getElementById('slEndV').textContent=b;
    document.getElementById('slOut').textContent='s['+a+':'+b+'] == "'+S.slice(a,b)+'"  (len = '+S.slice(a,b).length+')';
  }
  if(sEl && eEl){ sEl.addEventListener('input',updSlice); eEl.addEventListener('input',updSlice); updSlice(); }

  /* 3. Full Playground (2D Container Lab is driven automatically by engine-widgets.js!) */
  var PG="orders = [450, 1200, 450, 899, 1200]\nunique_amounts = set(orders)\n\ncity_sales = {'Pune': 42, 'Mumbai': 88, 'Bengaluru': 76}\ncity_sales['Hyderabad'] = 54\n\nprint('Unique order values:', sorted(unique_amounts))\nprint('Top city revenue (L):', max(city_sales.values()))\nprint(f'Average unique order: ₹{sum(unique_amounts)/len(unique_amounts):.1f}')\n";
  var FB="Unique order values: [450, 899, 1200]\nTop city revenue (L): 88\nAverage unique order: ₹849.7";
  var ta=document.getElementById('pgP011');
  if(ta){
    ta.value=PG; C.tabKey(ta);
    document.getElementById('pgP011Reset').onclick=function(){ ta.value=PG; document.getElementById('pgP011Out').textContent='Output appears here…'; };
    document.getElementById('pgP011Run').onclick=function(){
      var b=this, out=document.getElementById('pgP011Out'), st=document.getElementById('pgP011State');
      b.disabled=true; st.textContent='Running Python…';
      window.SERVE_PY.run(ta.value,'').then(function(r){
        out.textContent=r.timeout?'Timed out.':(r.error?'⚠ '+window.SERVE_PY.friendlyErr(r.error):(r.out||'(no output)'));
      }).catch(function(){ out.textContent=ta.value===PG?FB+'\n\n(Offline fallback)':'Reconnect to run edited code.'; })
        .then(function(){ b.disabled=false; st.textContent=''; });
    };
  }
})();
