(() => {
  try {
    const saved =
      window.localStorage.getItem('insyraa-theme') ||
      window.localStorage.getItem('synergyx-theme');
    const theme = saved === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0a0e17' : '#f2f1f0');
    }
  } catch {
    document.documentElement.dataset.theme = 'light';
  }
})();
