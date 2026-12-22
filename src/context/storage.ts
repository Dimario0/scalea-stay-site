// Private browsing and storage limits must not prevent the site from rendering.
export const siteStorage = {
  getItem(key: string) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  setItem(key: string, value: string) {
    try { localStorage.setItem(key, value); } catch { /* Use in-memory defaults. */ }
  },
  removeItem(key: string) {
    try { localStorage.removeItem(key); } catch { /* No persistent storage. */ }
  },
};
