(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE; if(!E3||!C) return;

  E3.make3D('canvas-p021-hero',{yaw:0.42,pitch:0.32,orbit:0.18,cy:0.58,render:function(ctx,st,proj,u){
    var base=56*u;
    for(var i=-5;i<=5;i++){
      var g=Math.exp(-i*i/6.5), h=(14+g*95*(0.9+0.1*Math.sin(st.time*2+i*0.6)))*u;
      var col=Math.abs(i)<=1?'#ffbe55':(Math.abs(i)<=3?'#67e8f9':'#a78bfa');
      E3.box3(ctx,proj,i*20*u,base-h/2,0,15*u,h,28*u,col+'dd',col+'55',col+'44','#fff6');
    }
  }});

  /* 1. Mean vs Median Salary Chase */
  var BASE=[4,5,5,6,6,6.5,7,7.5,8];
  var salS=document.getElementById('salOut');
  function updSal(){
    var v=+salS.value, arr=BASE.concat([v]).sort(function(a,b){return a-b;});
    var mean=arr.reduce(function(a,b){return a+b;},0)/arr.length;
    var med=(arr[4]+arr[5])/2;
    var sd=Math.sqrt(arr.reduce(function(a,x){return a+(x-mean)*(x-mean);},0)/arr.length);
    document.getElementById('salOutV').textContent=v+' LPA';
    document.getElementById('salStats').innerHTML=
      '<span style="color:#ffbe55">Mean: <b>₹'+mean.toFixed(1)+' LPA</b></span>'+
      '<span style="color:#34d399">Median: <b>₹'+med.toFixed(1)+' LPA</b></span>'+
      '<span style="color:#67e8f9">Std Dev: <b>₹'+sd.toFixed(1)+'</b></span>'+
      '<span style="color:#c084fc">Skew: <b>'+(mean>med+1.5?'Right-skewed!':'Balanced')+'</b></span>';
    function X(x){ return 22+(x/125)*376; }
    var s='<line x1="22" y1="62" x2="398" y2="62" stroke="rgba(148,163,184,0.4)"/>';
    arr.forEach(function(x){ s+='<circle cx="'+X(x).toFixed(1)+'" cy="62" r="5" fill="#67e8f9" opacity="0.85"/>'; });
    s+='<line x1="'+X(med).toFixed(1)+'" y1="24" x2="'+X(med).toFixed(1)+'" y2="74" stroke="#34d399" stroke-width="2.5"/><text x="'+X(med).toFixed(1)+'" y="18" text-anchor="middle" fill="#34d399" font-size="9.5" font-family="DM Mono,monospace">MED</text>';
    s+='<line x1="'+X(mean).toFixed(1)+'" y1="30" x2="'+X(mean).toFixed(1)+'" y2="74" stroke="#ffbe55" stroke-width="2.5"/><text x="'+X(mean).toFixed(1)+'" y="89" text-anchor="middle" fill="#ffbe55" font-size="9.5" font-family="DM Mono,monospace">MEAN</text>';
    document.getElementById('salSvg').innerHTML=s;
  }
  salS.addEventListener('input',updSal); updSal();

  /* 2. 3D CLT Sampling Tower */
  var pop='skew', cltN=1, bins=new Array(15).fill(0);
  function sampleOne(){
    if(pop==='skew') return Math.pow(Math.random(), 2.6); // right-skewed
    return Math.random(); // uniform
  }
  function drawClt(){
    bins=new Array(15).fill(0);
    for(var s=0;s<400;s++){
      var sum=0; for(var k=0;k<cltN;k++) sum+=sampleOne();
      var avg=sum/cltN;
      var bi=Math.min(14,Math.max(0,Math.floor(avg*15)));
      bins[bi]++;
    }
    var msg=cltN===1?'Raw '+pop+' population (n=1)':('n='+cltN+' sample means → '+(cltN>=10?'Notice the bell curve emerging!':'getting more symmetric…'));
    (document.getElementById('cltInfo')||{}).textContent=msg;
    if(cClt) cClt.redraw();
  }
  var cClt=E3.make3D('canvas-clt-3d',{yaw:0.32,pitch:0.32,orbit:0.06,cy:0.65,render:function(ctx,st,proj,u){
    var base=52*u, mx=Math.max(1,Math.max.apply(null,bins));
    E3.poly3(ctx,[proj(-155*u,base,-38*u),proj(155*u,base,-38*u),proj(155*u,base,38*u),proj(-155*u,base,38*u)],'rgba(10,22,46,0.82)','rgba(103,232,249,0.28)',1.1);
    bins.forEach(function(cnt,i){
      var h=Math.max(2*u,(cnt/mx)*128*u), x=(-140+i*20)*u;
      var col=cltN>=10?'#c084fc':'#67e8f9';
      E3.box3(ctx,proj,x,base-h/2,0,15*u,h,26*u,col+'dd',col+'66',col+'44','#fff6');
    });
  }});
  ((document.getElementById('cltN')||{value:1})||{}).oninput=function(){ cltN=+this.value; ((document.getElementById('cltNV')||{})||{}).textContent=cltN; drawClt(); C.award('explorer'); };
  (document.getElementById('btnDrawClt')||{}).onclick=function(){ drawClt(); C.award('explorer'); };
  Array.prototype.slice.call(document.querySelectorAll('[data-pop]')).forEach(function(b){
    b.onclick=function(){ pop=b.dataset.pop; Array.prototype.slice.call(document.querySelectorAll('[data-pop]')).forEach(function(x){ x.classList.toggle('on',x===b); }); drawClt(); };
  });
  drawClt();

  /* 3. Playground */
  var PG="import statistics as st\nsalaries = [4.5, 5.2, 5.8, 6.0, 6.4, 7.0, 7.5, 8.2, 9.0, 48.0]\nprint('Mean:  ', round(st.mean(salaries), 2), 'LPA')\nprint('Median:', round(st.median(salaries), 2), 'LPA')\nprint('StdDev:', round(st.stdev(salaries), 2), 'LPA')\n";
  var FB="Mean:   10.76 LPA\nMedian: 6.7 LPA\nStdDev: 13.16 LPA";
  var ta=document.getElementById('pgP021'); ta.value=PG; C.tabKey(ta);
  document.getElementById('pgP021Reset').onclick=function(){ ta.value=PG; document.getElementById('pgP021Out').textContent='Output appears here…'; };
  document.getElementById('pgP021Run').onclick=function(){
    var b=this, out=document.getElementById('pgP021Out'), st=document.getElementById('pgP021State');
    b.disabled=true; st.textContent='Running…';
    window.SERVE_PY.run(ta.value,'').then(function(r){ out.textContent=r.timeout?'Timed out.':(r.error?'⚠ '+window.SERVE_PY.friendlyErr(r.error):(r.out||'(no output)')); })
      .catch(function(){ out.textContent=ta.value===PG?FB+'\n\n(Offline fallback)':'Reconnect to run edited code.'; })
      .then(function(){ b.disabled=false; st.textContent=''; });
  };
})();
