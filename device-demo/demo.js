/* device-demo/demo.js */
(() => {
  const url = new URL(location);
  // dev‑mode 켜기
  if (url.searchParams.get('devMode') === '1') {
    document.body.classList.add('dev-mode');
  }
  // 초기 모드 (쿼리 없으면 desktop)
  const initMode = url.searchParams.get('mode') || 'desktop';
  document.body.dataset.deviceMode = initMode;

  const btns = document.querySelectorAll('.device-mode-btn');
  btns.forEach(b => b.addEventListener('click', () => {
    const m = b.dataset.mode;
    document.body.dataset.deviceMode = m;
    btns.forEach(btn => btn.classList.toggle('active', btn===b));
    document.getElementById('demo-device').textContent = m.toUpperCase();
  }));
})();
