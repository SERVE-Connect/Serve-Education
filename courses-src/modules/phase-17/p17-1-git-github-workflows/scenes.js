(function(){
  'use strict';
  var E3 = window.SERVE3D, C = window.SERVE_CORE;
  if(!E3 || !C) return;

  function initState(){
    return {
      commits: [
        {id:'c0', b:'main', x:-100, y:0, z:0, p:[], lbl:'init'},
        {id:'c1', b:'main', x:-55,  y:0, z:0, p:['c0'], lbl:'eda'}
      ],
      headBranch: 'main',
      hasFeat: false,
      featBase: null,
      branches: {main:'c1'},
      nextX: -10,
      seq: 2
    };
  }
  var G = initState();

  function drawGraph(ctx, proj, u, stObj, t){
    // Draw rails & edges
    var byId = {};
    stObj.commits.forEach(function(c){ byId[c.id] = c; });
    stObj.commits.forEach(function(c){
      c.p.forEach(function(pid){
        var p = byId[pid];
        if(!p) return;
        var col = (c.b === 'feat' || p.b === 'feat') ? '#f472b6cc' : '#38bdf8cc';
        E3.line3(ctx, proj(p.x*u, p.y*u, p.z*u), proj(c.x*u, c.y*u, c.z*u), col, 3.0);
      });
    });
    // Draw commit spheres
    var headId = stObj.branches[stObj.headBranch];
    stObj.commits.forEach(function(c, i){
      var isHead = (c.id === headId);
      var bob = Math.sin(t*2.4 + i*0.6) * (isHead ? 2.5 : 1.0);
      var sp = proj(c.x*u, (c.y + bob)*u, c.z*u);
      var col = c.b === 'feat' ? '#f472b6' : '#38bdf8';
      if(c.p.length > 1) col = '#34d399';
      E3.sphere3(ctx, sp, (isHead ? 9.5 : 7.0)*u, col, isHead ? col+'55' : null);
      E3.label3(ctx, c.lbl, sp.x, sp.y + 18*u, '#cbd5e1', 7.4);
      if(isHead){
        E3.label3(ctx, 'HEAD (' + stObj.headBranch + ')', sp.x, sp.y - 16*u, '#facc15', 8.2);
      }
    });
  }

  // Hero fixed graph showing a clean branched + merged PR history
  var HERO = {
    headBranch: 'main',
    branches: {main:'m1'},
    commits: [
      {id:'h0', b:'main', x:-100, y:0,   z:0,  p:[], lbl:'init'},
      {id:'h1', b:'main', x:-50,  y:0,   z:0,  p:['h0'], lbl:'eda'},
      {id:'hf', b:'feat', x:  0,  y:-34, z:28, p:['h1'], lbl:'xgb'},
      {id:'h2', b:'main', x: 10,  y:0,   z:0,  p:['h1'], lbl:'docs'},
      {id:'m1', b:'main', x: 75,  y:0,   z:0,  p:['h2','hf'], lbl:'PR merge'}
    ]
  };
  E3.make3D('canvas-p171-hero', {yaw:0.30, pitch:0.26, orbit:0.12, cy:0.55, render:function(ctx,st,proj,u){ drawGraph(ctx,proj,u,HERO,st.time); }});
  var cG = E3.make3D('canvas-git-3d', {yaw:0.24, pitch:0.24, orbit:0.04, cy:0.56, zoom:1.06, render:function(ctx,st,proj,u){ drawGraph(ctx,proj,u,G,st.time); }});

  function updatePill(msg){
    var pill = document.getElementById('gitPill');
    if(pill) pill.textContent = msg || ('HEAD → ' + G.headBranch + ' · ' + G.commits.length + ' commits' + (G.hasFeat ? ' · Active: main & feat/xgb' : ''));
  }

  var btnC = document.getElementById('gitCommitBtn');
  if(btnC){
    btnC.onclick = function(){
      if(G.commits.length >= 9){ updatePill('Graph full! Click Merge or Reset to start fresh.'); return; }
      var id = 'c' + G.seq++;
      var parent = G.branches[G.headBranch];
      var isFeat = (G.headBranch === 'feat/xgb');
      G.commits.push({
        id:id, b:isFeat?'feat':'main',
        x:G.nextX, y:isFeat?-36:0, z:isFeat?28:0,
        p:[parent], lbl:isFeat?'feat#'+G.seq:'fix#'+G.seq
      });
      G.branches[G.headBranch] = id;
      G.nextX += 38;
      updatePill('Committed ' + id + ' on ' + G.headBranch + '!');
      (cG&&cG.redraw()); C.award('explorer');
    };
    document.getElementById('gitBranchBtn').onclick = function(){
      if(G.hasFeat){ updatePill('Branch feat/xgb already exists — use Switch HEAD or Merge!'); return; }
      G.hasFeat = true;
      G.branches['feat/xgb'] = G.branches.main;
      G.headBranch = 'feat/xgb';
      updatePill('Created & switched to feat/xgb (branched off ' + G.branches.main + ')!');
      (cG&&cG.redraw()); C.award('explorer');
    };
    document.getElementById('gitSwitchBtn').onclick = function(){
      if(!G.hasFeat){ updatePill('Create feat/xgb first!'); return; }
      G.headBranch = (G.headBranch === 'main') ? 'feat/xgb' : 'main';
      updatePill('Switched HEAD → ' + G.headBranch);
      (cG&&cG.redraw()); C.award('explorer');
    };
    document.getElementById('gitMergeBtn').onclick = function(){
      if(!G.hasFeat){ updatePill('Nothing to merge yet — create feat/xgb & commit first!'); return; }
      if(G.branches['feat/xgb'] === G.branches.main){ updatePill('Already up to date!'); return; }
      var id = 'm' + G.seq++;
      G.commits.push({id:id, b:'main', x:G.nextX, y:0, z:0, p:[G.branches.main, G.branches['feat/xgb']], lbl:'merge'});
      G.branches.main = id;
      G.branches['feat/xgb'] = id;
      G.headBranch = 'main';
      G.nextX += 38;
      updatePill('Merged feat/xgb → main via 3-way merge commit ' + id + '!');
      (cG&&cG.redraw()); C.award('explorer');
    };
    document.getElementById('gitResetBtn').onclick = function(){
      G = initState();
      updatePill();
      (cG&&cG.redraw());
    };
  }

  var cfBox = document.getElementById('cfBox'), cfMsg = document.getElementById('cfMsg');
  Array.prototype.slice.call(document.querySelectorAll('[data-cf]')).forEach(function(btn){
    btn.onclick = function(){
      var k = btn.dataset.cf;
      if(k === 'ours'){
        cfBox.textContent = 'FRAUD_THRESHOLD = 0.50';
        cfMsg.textContent = 'Cleanly resolved keeping main (0.50). Next: git add config.py && git commit.';
      } else if(k === 'theirs'){
        cfBox.textContent = 'FRAUD_THRESHOLD = 0.35  # validated +9% recall on holdout';
        cfMsg.textContent = 'Best choice here! Validated recall gain kept, zero conflict markers remaining!';
      } else {
        cfBox.textContent = '<<<<<<< HEAD\nFRAUD_THRESHOLD = 0.50\n=======\nFRAUD_THRESHOLD = 0.35\n>>>>>>> feat/recall-boost';
        cfMsg.textContent = 'SyntaxError! Python crashes if you leave Git conflict markers in the file!';
      }
      C.award('explorer');
    };
  });
})();
