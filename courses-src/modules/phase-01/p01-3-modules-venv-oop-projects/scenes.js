(function(){
  'use strict';
  var E3=window.SERVE3D, C=window.SERVE_CORE; if(!E3||!C) return;

  E3.make3D('canvas-p013-hero',{yaw:0.52,pitch:0.32,orbit:0.22,cy:0.54,render:function(ctx,st,proj,u){
    // Two isolated virtual env pods
    [-58,58].forEach(function(cx,i){
      var col=i?'#a78bfa':'#67e8f9';
      E3.box3(ctx,proj,cx*u,8*u,0,74*u,74*u,58*u,col+'30',col+'1a',col+'24',col);
      var p=proj(cx*u,8*u,0);
      E3.label3(ctx,i?'venv B':'venv A',p.x,p.y-12*u,'#fff',11);
      E3.label3(ctx,i?'pandas 2.2':'pandas 1.5',p.x,p.y+8*u,col,9.5);
    });
  }});

  var oopMode='blueprint';
  var INFO={
    blueprint:'Class = Blueprint · Defines __init__ attributes & methods',
    instances:'3 independent objects in memory — each holds its own self.score!',
    inherit:'Scholar(Student) inherits name/score/passed() and adds badge()'
  };
  var cOop=E3.make3D('canvas-oop-3d',{yaw:0.44,pitch:0.32,orbit:0.09,cy:0.52,render:function(ctx,st,proj,u){
    if(oopMode==='blueprint'){
      E3.box3(ctx,proj,0,0,0,164*u,106*u,46*u,'#67e8f938','#1d4ed844','#0284c738','#67e8f9');
      var t=proj(0,-30*u,25*u), m=proj(0,8*u,25*u);
      E3.label3(ctx,'class Student:',t.x,t.y,'#ffbe55',12);
      E3.label3(ctx,'name · score · passed()',m.x,m.y,'#e2eeff',10);
    } else if(oopMode==='instances'){
      [['Aarav',78,'#67e8f9',-92],['Diya',94,'#34d399',0],['Kabir',45,'#fb7185',92]].forEach(function(o,k){
        var y=Math.sin(st.time*2+k)*5*u;
        E3.box3(ctx,proj,o[3]*u,y,0,70*u,68*u,48*u,o[2]+'cc',o[2]+'55',o[2]+'44','#fff7');
        var p=proj(o[3]*u,y,26*u);
        E3.label3(ctx,o[0],p.x,p.y-6,'#041226',10.5);
        E3.label3(ctx,'score='+o[1],p.x,p.y+10,'#041226',9.5);
      });
    } else {
      var top=proj(0,-42*u,0), bot=proj(0,44*u,0);
      E3.line3(ctx,top,bot,'#ffbe55',2.5);
      E3.box3(ctx,proj,0,-42*u,0,138*u,44*u,42*u,'#67e8f9cc','#0284c777','#0369a188','#fff7');
      E3.box3(ctx,proj,0,44*u,0,156*u,46*u,42*u,'#a78bfacc','#6d28d977','#5b21b688','#fff7');
      E3.label3(ctx,'Parent: Student',top.x,top.y+4,'#041226',10.5);
      E3.label3(ctx,'Child: Scholar (+badge())',bot.x,bot.y+4,'#041226',10);
    }
  }});
  Array.prototype.slice.call(document.querySelectorAll('[data-oop]')).forEach(function(b){
    b.onclick=function(){
      oopMode=b.dataset.oop;
      Array.prototype.slice.call(document.querySelectorAll('[data-oop]')).forEach(function(x){ x.classList.toggle('on',x===b); });
      (document.getElementById('oopInfo')||{}).textContent=INFO[oopMode];
      cOop.redraw(); C.award('explorer');
    };
  });
})();
