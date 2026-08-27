const loginView = document.getElementById('login-view');
const userView = document.getElementById('user-view');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const dashboardBtn = document.getElementById('dashboard-btn');

function showUser(user, profile) {
  loginView.classList.add('hidden');
  userView.classList.remove('hidden');

  const meta = user.user_metadata || {};
  document.getElementById('user-name').textContent = meta.full_name || meta.name || user.email;
  document.getElementById('user-email').textContent = user.email;

  const avatar = document.getElementById('user-avatar');
  if (meta.avatar_url) {
    avatar.innerHTML = `<img src="${meta.avatar_url}" alt="avatar" />`;
  } else {
    avatar.textContent = (meta.full_name || user.email || '?')[0].toUpperCase();
  }

  if (profile) {
    document.getElementById('credit-balance').textContent = profile.credits ?? '—';
    document.getElementById('active-sessions').textContent = profile.active_sessions ?? 0;
  }
}

function showLogin() {
  loginView.classList.remove('hidden');
  userView.classList.add('hidden');
}

// Init
chrome.runtime.sendMessage({ type: 'GET_USER' }, (user) => {
  if (user) {
    showUser(user, null);
    chrome.runtime.sendMessage({ type: 'GET_PROFILE' }, (profile) => {
      if (profile) showUser(user, profile);
    });
  } else {
    showLogin();
  }
});

loginBtn.addEventListener('click', () => {
  loginBtn.disabled = true;
  loginBtn.textContent = 'Signing in…';
  chrome.runtime.sendMessage({ type: 'SIGN_IN' }, (res) => {
    if (res?.success) {
      showUser(res.user, null);
      chrome.runtime.sendMessage({ type: 'GET_PROFILE' }, (profile) => {
        if (profile) showUser(res.user, profile);
      });
    } else {
      loginBtn.disabled = false;
      loginBtn.textContent = '⚡ Sign in with Google';
      if (res?.error) alert('Sign in failed: ' + res.error);
    }
  });
});

logoutBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'SIGN_OUT' }, () => showLogin());
});

dashboardBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://summon.dev/dashboard' });
});
