const key = 'coverstory-fictional-demo-v1';
export const screens = ['dashboard', 'policy', 'timeline', 'assessment', 'cost', 'checklist'];
export function routeScreen() {
  const id = window.location.hash.replace(/^#\/?/, '');
  return screens.includes(id) ? id : null;
}
export function readSession() {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    if (value?.signedIn !== true) return null;
    return {
      screen: screens.includes(value.screen) ? value.screen : 'dashboard',
      checked: Array.isArray(value.checked) ? [...new Set(value.checked.filter(i => Number.isInteger(i) && i >= 0 && i < 7))] : []
    };
  } catch { return null; }
}
export function saveSession(signedIn, screen, checked) {
  try {
    if (signedIn) localStorage.setItem(key, JSON.stringify({signedIn: true, screen, checked}));
    else localStorage.removeItem(key);
  } catch { /* Demo remains usable when storage is unavailable. */ }
}
export function writeRoute(screen, replace = false) {
  const hash = '#/' + screen;
  if (window.location.hash === hash) return;
  window.history[replace ? 'replaceState' : 'pushState'](null, '', hash);
}
