(() => {
  // Prevent double-injection
  if (document.getElementById('summon-fab')) return;

  // ── State ──
  let panelState = 'closed'; // closed | form | chat
  let screenshotData = null;
  let currentHelpRequestId = null;
  let messagePollingInterval = null;

  // ── Create Shadow Host for style isolation ──
  const host = document.createElement('div');
  host.id = 'summon-fab';
  host.style.cssText = 'all:initial; position:fixed; z-index:2147483647; bottom:24px; right:24px; font-family:Inter,system-ui,sans-serif;';
  const shadow = host.attachShadow({ mode: 'closed' });

  // ── Inject styles into shadow DOM ──
  const style = document.createElement('style');
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;700&family=Inter:wght@400;500;600&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }

    :host { font-family: 'Inter', system-ui, sans-serif; }

    .summon-fab {
      width: 56px; height: 56px; border-radius: 50%; border: none;
      background: #F97316; color: #fff; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 20px rgba(249,115,22,0.4);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      animation: summon-pulse 2s ease-in-out infinite;
      position: relative;
    }
    .summon-fab:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 28px rgba(249,115,22,0.6);
    }
    .summon-fab.active { animation: none; transform: scale(1.1); }

    @keyframes summon-pulse {
      0%, 100% { box-shadow: 0 4px 20px rgba(249,115,22,0.4); }
      50% { box-shadow: 0 4px 30px rgba(249,115,22,0.7); }
    }

    .summon-fab svg { width: 28px; height: 28px; }

    /* Panel */
    .summon-panel {
      position: absolute; bottom: 68px; right: 0;
      width: 380px; max-height: 520px;
      background: #0A0A0A; border: 1px solid #262626;
      border-radius: 16px; overflow: hidden;
      transform: translateY(20px) scale(0.95); opacity: 0;
      pointer-events: none;
      transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1), opacity 0.25s ease;
      display: flex; flex-direction: column;
      box-shadow: 0 12px 48px rgba(0,0,0,0.6);
    }
    .summon-panel.open {
      transform: translateY(0) scale(1); opacity: 1;
      pointer-events: auto;
    }

    .panel-header {
      padding: 16px 20px; border-bottom: 1px solid #262626;
      display: flex; align-items: center; justify-content: space-between;
    }
    .panel-header h2 {
      font-family: 'Pixelify Sans', monospace; font-size: 18px;
      color: #F97316; font-weight: 700;
    }
    .panel-close {
      background: none; border: none; color: #737373; cursor: pointer;
      font-size: 20px; padding: 4px; line-height: 1;
    }
    .panel-close:hover { color: #fff; }

    .panel-body { padding: 16px 20px; flex: 1; overflow-y: auto; }

    .context-bar {
      background: #171717; border-radius: 8px; padding: 10px 12px;
      margin-bottom: 12px; font-size: 12px; color: #a3a3a3;
      display: flex; flex-direction: column; gap: 4px;
    }
    .context-bar .url { color: #F97316; word-break: break-all; }

    textarea {
      width: 100%; min-height: 100px; background: #171717; border: 1px solid #262626;
      border-radius: 10px; padding: 12px; color: #fafafa; font-size: 14px;
      font-family: 'Inter', sans-serif; resize: vertical;
      transition: border-color 0.2s;
    }
    textarea:focus { outline: none; border-color: #F97316; }
    textarea::placeholder { color: #525252; }

    .actions { display: flex; gap: 8px; margin-top: 12px; }

    .btn {
      padding: 10px 16px; border-radius: 10px; border: none;
      font-size: 13px; font-weight: 600; cursor: pointer;
      display: flex; align-items: center; gap: 6px;
      transition: all 0.2s; font-family: 'Inter', sans-serif;
    }
    .btn-secondary {
      background: #171717; color: #d4d4d4; border: 1px solid #262626;
    }
    .btn-secondary:hover { background: #262626; }
    .btn-primary {
      background: #F97316; color: #fff; flex: 1; justify-content: center;
    }
    .btn-primary:hover { background: #ea580c; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

    .screenshot-preview {
      margin-top: 10px; border-radius: 8px; overflow: hidden;
      border: 1px solid #262626; position: relative;
    }
    .screenshot-preview img {
      width: 100%; display: block; max-height: 120px; object-fit: cover;
    }
    .screenshot-preview .remove {
      position: absolute; top: 4px; right: 4px;
      background: #0A0A0A99; border: none; color: #fff;
      border-radius: 50%; width: 22px; height: 22px;
      cursor: pointer; font-size: 12px;
      display: flex; align-items: center; justify-content: center;
    }

    .status-badge {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 12px; border-radius: 20px; font-size: 12px;
      font-weight: 600; margin-bottom: 12px;
    }
    .status-pending { background: #F9731620; color: #F97316; }
    .status-matched { background: #22c55e20; color: #22c55e; }

    .dot { width: 8px; height: 8px; border-radius: 50%; animation: blink 1s infinite; }
    .dot-orange { background: #F97316; }
    .dot-green { background: #22c55e; }
    @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

    /* Chat */
    .chat-messages {
      flex: 1; overflow-y: auto; padding: 12px 0;
      display: flex; flex-direction: column; gap: 8px;
      max-height: 280px;
    }
    .chat-msg {
      padding: 8px 12px; border-radius: 10px; font-size: 13px;
      max-width: 85%; line-height: 1.4; color: #e5e5e5;
    }
    .chat-msg.mine { background: #F9731630; align-self: flex-end; border-bottom-right-radius: 4px; }
    .chat-msg.theirs { background: #262626; align-self: flex-start; border-bottom-left-radius: 4px; }
    .chat-msg .meta { font-size: 10px; color: #737373; margin-top: 4px; }

    .chat-input-row {
      display: flex; gap: 8px; padding-top: 12px;
      border-top: 1px solid #262626; margin-top: 8px;
    }
    .chat-input-row input {
      flex: 1; background: #171717; border: 1px solid #262626;
      border-radius: 10px; padding: 10px 12px; color: #fafafa;
      font-size: 13px; font-family: 'Inter', sans-serif;
    }
    .chat-input-row input:focus { outline: none; border-color: #F97316; }
    .chat-input-row input::placeholder { color: #525252; }
    .chat-send {
      background: #F97316; border: none; border-radius: 10px;
      padding: 0 14px; cursor: pointer; color: #fff;
      display: flex; align-items: center;
    }
    .chat-send:hover { background: #ea580c; }

    .finding-dev {
      text-align: center; padding: 32px 16px; color: #a3a3a3;
    }
    .finding-dev h3 {
      font-family: 'Pixelify Sans', monospace; color: #F97316;
      font-size: 16px; margin-bottom: 8px;
    }
    .finding-dev p { font-size: 13px; }
  `;
  shadow.appendChild(style);

  // ── Lightning SVG ──
  const lightningSVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;

  // ── FAB ──
  const fab = document.createElement('button');
  fab.className = 'summon-fab';
  fab.innerHTML = lightningSVG;
  fab.title = 'Summon a Dev';
  shadow.appendChild(fab);

  // ── Panel ──
  const panel = document.createElement('div');
  panel.className = 'summon-panel';
  shadow.appendChild(panel);

  function getSelectedText() {
    return window.getSelection()?.toString()?.trim() || '';
  }

  function renderForm() {
    const selectedText = getSelectedText();
    panel.innerHTML = `
      <div class="panel-header">
        <h2>⚡ Summon a Dev</h2>
        <button class="panel-close">✕</button>
      </div>
      <div class="panel-body">
        <div class="context-bar">
          <div class="url">${location.href.substring(0, 80)}${location.href.length > 80 ? '…' : ''}</div>
          <div>${document.title.substring(0, 60)}</div>
          ${selectedText ? `<div style="color:#F97316;margin-top:4px;">Selected: "${selectedText.substring(0, 80)}…"</div>` : ''}
        </div>
        <textarea id="summon-desc" placeholder="Describe what you're stuck on…\n\nBe specific — the dev will see your screen context."></textarea>
        <div id="summon-screenshot-preview"></div>
        <div class="actions">
          <button class="btn btn-secondary" id="summon-screenshot-btn">📸 Screenshot</button>
          <button class="btn btn-primary" id="summon-submit-btn">⚡ Summon a Dev</button>
        </div>
      </div>
    `;

    panel.querySelector('.panel-close').onclick = closePanel;
    panel.querySelector('#summon-screenshot-btn').onclick = takeScreenshot;
    panel.querySelector('#summon-submit-btn').onclick = submitRequest;
  }

  function renderFinding() {
    panel.innerHTML = `
      <div class="panel-header">
        <h2>⚡ SUMMON</h2>
        <button class="panel-close">✕</button>
      </div>
      <div class="panel-body">
        <div class="finding-dev">
          <div class="status-badge status-pending"><span class="dot dot-orange"></span> Finding a dev…</div>
          <h3>Searching the marketplace</h3>
          <p>We're matching you with an available developer. This usually takes under 60 seconds.</p>
        </div>
      </div>
    `;
    panel.querySelector('.panel-close').onclick = closePanel;
  }

  function renderChat(messages = []) {
    const user = currentUser;
    panel.innerHTML = `
      <div class="panel-header">
        <h2>⚡ Live Session</h2>
        <button class="panel-close">✕</button>
      </div>
      <div class="panel-body" style="padding-bottom:0;">
        <div class="status-badge status-matched"><span class="dot dot-green"></span> Dev connected</div>
        <div class="chat-messages" id="summon-chat-messages">
          ${messages.map(m => `
            <div class="chat-msg ${m.sender_id === user?.id ? 'mine' : 'theirs'}">
              ${m.content}
              <div class="meta">${new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
          `).join('')}
        </div>
        <div class="chat-input-row">
          <input type="text" id="summon-chat-input" placeholder="Type a message…" />
          <button class="chat-send" id="summon-chat-send">➤</button>
        </div>
      </div>
    `;

    panel.querySelector('.panel-close').onclick = closePanel;
    const input = panel.querySelector('#summon-chat-input');
    const sendBtn = panel.querySelector('#summon-chat-send');
    const send = () => {
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      chrome.runtime.sendMessage({ type: 'SEND_MESSAGE', helpRequestId: currentHelpRequestId, content: text });
    };
    sendBtn.onclick = send;
    input.onkeydown = (e) => { if (e.key === 'Enter') send(); };

    // Scroll to bottom
    const msgs = panel.querySelector('#summon-chat-messages');
    msgs.scrollTop = msgs.scrollHeight;
  }

  let currentUser = null;
  chrome.runtime.sendMessage({ type: 'GET_USER' }, (u) => { currentUser = u; });

  async function takeScreenshot() {
    const btn = shadow.querySelector('#summon-screenshot-btn');
    btn.textContent = '⏳ Capturing…';
    btn.disabled = true;
    chrome.runtime.sendMessage({ type: 'CAPTURE_SCREENSHOT' }, (dataUrl) => {
      btn.textContent = '📸 Screenshot';
      btn.disabled = false;
      if (dataUrl) {
        screenshotData = dataUrl;
        const preview = shadow.querySelector('#summon-screenshot-preview');
        preview.innerHTML = `
          <div class="screenshot-preview">
            <img src="${dataUrl}" alt="Screenshot" />
            <button class="remove" id="summon-remove-screenshot">✕</button>
          </div>
        `;
        preview.querySelector('#summon-remove-screenshot').onclick = () => {
          screenshotData = null;
          preview.innerHTML = '';
        };
      }
    });
  }

  async function submitRequest() {
    const desc = shadow.querySelector('#summon-desc')?.value?.trim();
    if (!desc) {
      shadow.querySelector('#summon-desc').style.borderColor = '#ef4444';
      return;
    }
    const btn = shadow.querySelector('#summon-submit-btn');
    btn.disabled = true;
    btn.textContent = '⏳ Summoning…';

    chrome.runtime.sendMessage({
      type: 'CREATE_HELP_REQUEST',
      data: {
        description: desc,
        screenshot_url: screenshotData || null,
        page_url: location.href,
        page_title: document.title,
        selected_text: getSelectedText(),
      }
    }, (res) => {
      if (res?.error) {
        btn.disabled = false;
        btn.textContent = '⚡ Summon a Dev';
        alert('Error: ' + res.error);
        return;
      }
      currentHelpRequestId = res?.id || res?.[0]?.id;
      panelState = 'chat';
      renderFinding();

      // Poll for messages (simulating real-time)
      startMessagePolling();
    });
  }

  function startMessagePolling() {
    if (messagePollingInterval) clearInterval(messagePollingInterval);
    messagePollingInterval = setInterval(() => {
      if (!currentHelpRequestId) return;
      chrome.runtime.sendMessage({ type: 'GET_MESSAGES', helpRequestId: currentHelpRequestId }, (msgs) => {
        if (msgs && msgs.length > 0) {
          renderChat(msgs);
        }
      });
    }, 3000);
  }

  function openPanel() {
    panelState = 'form';
    screenshotData = null;
    renderForm();
    panel.classList.add('open');
    fab.classList.add('active');
  }

  function closePanel() {
    panel.classList.remove('open');
    fab.classList.remove('active');
    panelState = 'closed';
    if (messagePollingInterval) clearInterval(messagePollingInterval);
  }

  fab.onclick = () => {
    if (panelState === 'closed') openPanel();
    else closePanel();
  };

  // Mount
  document.body.appendChild(host);
})();
