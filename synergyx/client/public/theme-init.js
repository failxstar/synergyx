(() => {
  try {
    const saved = window.localStorage.getItem('insyraa-theme');
    const legacySaved = window.localStorage.getItem('synergyx-theme');
    const theme =
      saved === 'dark' || saved === 'light'
        ? saved
        : legacySaved === 'dark' || legacySaved === 'light'
          ? legacySaved
          : 'light';
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#171813' : '#f8f5ee');
    }
  } catch {
    document.documentElement.dataset.theme = 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#f8f5ee');
  }
})();
