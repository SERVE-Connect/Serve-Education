(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* 1. Hero 3D Python Data Orbit */
  E3.make3D('canvas-p011-hero', {
    yaw:0.5, pitch:0.3, orbit:0.25, cy:0.52,
    render:function(ctx,st,proj,u){
      var core=proj(0,0,0);
      E3.box3(ctx,proj,0,0,0,46*u,46*u,46*u,'rgba(56,189,248,0.85)','rgba(14,116,144,0.65)','rgba(37,99,235,0.7)','#e0f2fe');
      E3.label3(ctx,'PY',core.x,core.y+4*u,'#041226',Math.max(12,Math.round(14*u)));
      [{t:'LIST',c:'#67e8f9',o:0},{t:'TUPLE',c:'#a78bfa',o:1.57},{t:'SET',c:'#34d399',o:3.14},{t:'DICT',c:'#ff9933',o:4.71}].forEach(function(n){
        var ang=st.time*0.7+n.o, p=proj(Math.cos(ang)*105*u,Math.sin(st.time*1.8+n.o)*22*u,Math.sin(ang)*105*u);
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
  sEl.addEventListener('input',updSlice); eEl.addEventListener('input',updSlice); updSlice();

  /* 3. 3D Container Explorer */
  var mode='list', extra=0;
  var INFO={
    list:'List [ ]: Ordered · Mutable · Allows duplicates · Index O(1)',
    tuple:'Tuple ( ): Ordered · IMMUTABLE (locked!) · Safe as Dict key',
    set:'Set { }: Unordered · Hash buckets · AUTO-DEDUPLICATES values!',
    dict:'Dict {k:v}: Fast Key → Value lookup · Keys must be unique & hashable'
  };
  var c3d=E3.make3D('canvas-container-3d', {
    yaw:0.46, pitch:0.34, orbit:0.1, cy:0.54,
    render:function(ctx,st,proj,u){
      var base=52*u;
      E3.poly3(ctx,[proj(-135*u,base,-65*u),proj(135*u,base,-65*u),proj(135*u,base,65*u),proj(-135*u,base,65*u)],'rgba(10,22,46,0.82)','rgba(103,232,249,0.28)',1.2);
      if(mode==='list'){
        var vals=['42','18','42','99'].concat(extra?['77']:[]);
        vals.forEach(function(v,i){
          var x=(-100+i*50)*u, p=proj(x,base-24*u,0), idxP=proj(x,base+16*u,24*u);
          E3.box3(ctx,proj,x,base-22*u,0,36*u,42*u,36*u,'#67e8f9cc','#0284c788','#0369a1aa','#fff7');
          E3.label3(ctx,v,p.x,p.y,'#fff',11);
          E3.label3(ctx,'['+i+']',idxP.x,idxP.y,'#ffbe55',10);
        });
      } else if(mode==='tuple'){
        ['18.5','73.8','2026'].forEach(function(v,i){
          var x=(-72+i*72)*u, p=proj(x,base-22*u,0);
          E3.box3(ctx,proj,x,base-22*u,0,46*u,44*u,40*u,'#a78bfacc','#6d28d988','#5b21b6aa','#fde68a');
          E3.label3(ctx,'🔒 '+v,p.x,p.y,'#fef3c7',10);
        });
        E3.label3(ctx,'IMMUTABLE — cannot push or overwrite!',st.w/2,26,'#fde68a',11);
      } else if(mode==='set'){
        var uniq=[['IN',-75,-20],['US',0,22],['UK',75,-15]];
        if(extra) uniq.push(['JP',10,-32]);
        uniq.forEach(function(s){
          var p=proj(s[1]*u,base-24*u+Math.sin(st.time*2+s[1])*4*u,s[2]*u);
          E3.sphere3(ctx,p,19*u,'rgba(52,211,153,0.85)','rgba(52,211,153,0.22)');
          E3.label3(ctx,s[0],p.x,p.y+4,'#041812',11.5);
        });
        E3.label3(ctx,extra?'Duplicate "IN" ignored · Unique "JP" added!':'Hash buckets auto-reject duplicates',st.w/2,26,'#6ee7b7',10.5);
      } else {
        var pairs=[['Pune',42,-88],['BLR',68,0],['DEL',54,88]];
        pairs.forEach(function(kv){
          var kp=proj(kv[2]*u,base-18*u,-26*u), vp=proj(kv[2]*u,base-34*u,26*u);
          E3.box3(ctx,proj,kv[2]*u,base-18*u,-26*u,46*u,28*u,24*u,'#ff9933cc','#b4530999','#d97706aa','#fff6');
          E3.box3(ctx,proj,kv[2]*u,base-34*u,26*u,42*u,44*u,26*u,'#67e8f9cc','#0284c788','#0369a1aa','#fff6');
          E3.line3(ctx,kp,vp,'#ffbe55',2);
          E3.label3(ctx,kv[0],kp.x,kp.y+3,'#1a0f00',10);
          E3.label3(ctx,String(kv[1]),vp.x,vp.y+3,'#fff',11);
        });
      }
    }
  });
  Array.prototype.slice.call(document.querySelectorAll('[data-cmode]')).forEach(function(b){
    b.onclick=function(){
      mode=b.dataset.cmode;
      Array.prototype.slice.call(document.querySelectorAll('[data-cmode]')).forEach(function(x){ x.classList.toggle('on',x===b); });
      document.getElementById('c3dInfo').textContent=INFO[mode];
      c3d.redraw(); C.award('explorer');
    };
  });
  document.getElementById('btnAddItem').onclick=function(){ extra=(extra+1)%2; c3d.redraw(); C.award('explorer'); };

  /* 4. Playground */
  var PG="orders = [450, 1200, 450, 899, 1200]\nunique_amounts = set(orders)\n\ncity_sales = {'Pune': 42, 'Mumbai': 88, 'Bengaluru': 76}\ncity_sales['Hyderabad'] = 54\n\nprint('Unique order values:', sorted(unique_amounts))\nprint('Top city revenue (L):', max(city_sales.values()))\nprint(f'Average unique order: ₹{sum(unique_amounts)/len(unique_amounts):.1f}')\n";
  var FB="Unique order values: [450, 899, 1200]\nTop city revenue (L): 88\nAverage unique order: ₹849.7";
  var ta=document.getElementById('pgP011'); ta.value=PG; C.tabKey(ta);
  document.getElementById('pgP011Reset').onclick=function(){ ta.value=PG; document.getElementById('pgP011Out').textContent='Output appears here…'; };
  document.getElementById('pgP011Run').onclick=function(){
    var b=this, out=document.getElementById('pgP011Out'), st=document.getElementById('pgP011State');
    b.disabled=true; st.textContent='Running Python…';
    window.SERVE_PY.run(ta.value,'').then(function(r){
      out.textContent=r.timeout?'Timed out.':(r.error?'⚠ '+window.SERVE_PY.friendlyErr(r.error):(r.out||'(no output)'));
    }).catch(function(){ out.textContent=ta.value===PG?FB+'\n\n(Offline fallback)':'Reconnect to run edited code.'; })
      .then(function(){ b.disabled=false; st.textContent=''; });
  };
})();
