const KEY = "token";

// "Remember me" keeps the token in localStorage, so it survives closing the
// browser; otherwise it lives in sessionStorage and dies with the tab.
export const tokenStorage = {
  get(): string | null {
    return localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);
  },

  set(token: string, remember: boolean) {
    this.clear();
    (remember ? localStorage : sessionStorage).setItem(KEY, token);
  },

  // A renewed token goes wherever the previous one was.
  replace(token: string) {
    const storage = localStorage.getItem(KEY) !== null ? localStorage : sessionStorage;
    storage.setItem(KEY, token);
  },

  clear() {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
  },
};
