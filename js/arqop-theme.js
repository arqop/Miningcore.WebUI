(() => {
  document.documentElement.dataset.theme = 'light';
  try { localStorage.removeItem('arqop-theme'); } catch (_) {}
})();
