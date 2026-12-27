(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  /* Hero: 3D ndarray matrix cube glowing slice */
  E3.make3D('canvas-p041-hero', {yaw:0.58, pitch:0.36, orbit:0.20, cy:0.54, render:function(ctx,st,proj,u){
    var activeRow = Math.floor(st.time * 1.1) % 3;
    for(var r=0; r<3; r++){
      for(var c=0; c<3; c++){
        for(var d=0; d<3; d++){
          var x = (c-1)*32*u, y = (r-1)*30*u, z = (d-1)*32*u;
          var hi = (r === activeRow);
          var col = hi ? '#60a5fa' : (d===2 ? '#34d399' : '#334155');
          var al = hi ? 'dd' : '55';
          E3.box3(ctx, proj, x, y, z, 22*u, 20*u, 22*u, col+al, col+'44', col+'33', hi?'#fff':'#fff3');
        }
      }
    }
    var lp = proj(0, -68*u, 0);
    E3.label3(ctx, 'shape (3, 3, 3) · slice [' + activeRow + ', :, :]', lp.x, lp.y, '#93c5fd', 9.2);
  }});

  /* 3D Tensor Broadcasting Visualizer */
  var bMode = 'row';
  var BINFO = {
    row:    ['Result Shape: (4, 3) · VALID', 'Align from right: (4,3) & (1,3) → stretch axis 0 from 1 to 4 (ghost cubes).'],
    col:    ['Result Shape: (4, 3) · VALID', 'Align from right: (4,3) & (4,1) → stretch axis 1 across all 3 columns!'],
    scalar: ['Result Shape: (4, 3) · VALID', 'Scalar has shape () → broadcasts virtually into every cell of (4, 3)!'],
    outer:  ['Result Shape: (4, 1) + (1, 3) → (4, 3)', 'Both axes stretch simultaneously — creates a full pairwise grid cleanly!'],
    bad:    ['ValueError: (4, 3) vs (4,) · INCOMPATIBLE!', 'Rightmost axes are 3 and 4 (neither is 1). Reshape (4,) → (4, 1) to fix!']
  };
  var cB = E3.make3D('canvas-bcast-3d', {yaw:0.46, pitch:0.34, orbit:0.08, cy:0.54, render:function(ctx,st,proj,u){
    var R=4, Co=3;
    for(var r=0; r<R; r++){
      for(var c=0; c<Co; c++){
        var x = (c-1)*30*u, y = (r-1.5)*26*u;
        var aCol = '#60a5fa';
        if(bMode !== 'outer'){
          E3.box3(ctx, proj, -54*u+x, y, 0, 22*u, 18*u, 18*u, aCol+'cc', aCol+'55', aCol+'44', '#fff6');
        } else if(c === 0){
          E3.box3(ctx, proj, -54*u, y, 0, 22*u, 18*u, 18*u, '#60a5fadd', '#60a5fa55', '#60a5fa44', '#fff');
        } else {
          E3.box3(ctx, proj, -54*u+x, y, 0, 22*u, 18*u, 18*u, '#60a5fa30', '#60a5fa18', '#60a5fa18', '#60a5faaa');
        }
        var isOrig = (bMode==='row' && r===0) || (bMode==='col' && c===0) || (bMode==='scalar' && r===0 && c===0) || (bMode==='outer' && r===0) || (bMode==='bad' && c===0);
        if(bMode === 'bad'){
          if(r===0 && c<4){
            E3.box3(ctx, proj, 58*u+(c-1)*24*u, y, 0, 18*u, 18*u, 18*u, '#fb7185dd', '#e11d4855', '#be123c44', '#fff');
          }
          continue;
        }
        var bCol = isOrig ? '#ffbe55' : '#34d399';
        var bAlpha = isOrig ? 'ee' : '38';
        E3.box3(ctx, proj, 58*u+x, y, 0, 22*u, 18*u, 18*u, bCol+bAlpha, bCol+'28', bCol+'20', isOrig?'#fff':'#34d399bb');
      }
    }
    var pL = proj(-54*u, -64*u, 0), pR = proj(58*u, -64*u, 0), pP = proj(2*u, 0, 0);
    E3.label3(ctx, bMode==='outer' ? 'A (4, 1)' : 'A (4, 3)', pL.x, pL.y, '#93c5fd', 9.5);
    E3.label3(ctx, bMode==='bad' ? 'B (4,) — MISMATCH!' : (bMode==='row'?'B (3,) → (4,3)':(bMode==='col'?'B (4,1) → (4,3)':(bMode==='scalar'?'Scalar () → (4,3)':'B (1,3) → (4,3)'))), pR.x, pR.y, bMode==='bad'?'#fda4af':'#fde68a', 9.2);
    E3.label3(ctx, bMode==='bad' ? '✖' : '+', pP.x, pP.y, bMode==='bad'?'#fb7185':'#fff', 16);
  }});
  Array.prototype.slice.call(document.querySelectorAll('[data-bmode]')).forEach(function(b){
    b.onclick = function(){
      bMode = b.dataset.bmode;
      Array.prototype.slice.call(document.querySelectorAll('[data-bmode]')).forEach(function(x){ x.classList.toggle('on', x===b); });
      (document.getElementById('bcRes')||{}).textContent= BINFO[bMode][0];
      (document.getElementById('bcMsg')||{}).textContent= BINFO[bMode][1];
      cB.redraw(); C.award('explorer');
    };
  });

  /* Vectorization Speed Race Slider */
  var vec = document.getElementById('vecN');
  function updVec(){
    if(!vec) return;
    var p = +vec.value, n = Math.pow(10, p);
    var loopMs = n * 0.00014, npMs = Math.max(0.05, n * 0.0000028);
    if(p <= 3) npMs = 0.03;
    var spd = Math.round(loopMs / npMs);
    document.getElementById('vecNLbl').textContent = n.toLocaleString() + ' elements';
    document.getElementById('vecLoop').textContent = 'Python for-loop: ~' + (loopMs < 1 ? loopMs.toFixed(2) : Math.round(loopMs)) + ' ms';
    document.getElementById('vecNumpy').textContent = 'NumPy vectorized: ~' + (npMs < 1 ? npMs.toFixed(2) : npMs.toFixed(1)) + ' ms';
    document.getElementById('vecSpeed').textContent = 'Speedup: ~' + spd + '× faster!';
    document.getElementById('barNp').style.width = Math.max(1.5, Math.min(100, (npMs / loopMs) * 100)).toFixed(1) + '%';
  }
  if(vec){ vec.oninput = updVec; updVec(); }
})();
