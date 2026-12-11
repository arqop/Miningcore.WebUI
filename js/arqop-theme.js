(() => {
  const root = document.documentElement;
  const update = theme => {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#101713' : '#f4efdf');
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
      const label = button.querySelector('[data-theme-label]');
      if (label) label.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
      const mark = button.querySelector('.theme-toggle-mark');
      if (mark) mark.textContent = theme === 'dark' ? '☼' : '◐';
    });
  };
  update(root.dataset.theme || 'light');
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-theme-toggle]');
    if (!button) return;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('arqop-theme', next); } catch (_) {}
    update(next);
  });
})();
