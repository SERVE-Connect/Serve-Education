(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* Hero: Stacked layered DataFrame blocks */
  E3.make3D('canvas-p042-hero', {yaw:0.54, pitch:0.32, orbit:0.18, cy:0.54, render:function(ctx,st,proj,u){
    var cols=['#818cf8','#34d399','#ffbe55','#60a5fa'];
    var lbls=['city','cat','price','qty'];
    for(var r=0; r<4; r++){
      for(var c=0; c<4; c++){
        var x=(c-1.5)*34*u, y=(r-1.5)*22*u + Math.sin(st.time*2+c*0.5)*3*u;
        E3.box3(ctx, proj, x, y, 0, 28*u, 15*u, 22*u, cols[c]+'cc', cols[c]+'55', cols[c]+'44', '#fff6');
        if(r===0){ var p=proj(x,y-14*u,0); E3.label3(ctx,lbls[c],p.x,p.y,'#e2e8f0',8.5); }
      }
    }
  }});

  /* 3D Split-Apply-Combine */
  var gbStage = 0;
  var MSG = [
    'Stage 0: Mixed orders stacked inside one unsorted DataFrame',
    'Stage 1 (SPLIT): Rows separate into City groups (Pune, Mumbai, Bengaluru, Delhi)',
    'Stage 2 (APPLY): sum() compresses each city stack into one total bar',
    'Stage 3 (COMBINE): Tidy 4-row summary DataFrame sorted by revenue!'
  ];
  var GROUPS = [
    {n:'Pune', c:'#34d399', blocks:[18,22,16,20], total:82},
    {n:'Mumbai', c:'#60a5fa', blocks:[24,18,14], total:66},
    {n:'Bengaluru', c:'#ffbe55', blocks:[16,20], total:44},
    {n:'Delhi', c:'#a78bfa', blocks:[18,15], total:36}
  ];
  var cG = E3.make3D('canvas-gb-3d', {yaw:0.42, pitch:0.32, orbit:0.08, cy:0.56, render:function(ctx,st,proj,u){
    if(gbStage === 0){
      var flat = [0,1,2,3,0,1,0,2,1,0,3];
      flat.forEach(function(gi, i){
        var y = (52 - i*10)*u, g = GROUPS[gi];
        E3.box3(ctx, proj, 0, y, 0, 88*u, 8*u, 30*u, g.c+'dd', g.c+'55', g.c+'44', '#fff5');
      });
      var lp = proj(0, -68*u, 0); E3.label3(ctx, 'df (unsorted rows)', lp.x, lp.y, '#e2e8f0', 9.5);
    } else if(gbStage === 1){
      GROUPS.forEach(function(g, gi){
        var x = (-90 + gi*60)*u;
        g.blocks.forEach(function(bh, bi){
          var y = (50 - bi*20)*u;
          E3.box3(ctx, proj, x, y, 0, 38*u, 15*u, 26*u, g.c+'dd', g.c+'55', g.c+'44', '#fff7');
        });
        var lp = proj(x, 68*u, 14*u); E3.label3(ctx, g.n, lp.x, lp.y, g.c, 9.5);
      });
    } else {
      GROUPS.forEach(function(g, gi){
        var x = gbStage===3 ? (-78 + gi*52)*u : (-90 + gi*60)*u;
        var h = g.total * 1.15 * u;
        var z = gbStage===3 ? 0 : Math.sin(st.time*2+gi)*4*u;
        E3.box3(ctx, proj, x, 50*u-h/2, z, gbStage===3?40*u:34*u, h, 26*u, g.c+'ee', g.c+'55', g.c+'44', '#fff');
        var tp = proj(x, 50*u-h-12*u, z), bp = proj(x, 66*u, z+12*u);
        E3.label3(ctx, '₹'+(g.total/10).toFixed(1)+'k', tp.x, tp.y, '#f8fafc', 9.0);
        E3.label3(ctx, g.n, bp.x, bp.y, g.c, 9.2);
      });
    }
  }});
  Array.prototype.slice.call(document.querySelectorAll('[data-gb]')).forEach(function(b){
    b.onclick = function(){
      gbStage = +b.dataset.gb;
      Array.prototype.slice.call(document.querySelectorAll('[data-gb]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      (document.getElementById('gbStageLbl')||{}).textContent= MSG[gbStage];
      cG.redraw(); C.award('explorer');
    };
  });

  /* Interactive Pivot Table Preview */
  var SAMPLE = [
    {city:'Pune', cat:'Groceries', rev:2390, mins:12},
    {city:'Pune', cat:'Electronics', rev:7596, mins:14},
    {city:'Pune', cat:'Beverages', rev:700, mins:11},
    {city:'Mumbai', cat:'Groceries', rev:3000, mins:16.5},
    {city:'Mumbai', cat:'Electronics', rev:2499, mins:19},
    {city:'Bengaluru', cat:'Beverages', rev:840, mins:12},
    {city:'Bengaluru', cat:'Electronics', rev:1797, mins:17},
    {city:'Delhi', cat:'Groceries', rev:640, mins:48},
    {city:'Delhi', cat:'Electronics', rev:2499, mins:14}
  ];
  var CNT = {'Pune|Groceries':2,'Pune|Electronics':2,'Pune|Beverages':1,'Mumbai|Groceries':2,'Mumbai|Electronics':1,'Bengaluru|Beverages':1,'Bengaluru|Electronics':1,'Delhi|Groceries':1,'Delhi|Electronics':1};
  function drawPivot(mode){
    var cities=['Pune','Mumbai','Bengaluru','Delhi'], cats=['Beverages','Electronics','Groceries'];
    var html='<table><thead><tr><th>city \\ cat</th>'+cats.map(function(c){return '<th>'+c+'</th>';}).join('')+'</tr></thead><tbody>';
    cities.forEach(function(ct){
      html += '<tr><td><b>'+ct+'</b></td>';
      cats.forEach(function(ca){
        var hit = SAMPLE.filter(function(r){ return r.city===ct && r.cat===ca; })[0];
        var val = '0';
        if(hit){
          if(mode==='sum') val = '₹'+hit.rev.toLocaleString();
          else if(mode==='cnt') val = String(CNT[ct+'|'+ca] || 1);
          else val = hit.mins + ' min';
        }
        html += '<td>'+val+'</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    document.getElementById('pivHost').innerHTML = html;
  }
  drawPivot('sum');
  Array.prototype.slice.call(document.querySelectorAll('[data-piv]')).forEach(function(b){
    b.onclick = function(){
      Array.prototype.slice.call(document.querySelectorAll('[data-piv]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      drawPivot(b.dataset.piv); C.award('explorer');
    };
  });
})();
