(() => {
  const storageKey = 'icar03-scroll-positions-v1';
  const back = document.getElementById('nav-back');

  const readPositions = () => {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey) || '{}');
    } catch {
      return {};
    }
  };

  const sameOrigin = (value) => {
    if (!value) return false;
    try {
      return new URL(value).origin === location.origin;
    } catch {
      return false;
    }
  };

  if (back) {
    back.addEventListener('click', (event) => {
      if (history.length > 1 && sameOrigin(document.referrer)) {
        event.preventDefault();
        history.back();
      }
    });
  }

  window.addEventListener('pagehide', () => {
    try {
      const positions = readPositions();
      positions[location.pathname] = { x: window.scrollX, y: window.scrollY, savedAt: Date.now() };
      const entries = Object.entries(positions)
        .sort((a, b) => b[1].savedAt - a[1].savedAt)
        .slice(0, 30);
      sessionStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(entries)));
    } catch {
      return;
    }
  });

  window.addEventListener('pageshow', () => {
    const saved = readPositions()[location.pathname];
    if (!saved) return;
    requestAnimationFrame(() => {
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(saved.x, saved.y);
      root.style.scrollBehavior = previous;
    });
  });
})();
