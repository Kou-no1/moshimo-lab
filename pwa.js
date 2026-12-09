/* Optional offline shell; learning data is managed separately by existing modules. */
(() => {
  const status = document.getElementById('offline-status');
  if (!status) return;
  const show = text => { status.textContent = text; };
  if (!window.isSecureContext || !('serviceWorker' in navigator)) {
    show('オフライン準備はHTTPSまたはlocalhostで利用できます。'); return;
  }
  let registration;
  let failed = false;
  const render = () => {
    if (registration?.waiting) show('更新版の準備完了。研究記録を保存し、すべてのアプリ画面を閉じてから開き直してください。');
    else if (failed) show('オフラインの準備に失敗しました。オンラインで開き直してください。');
    else if (navigator.serviceWorker.controller) show(navigator.onLine ? 'オフライン準備済み（端末のキャッシュを保持している場合）' : 'オフライン利用中。学習記録はこの端末に保存されます。');
    else show(navigator.onLine ? 'オフライン用の教材を準備しています…' : '初回の準備にはインターネット接続が必要です。');
  };
  window.addEventListener('online', render); window.addEventListener('offline', render);
  navigator.serviceWorker.addEventListener('controllerchange', render);
  render();
  navigator.serviceWorker.register('./sw.js', {scope:'./', updateViaCache:'none'}).then(reg => {
    registration = reg;
    const watch = () => {
      const worker = reg.installing;
      if (worker) worker.addEventListener('statechange', () => { if (worker.state === 'redundant' && !reg.active) failed = true; render(); });
      render();
    };
    reg.addEventListener('updatefound', watch); watch();
    navigator.serviceWorker.ready.then(render);
  }).catch(() => { failed = true; render(); });
})();
