(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE;
  if(!E3||!C) return;
  var LAYERS=[
    {k:'rgb',  n:'RGB 224×224×3',  x:-95, h:88, w:88, d:10, c:'#38bdf8', pill:'Input RGB · High spatial detail (224×224), shallow 3 color channels'},
    {k:'edge', n:'Edges 56×56×64', x:-30, h:60, w:60, d:24, c:'#818cf8', pill:'Conv Block 1 · Detects simple horizontal, vertical & color edges'},
    {k:'tex',  n:'Parts 14×14×256',x: 38, h:38, w:38, d:44, c:'#c084fc', pill:'Deep Block · Recognizes leaf spots, lesions, shapes & textures'},
    {k:'out',  n:'Logits (4)',     x:100, h:18, w:18, d:62, c:'#f97316', pill:'Classifier Head · Global Avg Pool → Linear → 4 class logits!'}
  ];
  var cnm='rgb';
  function draw(ctx,proj,u,sk,t){
    for(var i=0;i<LAYERS.length-1;i++){
      E3.line3(ctx,proj(LAYERS[i].x*u,0,0),proj(LAYERS[i+1].x*u,0,0),'#64748b88',1.6);
    }
    LAYERS.forEach(function(l,i){
      var hi=(l.k===sk);
      var by=Math.sin(t*2+i*0.6)*1.8;
      E3.box3(ctx,proj,l.x*u,by*u,0,l.d*u,l.h*u,l.w*u,hi?l.c+'ff':l.c+'77',hi?l.c+'bb':l.c+'44',hi?l.c+'99':l.c+'33',hi?'#fff':'#fff5');
      E3.label3(ctx,l.n,proj(l.x*u,(by+l.h/2+15)*u,0).x,proj(l.x*u,(by+l.h/2+15)*u,0).y,hi?'#fff':'#94a3b8',hi?8.0:7.0);
    });
  }
  E3.make3D('canvas-p189-hero',{yaw:0.44,pitch:0.24,orbit:0.14,cy:0.52,render:function(ctx,st,proj,u){draw(ctx,proj,u,'tex',st.time);}});
  var cN=E3.make3D('canvas-cnn-3d',{yaw:0.38,pitch:0.24,orbit:0.06,cy:0.52,zoom:1.02,render:function(ctx,st,proj,u){draw(ctx,proj,u,cnm,st.time);}});
  Array.prototype.slice.call(document.querySelectorAll('[data-cnm]')).forEach(function(b){
    b.onclick=function(){
      cnm=b.dataset.cnm;
      Array.prototype.slice.call(document.querySelectorAll('[data-cnm]')).forEach(function(x){x.classList.toggle('on',x===b);});
      var pill=LAYERS.filter(function(l){return l.k===cnm;})[0].pill;
      document.getElementById('cnPill').textContent=pill;
      cN.redraw(); C.award('explorer');
    };
  });
  var LOGITS=[['Early Blight',3.2],['Late Blight',1.8],['Leaf Mold',0.6],['Healthy',0.1]];
  var tm=document.getElementById('cnTemp');
  function upd(){
    if(!tm) return;
    var T=+tm.value;
    document.getElementById('cnTempV').textContent=T.toFixed(1);
    var mx=Math.max.apply(null,LOGITS.map(function(x){return x[1]/T;}));
    var ex=LOGITS.map(function(x){return Math.exp(x[1]/T - mx);});
    var sm=ex.reduce(function(a,b){return a+b;},0);
    document.getElementById('cnOut').textContent=LOGITS.map(function(x,i){
      var p=(100*ex[i]/sm).toFixed(1);
      return x[0].padEnd(14)+' logit='+x[1].toFixed(1)+'  →  '+p+'%';
    }).join('\n');
  }
  if(tm){ tm.oninput=upd; upd(); }
})();
