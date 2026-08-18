/**
 * SOCIALIZE — Frontend API Helper
 * Include this file in every HTML page: <script src="/js/api.js"></script>
 * All pages use window.API.* for all server communication.
 */
const API = {
  BASE: '/api',

  /* ── Auth helpers ──────────────────────────────────────── */
  getToken()        { return localStorage.getItem('soc_token'); },
  getUser()         { const u = localStorage.getItem('soc_user'); return u ? JSON.parse(u) : null; },
  isLoggedIn()      { return !!this.getToken(); },

  setSession(token, user) {
    localStorage.setItem('soc_token', token);
    localStorage.setItem('soc_user', JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem('soc_token');
    localStorage.removeItem('soc_user');
  },

  logout() {
    this.clearSession();
    window.location.href = '/login.html';
  },

  /* ── Core fetch wrapper ────────────────────────────────── */
  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };
    try {
      const res = await fetch(this.BASE + endpoint, { ...options, headers });
      if (res.status === 401) { this.clearSession(); window.location.href = '/login.html'; return; }
      return await res.json();
    } catch (err) {
      console.error('API Error:', err);
      return { success: false, message: 'Network error. Is the server running?' };
    }
  },

  get(ep)        { return this.request(ep); },
  post(ep, data) { return this.request(ep, { method: 'POST',   body: JSON.stringify(data) }); },
  put(ep, data)  { return this.request(ep, { method: 'PUT',    body: JSON.stringify(data) }); },
  del(ep)        { return this.request(ep, { method: 'DELETE' }); },

  /* ── Navigation builder ────────────────────────────────── */
  buildNav(containerId) {
    const nav  = document.getElementById(containerId);
    if (!nav) return;
    const user = this.getUser();
    if (user) {
      nav.innerHTML = `
        <a href="/create_event.html" class="mr-4 text-indigo-600 font-semibold hover:text-indigo-800 transition text-sm">➕ Host Event</a>
        <a href="/profile.html" class="mr-4 flex items-center gap-2 text-gray-800 font-semibold hover:text-indigo-600 transition text-sm">
          <div class="w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center font-bold text-sm">${user.name.charAt(0).toUpperCase()}</div>
          <span class="hidden md:inline">${user.name.split(' ')[0]}</span>
        </a>
        <button onclick="API.logout()" class="bg-red-50 text-red-600 border border-red-200 py-1.5 px-3 hover:bg-red-100 rounded-lg text-sm font-medium transition">Logout</button>`;
    } else {
      nav.innerHTML = `
        <a href="/login.html" class="mr-4 text-gray-700 hover:text-indigo-600 transition font-medium text-sm">Login</a>
        <a href="/register.html" class="bg-indigo-600 text-white py-2 px-4 hover:bg-indigo-700 rounded-lg text-sm font-semibold transition shadow-sm">Sign Up</a>`;
    }
  },

  /* ── Redirect if not logged in ─────────────────────────── */
  requireAuth() {
    if (!this.isLoggedIn()) { window.location.href = '/login.html'; return false; }
    return true;
  },

  /* ── Utility: format date ──────────────────────────────── */
  formatDate(dt) {
    return new Date(dt).toLocaleString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  },

  /* ── Utility: category emoji map ──────────────────────── */
  categoryEmoji(cat) {
    const map = { Music:'🎵', Workshop:'💻', Sports:'⚽', Art:'🎨',
                  Business:'💼', Festival:'🎉', Education:'📚', default:'📅' };
    return map[cat] || map.default;
  }
};
