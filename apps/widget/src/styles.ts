export const widgetStyles = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Libre+Baskerville:ital@0;1&display=swap');

.ragchat-widget {
  font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;

  /* Theme variables derived from host settings */
  --ragchat-primary: var(--ragchat-config-primary, #2563eb);
  --ragchat-primary-hover: var(--ragchat-config-primary-hover, #1d4ed8);
  --ragchat-primary-glow: var(--ragchat-config-primary-glow, rgba(37, 99, 235, 0.25));
  --ragchat-primary-glow-hover: var(--ragchat-config-primary-glow-hover, rgba(37, 99, 235, 0.35));

  --ragchat-toggle-bg: var(--ragchat-config-toggle-bg, #09090b);
  --ragchat-toggle-icon: var(--ragchat-config-toggle-icon, #ffffff);
  --ragchat-toggle-hover: var(--ragchat-config-toggle-hover, #27272a);
  
  --ragchat-toggle-bg-open: var(--ragchat-config-toggle-bg-open, white);
  --ragchat-toggle-icon-open: var(--ragchat-config-toggle-icon-open, #09090b);
  --ragchat-toggle-border-open: var(--ragchat-config-toggle-border-open, #e4e4e7);
  --ragchat-toggle-hover-open: var(--ragchat-config-toggle-hover-open, #f4f4f5);

  --ragchat-window-bg: var(--ragchat-config-window-bg, rgba(255, 255, 255, 0.95));
  --ragchat-window-border: var(--ragchat-config-window-border, rgba(228, 228, 231, 0.8));
  --ragchat-window-radius: var(--ragchat-config-window-radius, 32px);
  --ragchat-backdrop-blur: var(--ragchat-config-backdrop-blur, 16px);

  --ragchat-width: var(--ragchat-config-width, 320px);
  --ragchat-height: var(--ragchat-config-height, 500px);

  --ragchat-user-bubble-bg: var(--ragchat-config-user-bubble-bg, #09090b);
  --ragchat-user-bubble-text: var(--ragchat-config-user-bubble-text, #ffffff);

  --ragchat-bot-bubble-bg: var(--ragchat-config-bot-bubble-bg, #ffffff);
  --ragchat-bot-bubble-text: var(--ragchat-config-bot-bubble-text, #3f3f46);
  --ragchat-bot-bubble-border: var(--ragchat-config-bot-bubble-border, #f4f4f5);

  --ragchat-header-bg: var(--ragchat-config-header-bg, transparent);
  --ragchat-header-text: var(--ragchat-config-header-text, #09090b);
  --ragchat-header-border: var(--ragchat-config-header-border, #f4f4f5);

  --ragchat-bubble-radius: var(--ragchat-config-bubble-radius, 20px);

  --ragchat-pos-bottom: var(--ragchat-config-pos-bottom, 24px);
  --ragchat-pos-left: var(--ragchat-config-pos-left, auto);
  --ragchat-pos-right: var(--ragchat-config-pos-right, 24px);
}

.chat-window {
  position: fixed;
  bottom: calc(var(--ragchat-pos-bottom, 24px) + 60px);
  right: var(--ragchat-pos-right, 24px);
  left: var(--ragchat-pos-left, auto);
  width: var(--ragchat-width, 360px);
  height: var(--ragchat-height, 540px);
  max-height: calc(100vh - var(--ragchat-pos-bottom, 24px) - 80px);
  background: var(--ragchat-window-bg, rgba(255, 255, 255, 0.95));
  backdrop-filter: blur(var(--ragchat-backdrop-blur, 16px));
  -webkit-backdrop-filter: blur(var(--ragchat-backdrop-blur, 16px));
  border: 1px solid var(--ragchat-window-border, rgba(228, 228, 231, 0.8));
  border-radius: var(--ragchat-window-radius, 32px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
  z-index: 99999;
  overflow: hidden;
  animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  transform-origin: bottom var(--ragchat-pos-origin, right);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.chat-header {
  padding: 20px 24px;
  border-bottom: 1px solid var(--ragchat-header-border, #f4f4f5);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--ragchat-header-bg, transparent);
  color: var(--ragchat-header-text, #09090b);
}

.chat-header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.chat-header-icon {
  width: 40px;
  height: 40px;
  background: var(--ragchat-primary, #09090b);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: var(--ragchat-toggle-icon, #ffffff);
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.chat-header-icon:hover {
  transform: rotate(6deg);
}

.chat-header-title {
  font-weight: 800;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--ragchat-header-text, #09090b);
}

.chat-header-subtitle-container {
  display: flex;
  gap: 6px;
  margin-top: 6px;
}

.badge-mode {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 4px 10px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.badge-live {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.badge-ai {
  background: #f5f3ff;
  color: #5b21b6;
  border: 1px solid #ede9fe;
}

.badge-closed {
  background: #fef2f2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
}

.dot-green { background: #22c55e; box-shadow: 0 0 8px rgba(34, 197, 94, 0.4); }
.dot-purple { background: #8b5cf6; box-shadow: 0 0 8px rgba(139, 92, 246, 0.4); }

.chat-close-btn {
  background: transparent;
  border: 1px solid #e4e4e7;
  border-radius: 12px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #a1a1aa;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.chat-close-btn:hover {
  background: #f4f4f5;
  color: #09090b;
  transform: translateY(-2px);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: transparent;
  scroll-behavior: smooth;
}

.chat-messages::-webkit-scrollbar {
  width: 4px;
}

.chat-messages::-webkit-scrollbar-track {
  background: transparent;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: #e4e4e7;
  border-radius: 4px;
}

.chat-messages::-webkit-scrollbar-thumb:hover {
  background: #d4d4d8;
}

.chat-welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px 0 24px;
}

.chat-welcome-text {
  font-size: 20px;
  font-weight: 700;
  color: var(--ragchat-header-text, #09090b);
  letter-spacing: -0.02em;
  margin-bottom: 8px;
  line-height: 1.3;
}

.chat-welcome-text .serif-accent {
  font-family: 'Libre Baskerville', serif;
  font-style: italic;
  font-weight: 400;
  background: linear-gradient(to right, var(--ragchat-primary, #2563eb), var(--ragchat-primary-glow-hover, #9333ea));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.chat-welcome-sub {
  font-size: 15px;
  color: #6b7280;
  font-weight: 500;
}

.message {
  display: flex;
  animation: messageSlide 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  opacity: 0;
}

@keyframes messageSlide {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-user {
  justify-content: flex-end;
}

.message-assistant {
  justify-content: flex-start;
}

.message-content {
  max-width: 85%;
}

.message-text {
  padding: 14px 18px;
  font-size: 15px;
  line-height: 1.5;
  word-wrap: break-word;
  font-weight: 400;
}

.message-user .message-text {
  background: var(--ragchat-user-bubble-bg, #09090b);
  color: var(--ragchat-user-bubble-text, #ffffff);
  border-radius: var(--ragchat-bubble-radius, 20px) var(--ragchat-bubble-radius, 20px) 4px var(--ragchat-bubble-radius, 20px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.message-assistant .message-text {
  background: var(--ragchat-bot-bubble-bg, #ffffff);
  color: var(--ragchat-bot-bubble-text, #3f3f46);
  border: 1px solid var(--ragchat-bot-bubble-border, #f4f4f5);
  border-radius: var(--ragchat-bubble-radius, 20px) var(--ragchat-bubble-radius, 20px) var(--ragchat-bubble-radius, 20px) 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
}

.message-assistant .message-text p {
  margin: 0.5em 0;
}

.message-assistant .message-text p:first-child { margin-top: 0; }
.message-assistant .message-text p:last-child { margin-bottom: 0; }

.message-assistant .message-text strong {
  font-weight: 600;
  color: var(--ragchat-header-text, #09090b);
}

.message-assistant .message-text code {
  background: #f4f4f5;
  padding: 3px 6px;
  border-radius: 6px;
  font-size: 13px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: #ec4899;
}

.message-assistant .message-text pre {
  background: #09090b;
  color: #f4f4f5;
  padding: 16px;
  border-radius: 12px;
  overflow-x: auto;
  margin: 12px 0;
  font-size: 13px;
}

.message-assistant .message-text pre code {
  background: none;
  padding: 0;
  color: inherit;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 16px 20px;
  background: var(--ragchat-bot-bubble-bg, #ffffff);
  border: 1px solid var(--ragchat-bot-bubble-border, #f4f4f5);
  border-radius: var(--ragchat-bubble-radius, 20px) var(--ragchat-bubble-radius, 20px) var(--ragchat-bubble-radius, 20px) 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  align-items: center;
}

.typing-indicator span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #a1a1aa;
  animation: typing 1.4s infinite cubic-bezier(0.4, 0, 0.2, 1);
}

.typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
.typing-indicator span:nth-child(3) { animation-delay: 0.4s; }

@keyframes typing {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-4px); opacity: 1; background: var(--ragchat-primary, #2563eb); }
}

.chat-input-area {
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border-top: 1px solid #f4f4f5;
  display: flex;
  gap: 12px;
  align-items: center;
}

.chat-input {
  flex: 1;
  padding: 16px 20px;
  background: #f4f4f5;
  border: 1px solid transparent;
  border-radius: 20px;
  font-size: 15px;
  font-family: inherit;
  color: var(--ragchat-header-text, #09090b);
  outline: none;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.chat-input::placeholder {
  color: #a1a1aa;
  font-weight: 400;
}

.chat-input:focus {
  background: #ffffff;
  border-color: var(--ragchat-primary, #2563eb);
  box-shadow: 0 4px 20px var(--ragchat-primary-glow, rgba(37, 99, 235, 0.1));
}

.chat-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.chat-send-btn {
  width: 52px;
  height: 52px;
  border-radius: 20px;
  border: none;
  background: var(--ragchat-primary, #2563eb);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  flex-shrink: 0;
  box-shadow: 0 8px 24px var(--ragchat-primary-glow, rgba(37, 99, 235, 0.25));
}

.chat-send-btn:hover:not(:disabled) {
  background: var(--ragchat-primary-hover, #1d4ed8);
  transform: translateY(-2px);
  box-shadow: 0 12px 28px var(--ragchat-primary-glow-hover, rgba(37, 99, 235, 0.35));
}

.chat-send-btn:active:not(:disabled) {
  transform: translateY(0) scale(0.96);
}

.chat-send-btn:disabled {
  background: #e4e4e7;
  color: #a1a1aa;
  box-shadow: none;
  cursor: not-allowed;
}

.chat-toggle-btn {
  position: fixed;
  bottom: var(--ragchat-pos-bottom, 24px);
  right: var(--ragchat-pos-right, 24px);
  left: var(--ragchat-pos-left, auto);
  width: 48px;
  height: 48px;
  border-radius: 18px;
  border: none;
  background: var(--ragchat-toggle-bg, #09090b);
  color: var(--ragchat-toggle-icon, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
  z-index: 99999;
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.chat-toggle-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.3);
  background: var(--ragchat-toggle-hover, #27272a);
}

.chat-toggle-btn:active {
  transform: scale(0.94);
}

.chat-toggle-btn-open {
  background: var(--ragchat-toggle-bg-open, white);
  color: var(--ragchat-toggle-icon-open, #09090b);
  border: 1px solid var(--ragchat-toggle-border-open, #e4e4e7);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.chat-toggle-btn-open:hover {
  background: var(--ragchat-toggle-hover-open, #f4f4f5);
  color: var(--ragchat-toggle-icon-open, #09090b);
}

.chat-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: var(--ragchat-primary, #2563eb);
  color: white;
  font-size: 11px;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 12px;
  min-width: 20px;
  text-align: center;
  border: 2px solid white;
  box-shadow: 0 4px 12px var(--ragchat-primary-glow, rgba(37, 99, 235, 0.3));
}

.chat-human-handoff-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: rgba(244, 244, 245, 0.6);
  border-top: 1px solid #e4e4e7;
  font-size: 13px;
  color: #52525b;
  font-weight: 500;
}

.chat-human-handoff-btn {
  background: white;
  color: #09090b;
  border: 1px solid #e4e4e7;
  padding: 6px 14px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.chat-human-handoff-btn:hover {
  background: #f4f4f5;
  border-color: #d4d4d8;
  transform: translateY(-1px);
}

.chat-closed-notice {
  padding: 12px;
  background: #fafafa;
  border-top: 1px solid #e4e4e7;
  text-align: center;
  font-size: 12px;
  color: #a1a1aa;
  font-weight: 500;
}

.system-message-pill {
  align-self: center;
  background: #f4f4f5;
  border: 1px solid #e4e4e7;
  padding: 6px 16px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  color: #71717a;
  margin: 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.message-sender-name {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #a1a1aa;
  margin-bottom: 4px;
  margin-left: 12px;
}

.message-agent .message-text {
  background: #f0f9ff !important;
  color: #0c4a6e !important;
  border: 1px solid #bae6fd;
}

.chat-suggestions-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding-bottom: 12px;
}

.chat-suggestion-pill {
  background: white;
  color: #52525b;
  border: 1px solid #e4e4e7;
  border-radius: 16px;
  padding: 14px 18px;
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);
  line-height: 1.5;
}

.chat-suggestion-pill:hover:not(:disabled) {
  border-color: var(--ragchat-primary, #2563eb);
  color: var(--ragchat-primary, #2563eb);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px var(--ragchat-primary-glow, rgba(37, 99, 235, 0.1));
}

.animate-in {
  animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 480px) {
  .chat-window {
    width: calc(100vw - 32px);
    right: 16px;
    left: 16px;
    bottom: 90px;
    height: calc(100vh - 110px);
    border-radius: 24px;
  }
}

/* Welcome Teaser Callout Styles */
.chat-teaser {
  position: fixed;
  bottom: 80px; /* positioned directly above the 48px button + some margin */
  right: 24px;
  left: auto;
  width: 290px;
  background: white;
  border-radius: 18px;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05);
  padding: 18px;
  z-index: 99998;
  animation: slideUpTeaser 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  cursor: pointer;
  box-sizing: border-box;
  text-align: left;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.chat-teaser:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 44px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
}

@keyframes slideUpTeaser {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.chat-teaser-close {
  position: absolute;
  top: 10px;
  right: 10px;
  background: transparent;
  border: none;
  color: #a1a1aa;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.chat-teaser-close:hover {
  background: #f4f4f5;
  color: #09090b;
}

.chat-teaser-content {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding-right: 14px; /* Avoid overlapping close button */
}

.chat-teaser-avatar {
  width: 36px;
  height: 36px;
  background: var(--ragchat-primary, #2563eb);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 15px;
  flex-shrink: 0;
  box-shadow: 0 4px 12px var(--ragchat-primary-glow, rgba(37, 99, 235, 0.2));
}

.chat-teaser-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chat-teaser-title {
  font-weight: 700;
  font-size: 14px;
  color: #09090b;
  line-height: 1.3;
}

.chat-teaser-subtitle {
  font-size: 12px;
  color: #71717a;
  line-height: 1.4;
  font-weight: 500;
}

/* Arrow pointer (triangle at the bottom) */
.chat-teaser::after {
  content: '';
  position: absolute;
  bottom: -6px;
  right: 26px; /* align with the middle of the chat button */
  width: 12px;
  height: 12px;
  background: white;
  transform: rotate(45deg);
  border-right: 1px solid rgba(0, 0, 0, 0.05);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 3px 3px 5px rgba(0, 0, 0, 0.02);
}

/* Position adjustment if alignment is left */
.chat-teaser-left {
  right: auto;
  left: 24px;
}

.chat-teaser-left::after {
  right: auto;
  left: 26px;
}
`;
