/* Shared zero-dependency 2D-canvas 3D projection engine for Margdarshak v3 labs */
window.SERVE3D = (function(){
  'use strict';
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var userPaused = prefersReduced;
  var ctrls = [];

  function setPaused(p){
    userPaused = !!p;
    document.body.classList.toggle('motion-paused', userPaused);
    ctrls.forEach(function(c){ c.setPaused(userPaused); });
  }

  function isPaused(){ return userPaused; }

  function make3D(canvasId, opts){
    var canvas = document.getElementById(canvasId);
    if(!canvas) return null;
    var ctx = canvas.getContext('2d');
    var baseZoom = opts.zoom != null ? Math.max(1.12, opts.zoom) : 1.18;
    var st = {
      yaw: opts.yaw != null ? opts.yaw : 0.52,
      pitch: opts.pitch != null ? opts.pitch : 0.34,
      tyaw: opts.yaw != null ? opts.yaw : 0.52,
      tpitch: opts.pitch != null ? opts.pitch : 0.34,
      uzoom: 1.0,
      time: 0, drag: false, lx: 0, ly: 0,
      w: 500, h: 280, dpr: 1, visible: true, raf: null, last: performance.now()
    };
    function setUZoom(z){
      st.uzoom = Math.max(0.65, Math.min(2.25, Math.round(z * 100) / 100));
      var lbl = canvas.parentElement && canvas.parentElement.querySelector('.viz3d-zlbl');
      if(lbl) lbl.textContent = Math.round(st.uzoom * 100) + '%';
      draw(0);
    }
    if(canvas.parentElement && canvas.parentElement.classList && canvas.parentElement.classList.contains('viz3d-stage') && !canvas.parentElement.querySelector('.viz3d-zoom')){
      var zBar = document.createElement('div');
      zBar.className = 'viz3d-zoom';
      zBar.setAttribute('role', 'group');
      zBar.setAttribute('aria-label', '3D view zoom controls');
      zBar.innerHTML = '<button type="button" data-z="-1" aria-label="Zoom out" title="Zoom out">−</button><span class="viz3d-zlbl">100%</span><button type="button" data-z="1" aria-label="Zoom in" title="Zoom in">+</button><button type="button" data-z="0" aria-label="Reset zoom" title="Reset view">⟲</button>';
      zBar.addEventListener('pointerdown', function(ev){ ev.stopPropagation(); });
      zBar.addEventListener('click', function(ev){
        ev.stopPropagation();
        var btn = ev.target.closest && ev.target.closest('button[data-z]');
        if(!btn) return;
        var act = +btn.dataset.z;
        if(act === 0){ st.tyaw = opts.yaw != null ? opts.yaw : 0.52; st.tpitch = opts.pitch != null ? opts.pitch : 0.34; setUZoom(1.0); }
        else setUZoom(st.uzoom + act * 0.2);
      });
      canvas.parentElement.appendChild(zBar);
    }
    canvas.addEventListener('wheel', function(e){
      if(!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      setUZoom(st.uzoom + (e.deltaY < 0 ? 0.12 : -0.12));
    }, { passive: false });
    function resize(){
      var parent = canvas.parentElement;
      var w = parent ? parent.clientWidth : canvas.getBoundingClientRect().width;
      var h = parent ? parent.clientHeight : canvas.getBoundingClientRect().height;
      if(w < 10 || h < 10) return;
      st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      st.w = w; st.h = h;
      canvas.width = Math.round(w * st.dpr);
      canvas.height = Math.round(h * st.dpr);
      draw(0);
    }
    if(window.ResizeObserver) new ResizeObserver(resize).observe(canvas.parentElement || canvas);
    window.addEventListener('resize', resize);

    canvas.addEventListener('pointerdown', function(e){
      st.drag = true; st.lx = e.clientX; st.ly = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch(err){}
    });
    canvas.addEventListener('pointermove', function(e){
      if(!st.drag) return;
      st.tyaw += (e.clientX - st.lx) * 0.009;
      st.tpitch = Math.max(-1.08, Math.min(1.08, st.tpitch + (e.clientY - st.ly) * 0.007));
      st.lx = e.clientX; st.ly = e.clientY;
      if(userPaused){ st.yaw = st.tyaw; st.pitch = st.tpitch; draw(0); }
    });
    function end(){ st.drag = false; }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);

    function proj(x, y, z){
      var cy=Math.cos(st.yaw), sy=Math.sin(st.yaw), cp=Math.cos(st.pitch), sp=Math.sin(st.pitch);
      var x1=x*cy-z*sy, z1=x*sy+z*cy;
      var y2=y*cp-z1*sp, z2=y*sp+z1*cp;
      var fov = opts.fov || 560, denom = fov + z2 + 390;
      var zoom = baseZoom * st.uzoom;
      var s = (denom > 40 ? fov / denom : 0.01) * zoom;
      return { x: st.w*0.5 + x1*s, y: st.h*(opts.cy || 0.5) + y2*s, z: z2, s: s };
    }
    function draw(dt){
      if(!userPaused){
        st.time += dt;
        if(!st.drag && opts.orbit) st.tyaw += opts.orbit * dt;
      }
      st.yaw += (st.tyaw - st.yaw) * (userPaused ? 1 : Math.min(1, dt * 8));
      st.pitch += (st.tpitch - st.pitch) * (userPaused ? 1 : Math.min(1, dt * 8));
      ctx.save(); ctx.scale(st.dpr, st.dpr);
      ctx.clearRect(0, 0, st.w, st.h);
      var u = Math.min(st.w, st.h) / 310;
      opts.render(ctx, st, proj, u);
      ctx.restore();
    }
    function tick(now){
      st.raf = null;
      if(!st.visible) return;
      var dt = Math.min(0.05, (now - st.last) / 1000); st.last = now;
      draw(dt);
      if(!userPaused || st.drag) st.raf = requestAnimationFrame(tick);
    }
    function start(){ if(st.raf == null && st.visible){ st.last = performance.now(); st.raf = requestAnimationFrame(tick); } }
    function stop(){ if(st.raf != null){ cancelAnimationFrame(st.raf); st.raf = null; } }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){
        st.visible = es.some(function(e){ return e.isIntersecting; });
        if(st.visible){ resize(); if(!userPaused) start(); } else stop();
      }, { rootMargin: '120px' }).observe(canvas);
    }
    resize(); draw(0); if(!userPaused) start();
    var ctrl = {
      redraw: function(){ draw(0); if(!userPaused) start(); },
      setPaused: function(p){ if(p){ stop(); draw(0); } else start(); },
      setAngle: function(y, p){ st.tyaw = y; st.tpitch = p; if(userPaused){ st.yaw = y; st.pitch = p; } draw(0); },
      setZoom: setUZoom,
      getZoom: function(){ return st.uzoom; }
    };
    ctrls.push(ctrl);
    return ctrl;
  }

  function line3(ctx, a, b, col, lw){
    ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
    ctx.strokeStyle=col; ctx.lineWidth=lw||1; ctx.stroke();
  }
  function poly3(ctx, pts, fill, stroke, lw){
    ctx.beginPath();
    pts.forEach(function(p,k){ k?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y); });
    ctx.closePath();
    if(fill){ ctx.fillStyle=fill; ctx.fill(); }
    if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=lw||1; ctx.stroke(); }
  }
  function box3(ctx, proj, cx, cy, cz, sx, sy, sz, topC, sideC, frontC, stroke){
    var hx=sx/2, hy=sy/2, hz=sz/2;
    var v=[
      proj(cx-hx,cy-hy,cz-hz), proj(cx+hx,cy-hy,cz-hz), proj(cx+hx,cy-hy,cz+hz), proj(cx-hx,cy-hy,cz+hz),
      proj(cx-hx,cy+hy,cz-hz), proj(cx+hx,cy+hy,cz-hz), proj(cx+hx,cy+hy,cz+hz), proj(cx-hx,cy+hy,cz+hz)
    ];
    poly3(ctx,[v[4],v[5],v[6],v[7]],sideC,stroke,0.7);
    poly3(ctx,[v[0],v[1],v[5],v[4]],sideC,stroke,0.8);
    poly3(ctx,[v[1],v[2],v[6],v[5]],frontC,stroke,0.8);
    poly3(ctx,[v[2],v[3],v[7],v[6]],sideC,stroke,0.8);
    poly3(ctx,[v[3],v[0],v[4],v[7]],frontC,stroke,0.8);
    poly3(ctx,[v[0],v[1],v[2],v[3]],topC,stroke,0.9);
  }
  function sphere3(ctx, p, r, col, glowCol){
    if(glowCol){
      ctx.beginPath(); ctx.arc(p.x,p.y,r*1.9,0,Math.PI*2); ctx.fillStyle=glowCol; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fillStyle=col; ctx.fill();
  }
  function label3(ctx, text, x, y, col, size, align){
    ctx.font = '700 ' + (size || 10.5) + 'px "DM Mono",monospace';
    ctx.fillStyle = col || '#e2eeff';
    ctx.textAlign = align || 'center';
    ctx.fillText(text, x, y);
    ctx.textAlign = 'left';
  }

  return {
    make3D: make3D, line3: line3, poly3: poly3, box3: box3, sphere3: sphere3, label3: label3,
    setPaused: setPaused, isPaused: isPaused, prefersReduced: prefersReduced
  };
})();
