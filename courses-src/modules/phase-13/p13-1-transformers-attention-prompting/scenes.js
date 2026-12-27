(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  var TOKS = ['The','mango','fell','because','it','ripe'];
  var ATT = [
    [0.55,0.25,0.10,0.05,0.03,0.02],
    [0.10,0.60,0.15,0.03,0.04,0.08],
    [0.05,0.42,0.38,0.06,0.05,0.04],
    [0.04,0.12,0.28,0.40,0.08,0.08],
    [0.03,0.68,0.06,0.04,0.11,0.08],
    [0.02,0.46,0.05,0.05,0.32,0.10]
  ];
  var aMode='it';
  function draw(ctx, proj, u, m){
    for(var q=0; q<6; q++){
      for(var k=0; k<6; k++){
        var w = ATT[q][k];
        var hi = (m==='all') || (m==='it' && q===4) || (m==='ripe' && q===5);
        var h = Math.max(4, w*86)*u;
        var x = (k-2.5)*30*u, z = (q-2.5)*30*u;
        var col = hi ? (w>0.5?'#facc15':(w>0.25?'#34d399':'#60a5fa')) : '#334155';
        E3.box3(ctx,proj,x,48*u-h/2,z,20*u,h,20*u,col+(hi?'dd':'33'),col+'44',col+'33',hi?'#fff8':'#fff1');
        if(hi && w>0.25){
          var tp=proj(x,48*u-h-8*u,z); E3.label3(ctx,w.toFixed(2),tp.x,tp.y,'#fef08a',7.4);
        }
      }
      var ql=proj(-104*u,48*u,(q-2.5)*30*u); E3.label3(ctx,TOKS[q],ql.x,ql.y,(m==='it'&&q===4)||(m==='ripe'&&q===5)?'#fde047':'#94a3b8',7.8);
    }
    TOKS.forEach(function(tk, k){
      var kl=proj((k-2.5)*30*u,60*u,98*u); E3.label3(ctx,tk,kl.x,kl.y,'#cbd5e1',7.6);
    });
  }
  E3.make3D('canvas-p131-hero',{yaw:0.54,pitch:0.38,orbit:0.16,cy:0.58,render:function(ctx,st,proj,u){ draw(ctx,proj,u,'all'); }});
  var cA=E3.make3D('canvas-att-3d',{yaw:0.46,pitch:0.38,orbit:0.06,cy:0.58,zoom:1.08,render:function(ctx,st,proj,u){ draw(ctx,proj,u,aMode); }});
  Array.prototype.slice.call(document.querySelectorAll('[data-att]')).forEach(function(b){
    b.onclick=function(){
      aMode=b.dataset.att;
      Array.prototype.slice.call(document.querySelectorAll('[data-att]')).forEach(function(x){x.classList.toggle('on',x===b);});
      (document.getElementById('attPill')||{}).textContent= aMode==='it'
        ? 'Token "it" gives 0.68 attention weight directly to "mango"!'
        : (aMode==='ripe' ? 'Token "ripe" attends to both "mango" (0.46) and "it" (0.32)!' : 'Full 6×6 self-attention matrix computed simultaneously in parallel!');
      (cA&&cA.redraw()); C.award('explorer');
    };
  });

  var LOGITS = [['Mumbai',4.8],['Pune',2.6],['Nagpur',1.4],['Delhi',0.5]];
  var tSl=document.getElementById('tmpSl');
  function updT(){
    if(!tSl) return;
    var T=+tSl.value;
    document.getElementById('tmpLbl').textContent=T.toFixed(2);
    var mx=Math.max.apply(null,LOGITS.map(function(x){return x[1]/T;}));
    var ex=LOGITS.map(function(x){return Math.exp(x[1]/T - mx);});
    var sum=ex.reduce(function(a,b){return a+b;},0);
    document.getElementById('tmpBars').innerHTML = LOGITS.map(function(x,i){
      var pct = ex[i]/sum*100;
      return '<div style="display:flex;align-items:center;gap:8px;font-size:.82rem"><span style="width:60px"><b>'+x[0]+'</b></span><div style="flex:1;background:#1e293b;border-radius:6px;overflow:hidden;height:16px"><div style="width:'+pct.toFixed(1)+'%;height:100%;background:'+(i===0?'#facc15':'#60a5fa')+'"></div></div><span style="width:46px;text-align:right">'+pct.toFixed(1)+'%</span></div>';
    }).join('');
  }
  if(tSl){ tSl.oninput=updT; updT(); }
})();
