// Applies the saved style before first paint, so the page never flashes the default look.
try { const th = localStorage.getItem('codequest_theme_v1'); if (th) document.documentElement.dataset.theme = th; } catch (e) {}
// Reduced motion: the student's own choice wins; otherwise follow the system setting.
try {
  const mo = localStorage.getItem('codequest_motion_v1');
  const reduced = mo ? mo === 'off' : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (reduced) document.documentElement.dataset.motion = 'off';
} catch (e) {}
