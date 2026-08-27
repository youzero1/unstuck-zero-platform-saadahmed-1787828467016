let currentUser = null;
let currentHelpRequestId = null;
let pollingInterval = null;

const emptyState = document.getElementById('empty-state');
const sessionList = document.getElementById('session-list');
const chatView = document.getElementById('chat-view');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const backBtn = document.getElementById('back-btn');

// Init
chrome.runtime.sendMessage({ type: 'GET_USER' }, (user) => {
  currentUser = user;
  if (!user) {
    emptyState.querySelector('p').textContent = 'Sign in via the extension popup to get started.';
    return;
  }
  // For now show empty state — sessions would load from Supabase
  emptyState.classList.remove('hidden');
});

// Listen for help request creation from content script
chrome.storage.onChanged.addListener((changes) => {
  if (changes.summon_active_request) {
    const id = changes.summon_active_request.newValue;
    if (id) openChat(id);
  }
});

function openChat(helpRequestId) {
  currentHelpRequestId = helpRequestId;
  emptyState.classList.add('hidden');
  sessionList.classList.add('hidden');
  chatView.classList.remove('hidden');
  backBtn.classList.remove('hidden');
  loadMessages();
  startPolling();
}

function loadMessages() {
  if (!currentHelpRequestId) return;
  chrome.runtime.sendMessage({ type: 'GET_MESSAGES', helpRequestId: currentHelpRequestId }, (msgs) => {
    if (!msgs || msgs.error) return;
    renderMessages(msgs);
  });
}

function renderMessages(msgs) {
  chatMessages.innerHTML = msgs.map(m => `
    <div class="chat-msg ${m.sender_id === currentUser?.id ? 'mine' : 'theirs'}">
      ${escapeHtml(m.content)}
      <div class="time">${new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
    </div>
  `).join('');
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function startPolling() {
  if (pollingInterval) clearInterval(pollingInterval);
  pollingInterval = setInterval(loadMessages, 3000);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

chatSend.onclick = sendMsg;
chatInput.onkeydown = (e) => { if (e.key === 'Enter') sendMsg(); };

function sendMsg() {
  const text = chatInput.value.trim();
  if (!text || !currentHelpRequestId) return;
  chatInput.value = '';
  chrome.runtime.sendMessage({ type: 'SEND_MESSAGE', helpRequestId: currentHelpRequestId, content: text }, () => {
    loadMessages();
  });
}

backBtn.onclick = () => {
  if (pollingInterval) clearInterval(pollingInterval);
  currentHelpRequestId = null;
  chatView.classList.add('hidden');
  backBtn.classList.add('hidden');
  emptyState.classList.remove('hidden');
};
