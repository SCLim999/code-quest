// Applies the saved style before first paint, so the page never flashes the default look.
try { const th = localStorage.getItem('codequest_theme_v1'); if (th) document.documentElement.dataset.theme = th; } catch (e) {}
