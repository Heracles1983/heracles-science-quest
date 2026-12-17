'use strict';
(() => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const scope = new URL('./', document.baseURI).href;
  function info(text) {
    const el = document.getElementById('offline-info');
    if (el) el.textContent = text;
    document.body.dataset.offlineStatus = text;
  }
  info('离线资源准备中，请保持联网。');
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', {scope: './', updateViaCache: 'none'});
      const ready = await navigator.serviceWorker.ready;
      if (reg.scope === scope && ready.scope === scope) {
        info('离线资源已就绪，可将本页添加到主屏幕。查看外部资料需要联网。');
      }
    } catch {
      info('当前浏览器暂未启用离线缓存，联网时可正常游玩。');
    }
  }, {once:true});
})();
