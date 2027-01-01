(function () {
  const ROLES = {
    GUEST: 'guest',
    USER: 'user',
    ADMIN: 'admin'
  };

  const DEFAULT_ADMIN = {
    username: 'Admin',
    email: 'admin@gameroulette.com',
    password: 'Admin123'
  };

  function registerAuthTranslations() {
    if (!window.I18n || !window.I18n.translations) return;
    const ukAuth = {
      'auth.pageTitle': 'Акаунт гравця',
      'auth.pageSubtitle': 'Увійди, створи профіль або віднови пароль для збереження обраних ігор, оцінок і коментарів.',
      'auth.tab.login': 'Вхід',
      'auth.tab.register': 'Реєстрація',
      'auth.tab.reset': 'Відновлення пароля',
      'auth.or': 'або',
      'auth.googleDemoBtn': 'Продовжити через Google',
      'auth.googleDemoNote': 'Демо-імітація входу: справжній Google OAuth потребує серверної частини (бекенду) для безпечного обміну токенів і перевірки сесій.',
      'auth.demoAdminHint': 'Демо-адмін: admin@gameroulette.com / Admin123',
      'auth.resetCheckBtn': 'Перевірити email',
      'auth.resetBtn': 'Оновити пароль',
      'msg.invalidEmail': 'Введіть коректну адресу електронної пошти.',
      'msg.weakPassword': 'Пароль має містити щонайменше 6 символів.',
      'msg.emailVerified': 'Email знайдено. Введіть новий пароль (мін. 6 символів).',
      'msg.googleDemoSuccess': 'Виконано демо-вхід через Google (симуляція без бекенду).'
    };
    const enAuth = {
      'auth.pageTitle': 'Player Account',
      'auth.pageSubtitle': 'Sign in, create an account, or reset your password to save favorites, ratings, and comments.',
      'auth.tab.login': 'Sign In',
      'auth.tab.register': 'Register',
      'auth.tab.reset': 'Reset Password',
      'auth.or': 'or',
      'auth.googleDemoBtn': 'Continue with Google',
      'auth.googleDemoNote': 'Demo simulation: real Google OAuth requires a backend server to securely exchange tokens and manage sessions.',
      'auth.demoAdminHint': 'Demo Admin: admin@gameroulette.com / Admin123',
      'auth.resetCheckBtn': 'Verify Email',
      'auth.resetBtn': 'Update Password',
      'msg.invalidEmail': 'Please enter a valid email address.',
      'msg.weakPassword': 'Password must be at least 6 characters long.',
      'msg.emailVerified': 'Email found. Enter a new password (min. 6 characters).',
      'msg.googleDemoSuccess': 'Signed in via Google demo simulation (no backend).'
    };
    Object.assign(window.I18n.translations.uk, ukAuth);
    Object.assign(window.I18n.translations.en, enAuth);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  function isValidPassword(password) {
    return typeof password === 'string' && password.length >= 6;
  }

  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(String(password));
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function getUsers() {
    return window.Core.Storage.get(window.Core.KEYS.USERS, []);
  }

  function saveUsers(users) {
    return window.Core.Storage.set(window.Core.KEYS.USERS, users);
  }

  async function ensureDefaultAdmin() {
    const users = getUsers();
    const adminEmail = DEFAULT_ADMIN.email.toLowerCase();
    const existingIdx = users.findIndex((u) => String(u.email || '').toLowerCase() === adminEmail);
    const passwordHash = await hashPassword(DEFAULT_ADMIN.password);

    if (existingIdx === -1) {
      users.unshift({
        id: 'u_admin_1',
        username: DEFAULT_ADMIN.username,
        email: DEFAULT_ADMIN.email,
        passwordHash,
        role: ROLES.ADMIN,
        createdAt: new Date().toISOString()
      });
      saveUsers(users);
    } else if (!users[existingIdx].passwordHash || users[existingIdx].role !== ROLES.ADMIN) {
      users[existingIdx].passwordHash = passwordHash;
      users[existingIdx].role = ROLES.ADMIN;
      saveUsers(users);
    }
  }

  function getSession() {
    return window.Core.Storage.get(window.Core.KEYS.SESSION, null);
  }

  function setSession(userId, provider = 'local') {
    window.Core.Storage.set(window.Core.KEYS.SESSION, {
      userId,
      provider,
      loggedInAt: new Date().toISOString()
    });
  }

  function getCurrentUser() {
    const session = getSession();
    if (!session || !session.userId) return null;
    const users = getUsers();
    return users.find((u) => u.id === session.userId) || null;
  }

  function getCurrentRole() {
    const user = getCurrentUser();
    return user ? user.role : ROLES.GUEST;
  }

  function isAuthenticated() {
    return Boolean(getCurrentUser());
  }

  function isAdmin() {
    return getCurrentRole() === ROLES.ADMIN;
  }

  async function register({ username, email, password }) {
    const cleanName = String(username || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!cleanName || !cleanEmail || !rawPassword) {
      return { ok: false, error: 'msg.fillRequired' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'msg.invalidEmail' };
    }
    if (!isValidPassword(rawPassword)) {
      return { ok: false, error: 'msg.weakPassword' };
    }

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'msg.emailExists' };
    }

    const passwordHash = await hashPassword(rawPassword);
    const newUser = {
      id: 'u_' + Date.now(),
      username: cleanName,
      email: cleanEmail,
      passwordHash,
      role: ROLES.USER,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);
    setSession(newUser.id, 'local');

    return { ok: true, user: newUser };
  }

  async function login({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!cleanEmail || !rawPassword) {
      return { ok: false, error: 'msg.fillRequired' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'msg.invalidEmail' };
    }
    if (!isValidPassword(rawPassword)) {
      return { ok: false, error: 'msg.weakPassword' };
    }

    const users = getUsers();
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      return { ok: false, error: 'msg.invalidCredentials' };
    }

    const passwordHash = await hashPassword(rawPassword);
    if (user.passwordHash !== passwordHash) {
      return { ok: false, error: 'msg.invalidCredentials' };
    }

    setSession(user.id, 'local');
    return { ok: true, user };
  }

  function checkEmailExists(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return { ok: false, error: 'msg.fillRequired' };
    if (!isValidEmail(cleanEmail)) return { ok: false, error: 'msg.invalidEmail' };

    const users = getUsers();
    const exists = users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (!exists) {
      return { ok: false, error: 'msg.userNotFound' };
    }
    return { ok: true, email: cleanEmail };
  }

  async function resetPassword({ email, newPassword }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawNewPassword = String(newPassword || '');

    if (!cleanEmail || !rawNewPassword) {
      return { ok: false, error: 'msg.fillRequired' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'msg.invalidEmail' };
    }
    if (!isValidPassword(rawNewPassword)) {
      return { ok: false, error: 'msg.weakPassword' };
    }

    const users = getUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);
    if (idx === -1) {
      return { ok: false, error: 'msg.userNotFound' };
    }

    users[idx].passwordHash = await hashPassword(rawNewPassword);
    saveUsers(users);
    return { ok: true };
  }

  async function loginWithGoogleDemo() {
    const demoEmail = 'google.demo@gameroulette.com';
    const users = getUsers();
    let user = users.find((u) => u.email.toLowerCase() === demoEmail);

    if (!user) {
      const randomPassHash = await hashPassword('google_demo_' + Date.now());
      user = {
        id: 'u_google_demo',
        username: 'Google Player',
        email: demoEmail,
        passwordHash: randomPassHash,
        role: ROLES.USER,
        provider: 'google-demo',
        createdAt: new Date().toISOString()
      };
      users.push(user);
      saveUsers(users);
    }

    setSession(user.id, 'google-demo');
    return { ok: true, user };
  }

  function logout(redirectUrl = 'index.html') {
    window.Core.Storage.remove(window.Core.KEYS.SESSION);
    if (window.Core && window.Core.renderNavbar) {
      window.Core.renderNavbar();
    }
    if (redirectUrl) {
      window.location.href = redirectUrl;
    }
  }

  function guardPage(allowedRoles = [ROLES.USER, ROLES.ADMIN], redirectTo = 'auth.html') {
    const role = getCurrentRole();
    if (!allowedRoles.includes(role)) {
      if (window.Core && window.Core.showToast && window.t) {
        window.Core.showToast(window.t('msg.accessDenied'), 'warning');
      }
      setTimeout(() => {
        window.location.replace(redirectTo);
      }, 250);
      return false;
    }
    return true;
  }

  // --- Auth UI Page Controller ---
  function initAuthPageUI() {
    const loginForm = document.getElementById('auth-login-form');
    if (!loginForm) return;

    const tabs = document.querySelectorAll('[data-auth-tab]');
    const panels = document.querySelectorAll('[data-auth-panel]');
    const feedbackEl = document.getElementById('auth-feedback');

    const resetEmailInput = document.getElementById('reset-email');
    const resetNewPassGroup = document.getElementById('reset-new-password-group');
    const resetConfirmPassGroup = document.getElementById('reset-confirm-password-group');
    const resetNewPassInput = document.getElementById('reset-new-password');
    const resetConfirmPassInput = document.getElementById('reset-confirm-password');
    const resetSubmitBtn = document.getElementById('reset-submit-btn');
    let resetStep = 'check'; // 'check' -> 'update'

    function showFeedback(messageKeyOrText, type = 'error') {
      if (!feedbackEl) return;
      const text = window.t ? window.t(messageKeyOrText, messageKeyOrText) : messageKeyOrText;
      feedbackEl.textContent = text;
      feedbackEl.classList.remove('is-error', 'is-success');
      feedbackEl.classList.add(type === 'success' ? 'is-success' : 'is-error');
      feedbackEl.hidden = false;
    }

    function clearFeedback() {
      if (!feedbackEl) return;
      feedbackEl.hidden = true;
      feedbackEl.textContent = '';
    }

    function resetRecoveryStep() {
      resetStep = 'check';
      if (resetNewPassGroup) resetNewPassGroup.hidden = true;
      if (resetConfirmPassGroup) resetConfirmPassGroup.hidden = true;
      if (resetNewPassInput) resetNewPassInput.value = '';
      if (resetConfirmPassInput) resetConfirmPassInput.value = '';
      if (resetSubmitBtn) {
        resetSubmitBtn.setAttribute('data-i18n', 'auth.resetCheckBtn');
        resetSubmitBtn.textContent = window.t('auth.resetCheckBtn');
      }
    }

    function switchTab(targetTab) {
      clearFeedback();
      tabs.forEach((btn) => {
        const active = btn.getAttribute('data-auth-tab') === targetTab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute('data-auth-panel') !== targetTab;
      });
      if (targetTab !== 'reset') {
        resetRecoveryStep();
      }
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.getAttribute('data-auth-tab'));
      });
    });

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFeedback();

      const email = document.getElementById('login-email')?.value || '';
      const password = document.getElementById('login-password')?.value || '';
      const res = await login({ email, password });

      if (!res.ok) {
        showFeedback(res.error, 'error');
        return;
      }

      showFeedback('msg.loginSuccess', 'success');
      if (window.Core?.showToast) {
        window.Core.showToast(window.t('msg.loginSuccess'), 'success');
      }
      if (window.Core?.renderNavbar) {
        window.Core.renderNavbar();
      }
      setTimeout(() => {
        window.location.href = res.user.role === ROLES.ADMIN ? 'admin.html' : 'profile.html';
      }, 300);
    });

    document.getElementById('google-demo-btn')?.addEventListener('click', async () => {
      clearFeedback();
      const res = await loginWithGoogleDemo();
      if (res.ok) {
        showFeedback('msg.googleDemoSuccess', 'success');
        if (window.Core?.showToast) {
          window.Core.showToast(window.t('msg.googleDemoSuccess'), 'info');
        }
        if (window.Core?.renderNavbar) {
          window.Core.renderNavbar();
        }
        setTimeout(() => {
          window.location.href = 'profile.html';
        }, 350);
      }
    });

    document.getElementById('auth-register-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFeedback();

      const username = document.getElementById('register-username')?.value || '';
      const email = document.getElementById('register-email')?.value || '';
      const password = document.getElementById('register-password')?.value || '';
      const passwordConfirm = document.getElementById('register-password-confirm')?.value || '';

      if (!String(username).trim() || !String(email).trim() || !password || !passwordConfirm) {
        showFeedback('msg.fillRequired', 'error');
        return;
      }
      if (password !== passwordConfirm) {
        showFeedback('msg.passwordMismatch', 'error');
        return;
      }

      const res = await register({ username, email, password });
      if (!res.ok) {
        showFeedback(res.error, 'error');
        return;
      }

      showFeedback('msg.registerSuccess', 'success');
      if (window.Core?.showToast) {
        window.Core.showToast(window.t('msg.registerSuccess'), 'success');
      }
      if (window.Core?.renderNavbar) {
        window.Core.renderNavbar();
      }
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 300);
    });

    resetEmailInput?.addEventListener('input', () => {
      if (resetStep === 'update') {
        resetRecoveryStep();
        clearFeedback();
      }
    });

    document.getElementById('auth-reset-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFeedback();

      const email = resetEmailInput?.value || '';

      if (resetStep === 'check') {
        const check = checkEmailExists(email);
        if (!check.ok) {
          showFeedback(check.error, 'error');
          return;
        }
        resetStep = 'update';
        if (resetNewPassGroup) resetNewPassGroup.hidden = false;
        if (resetConfirmPassGroup) resetConfirmPassGroup.hidden = false;
        if (resetSubmitBtn) {
          resetSubmitBtn.setAttribute('data-i18n', 'auth.resetBtn');
          resetSubmitBtn.textContent = window.t('auth.resetBtn');
        }
        showFeedback('msg.emailVerified', 'success');
        return;
      }

      const newPassword = resetNewPassInput?.value || '';
      const confirmPassword = resetConfirmPassInput?.value || '';

      if (!newPassword || !confirmPassword) {
        showFeedback('msg.fillRequired', 'error');
        return;
      }
      if (newPassword !== confirmPassword) {
        showFeedback('msg.passwordMismatch', 'error');
        return;
      }

      const res = await resetPassword({ email, newPassword });
      if (!res.ok) {
        showFeedback(res.error, 'error');
        return;
      }

      showFeedback('msg.resetSuccess', 'success');
      if (window.Core?.showToast) {
        window.Core.showToast(window.t('msg.resetSuccess'), 'success');
      }
      setTimeout(() => {
        switchTab('login');
        const loginEmailEl = document.getElementById('login-email');
        if (loginEmailEl) loginEmailEl.value = email.trim();
        showFeedback('msg.resetSuccess', 'success');
      }, 400);
    });
  }

  async function init() {
    registerAuthTranslations();
    await ensureDefaultAdmin();
    if (window.I18n) {
      window.I18n.applyTranslations();
    }
    initAuthPageUI();
  }

  window.Auth = {
    ROLES,
    init,
    isValidEmail,
    isValidPassword,
    hashPassword,
    getUsers,
    saveUsers,
    getSession,
    getCurrentUser,
    getCurrentRole,
    isAuthenticated,
    isAdmin,
    register,
    login,
    checkEmailExists,
    resetPassword,
    loginWithGoogleDemo,
    logout,
    guardPage
  };
})();
