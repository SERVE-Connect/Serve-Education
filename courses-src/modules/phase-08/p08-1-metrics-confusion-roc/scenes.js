(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* 20 sample cases: [prob, true_label] */
  var CASES = [
    [0.95,1],[0.91,1],[0.86,1],[0.78,1],[0.72,1],[0.64,1],[0.55,1],[0.42,1],
    [0.82,0],[0.58,0],[0.47,0],[0.38,0],[0.31,0],[0.26,0],[0.21,0],[0.16,0],[0.14,0],[0.11,0],[0.08,0],[0.05,0]
  ];
  var tau = 0.50;
  function cmAt(t){
    var tp=0, fp=0, fn=0, tn=0;
    CASES.forEach(function(c){
      var pred = c[0] >= t ? 1 : 0;
      if(pred===1 && c[1]===1) tp++;
      else if(pred===1 && c[1]===0) fp++;
      else if(pred===0 && c[1]===1) fn++;
      else tn++;
    });
    return {tp:tp, fp:fp, fn:fn, tn:tn};
  }
  function drawCM(ctx, proj, u, t){
    var m = cmAt(t);
    var cells = [
      ['TP', m.tp, -44, -30, '#34d399'],
      ['FN', m.fn,  44, -30, '#fb7185'],
      ['FP', m.fp, -44,  30, '#fbbf24'],
      ['TN', m.tn,  44,  30, '#38bdf8']
    ];
    cells.forEach(function(ce){
      var h = Math.max(10, ce[1]*9.2)*u;
      E3.box3(ctx,proj,ce[2]*u,48*u-h/2,ce[3]*u,52*u,h,40*u,ce[4]+'dd',ce[4]+'55',ce[4]+'44','#fff8');
      var lp=proj(ce[2]*u,48*u-h-11*u,ce[3]*u);
      E3.label3(ctx,ce[0]+' = '+ce[1],lp.x,lp.y,'#f8fafc',10);
    });
  }

  E3.make3D('canvas-p081-hero',{yaw:0.54,pitch:0.38,orbit:0.18,cy:0.58,render:function(ctx,st,proj,u){ drawCM(ctx,proj,u,0.5); }});
  var cC=E3.make3D('canvas-cm-3d',{yaw:0.46,pitch:0.40,orbit:0.06,cy:0.58,zoom:1.15,render:function(ctx,st,proj,u){ drawCM(ctx,proj,u,tau); }});

  var sl=(document.getElementById('thSl')||{value:50})||{value:1,textContent:'',innerHTML:''};
  function upd(){
    tau = +sl.value;
    var m = cmAt(tau);
    var prec = (m.tp+m.fp) ? m.tp/(m.tp+m.fp) : 0;
    var rec = (m.tp+m.fn) ? m.tp/(m.tp+m.fn) : 0;
    var f1 = (prec+rec) ? 2*prec*rec/(prec+rec) : 0;
    var acc = (m.tp+m.tn)/CASES.length;
    ((document.getElementById('thLbl')||{})||{}).textContent= tau.toFixed(2);
    (document.getElementById('cmCounts')||{}).textContent= 'TP='+m.tp+' · FP='+m.fp+' · FN='+m.fn+' · TN='+m.tn;
    (document.getElementById('cmMetrics')||{}).textContent= 'Precision='+Math.round(prec*100)+'% · Recall='+Math.round(rec*100)+'% · F1='+f1.toFixed(2)+' · Acc='+Math.round(acc*100)+'%';
    if(cC) cC.redraw(); C.award('explorer');
  }
  if(sl){ sl.oninput=upd; upd(); }
})();
