/* Security guard against scraped/rehosted copies + Margdarshak postMessage bridge */
(function(){
  'use strict';
  try {
    var h = (window.location && window.location.hostname) || '';
    var p = (window.location && window.location.protocol) || '';
    var isTrusted =
      p === 'about:' ||
      p === 'blob:' ||
      h === '' ||
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === 'margdarshak.web.app' ||
      h === 'margdarshak.firebaseapp.com' ||
      /\.web\.app$/.test(h) && h.indexOf('margdarshak') !== -1 ||
      /\.firebaseapp\.com$/.test(h) && h.indexOf('margdarshak') !== -1;
    if(!isTrusted){
      document.addEventListener('DOMContentLoaded', function(){
        var b = document.createElement('div');
        b.className = 'tamper-banner';
        b.innerHTML = '⚠️ Unofficial copy detected (' + h.replace(/[<>&"]/g,'') + '). For authentic, virus-free interactive courses and verified certificates, open <a href="https://margdarshak.web.app/learn" target="_blank" rel="noopener">margdarshak.web.app</a>.';
        document.body.insertBefore(b, document.body.firstChild);
      });
    }
  } catch(e){}
})();
