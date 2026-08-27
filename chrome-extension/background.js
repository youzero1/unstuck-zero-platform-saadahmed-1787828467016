const SUPABASE_URL = 'https://gvfmzkqauusmunclnxur.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2Zm16a3FhdXVzbXVuY2xueHVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1NTU1MTYsImV4cCI6MjA4NzEzMTUxNn0.6BbBFEmfyGUoyMUc2Pq1e_OMhjMQWsuvxdK0fx3jCbk';

// Helper: get auth headers
async function getAuthHeaders() {
  const { summon_token } = await chrome.storage.local.get('summon_token');
  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
  if (summon_token) {
    headers['Authorization'] = `Bearer ${summon_token}`;
  } else {
    headers['Authorization'] = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

// Supabase REST helper
async function supabaseRequest(method, table, body = null, query = '') {
  const headers = await getAuthHeaders();
  if (method === 'POST') headers['Prefer'] = 'return=representation';
  const url = `${SUPABASE_URL}/rest/v1/${table}${query}`;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase ${method} ${table} failed: ${res.status} ${text}`);
  }
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('json')) return res.json();
  return null;
}

// Google OAuth → Supabase sign-in
async function signInWithGoogle() {
  try {
    const redirectURL = chrome.identity.getRedirectURL();
    const authUrl = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectURL)}`;
    
    const responseUrl = await chrome.identity.launchWebAuthFlow({
      url: authUrl,
      interactive: true,
    });

    // Extract tokens from the URL fragment
    const url = new URL(responseUrl);
    // Supabase returns tokens in the hash fragment
    const hashParams = new URLSearchParams(url.hash.substring(1));
    const access_token = hashParams.get('access_token');
    const refresh_token = hashParams.get('refresh_token');

    if (!access_token) {
      throw new Error('No access token received');
    }

    // Get user info
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${access_token}`,
      },
    });
    const user = await userRes.json();

    await chrome.storage.local.set({
      summon_token: access_token,
      summon_refresh_token: refresh_token,
      summon_user: user,
    });

    return { success: true, user };
  } catch (err) {
    console.error('Auth error:', err);
    return { success: false, error: err.message };
  }
}

async function signOut() {
  await chrome.storage.local.remove(['summon_token', 'summon_refresh_token', 'summon_user']);
  return { success: true };
}

async function getUser() {
  const { summon_user } = await chrome.storage.local.get('summon_user');
  return summon_user || null;
}

async function getProfile() {
  const user = await getUser();
  if (!user) return null;
  try {
    const data = await supabaseRequest('GET', 'profiles', null, `?id=eq.${user.id}&select=*`);
    return data?.[0] || null;
  } catch {
    return null;
  }
}

// Create a help request
async function createHelpRequest({ description, screenshot_url, page_url, page_title, selected_text }) {
  const user = await getUser();
  if (!user) throw new Error('Not authenticated');
  
  const body = {
    user_id: user.id,
    description,
    screenshot_url: screenshot_url || null,
    page_url,
    page_title,
    selected_text: selected_text || null,
    status: 'pending',
  };

  const data = await supabaseRequest('POST', 'help_requests', body);
  return data?.[0] || data;
}

// Get messages for a help request
async function getMessages(helpRequestId) {
  return supabaseRequest('GET', 'messages', null, `?help_request_id=eq.${helpRequestId}&order=created_at.asc&select=*`);
}

// Send a message
async function sendMessage(helpRequestId, content) {
  const user = await getUser();
  if (!user) throw new Error('Not authenticated');
  return supabaseRequest('POST', 'messages', {
    help_request_id: helpRequestId,
    sender_id: user.id,
    content,
  });
}

// Screenshot
async function captureScreenshot() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
    return dataUrl;
  } catch (err) {
    console.error('Screenshot error:', err);
    return null;
  }
}

// Message handler
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const handler = async () => {
    switch (msg.type) {
      case 'SIGN_IN': return signInWithGoogle();
      case 'SIGN_OUT': return signOut();
      case 'GET_USER': return getUser();
      case 'GET_PROFILE': return getProfile();
      case 'CREATE_HELP_REQUEST': return createHelpRequest(msg.data);
      case 'GET_MESSAGES': return getMessages(msg.helpRequestId);
      case 'SEND_MESSAGE': return sendMessage(msg.helpRequestId, msg.content);
      case 'CAPTURE_SCREENSHOT': return captureScreenshot();
      case 'OPEN_SIDE_PANEL':
        await chrome.sidePanel.open({ tabId: sender.tab?.id });
        return { success: true };
      default: return { error: 'Unknown message type' };
    }
  };
  handler().then(sendResponse).catch(err => sendResponse({ error: err.message }));
  return true; // async
});

// Open side panel on action click (optional)
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});
