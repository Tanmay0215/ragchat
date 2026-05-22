// CSS styles for the widget - injected into shadow DOM
export const widgetStyles = `
.ragchat-widget {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.chat-window {
  position: fixed;
  bottom: 80px;
  right: 20px;
  left: auto;
  width: 380px;
  height: 600px;
  max-height: calc(100vh - 100px);
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  z-index: 99999;
  overflow: hidden;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.chat-header {
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.chat-header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-header-icon {
  font-size: 24px;
}

.chat-header-title {
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
}

.chat-header-subtitle {
  font-size: 12px;
  opacity: 0.9;
  margin-top: 2px;
}

.chat-close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 8px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  transition: background 0.2s;
}

.chat-close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #fafafa;
}

.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-track {
  background: transparent;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 3px;
}

.chat-messages::-webkit-scrollbar-thumb:hover {
  background: #bbb;
}

.chat-welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.chat-welcome-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.chat-welcome-text {
  font-size: 14px;
  line-height: 1.5;
}

.message {
  display: flex;
  animation: messageSlide 0.3s ease-out;
}

@keyframes messageSlide {
  from {
    opacity: 0;
    transform: translateY(10px);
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
  max-width: 75%;
  word-wrap: break-word;
}

.message-text {
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.5;
  word-wrap: break-word;
}

.message-user .message-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom-right-radius: 4px;
}

.message-assistant .message-text {
  background: white;
  color: #333;
  border: 1px solid #e5e5e5;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.message-assistant .message-text h1,
.message-assistant .message-text h2,
.message-assistant .message-text h3,
.message-assistant .message-text h4,
.message-assistant .message-text h5,
.message-assistant .message-text h6 {
  margin: 0.5em 0;
  font-weight: 600;
  line-height: 1.3;
}

.message-assistant .message-text h1 { font-size: 1.5em; }
.message-assistant .message-text h2 { font-size: 1.3em; }
.message-assistant .message-text h3 { font-size: 1.1em; }

.message-assistant .message-text p {
  margin: 0.5em 0;
}

.message-assistant .message-text p:first-child {
  margin-top: 0;
}

.message-assistant .message-text p:last-child {
  margin-bottom: 0;
}

.message-assistant .message-text ul,
.message-assistant .message-text ol {
  margin: 0.5em 0;
  padding-left: 1.5em;
}

.message-assistant .message-text li {
  margin: 0.25em 0;
}

.message-assistant .message-text code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.9em;
  font-family: 'Courier New', monospace;
}

.message-assistant .message-text pre {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 0.5em 0;
}

.message-assistant .message-text pre code {
  background: none;
  padding: 0;
}

.message-assistant .message-text blockquote {
  border-left: 3px solid #667eea;
  padding-left: 12px;
  margin: 0.5em 0;
  color: #666;
  font-style: italic;
}

.message-assistant .message-text a {
  color: #667eea;
  text-decoration: underline;
}

.message-assistant .message-text strong {
  font-weight: 600;
}

.message-assistant .message-text em {
  font-style: italic;
}

.message-error .message-text {
  background: #fee;
  color: #c33;
  border: 1px solid #fcc;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 12px 16px;
  background: white;
  border: 1px solid #e5e5e5;
  border-radius: 18px;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #999;
  animation: typing 1.4s infinite;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.7;
  }
  30% {
    transform: translateY(-10px);
    opacity: 1;
  }
}

.chat-input-area {
  padding: 16px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  gap: 8px;
  background: white;
}

.chat-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #e5e5e5;
  border-radius: 24px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.chat-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.chat-input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

.chat-send-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  flex-shrink: 0;
}

.chat-send-btn:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.chat-send-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.chat-send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.chat-toggle-btn {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
  z-index: 99999;
  transition: transform 0.3s, box-shadow 0.3s;
  position: relative;
}

.chat-toggle-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 25px rgba(102, 126, 234, 0.5);
}

.chat-toggle-btn:active {
  transform: scale(0.95);
}

.chat-toggle-btn-open {
  background: #666;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.chat-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ef4444;
  color: white;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
  border: 2px solid white;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

/* Intercom Handoff and State Styling */
.chat-header-subtitle-container {
  display: flex;
  gap: 6px;
  margin-top: 4px;
}

.badge-mode {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 20px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.badge-live {
  background: rgba(16, 185, 129, 0.25);
  border: 1px solid rgba(16, 185, 129, 0.4);
}

.badge-ai {
  background: rgba(139, 92, 246, 0.25);
  border: 1px solid rgba(139, 92, 246, 0.4);
}

.badge-closed {
  background: rgba(239, 68, 68, 0.25);
  border: 1px solid rgba(239, 68, 68, 0.4);
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
}

.dot-green {
  background: #10b981;
  box-shadow: 0 0 8px #10b981;
}

.dot-purple {
  background: #8b5cf6;
  box-shadow: 0 0 8px #8b5cf6;
}

.chat-human-handoff-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #fef3c7;
  border-top: 1px solid #fde68a;
  border-bottom: 1px solid #fde68a;
  font-size: 12px;
  color: #92400e;
}

.chat-human-handoff-btn {
  background: #d97706;
  color: white;
  border: none;
  padding: 4px 10px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.chat-human-handoff-btn:hover {
  background: #b45309;
}

.chat-closed-notice {
  padding: 8px;
  background: #f3f4f6;
  border-top: 1px solid #e5e7eb;
  text-align: center;
  font-size: 11px;
  color: #6b7280;
}

.system-message-pill {
  align-self: center;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 11px;
  color: #4b5563;
  margin: 8px 0;
  text-align: center;
  max-width: 80%;
  animation: fadeIn 0.3s ease-in;
}

.message-sender-name {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 2px;
  margin-left: 8px;
}

.message-agent .message-text {
  background: #eff6ff !important;
  color: #1e40af !important;
  border: 1px solid #bfdbfe;
}

.chat-suggestions-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 320px;
  align-self: center;
  margin-top: -10px;
  padding-bottom: 20px;
  box-sizing: border-box;
}

.chat-suggestion-pill {
  background: white;
  color: #4b5563;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  line-height: 1.4;
  width: 100%;
  box-sizing: border-box;
}

.chat-suggestion-pill:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #667eea;
  color: #1f2937;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(102, 126, 234, 0.08);
}

.chat-suggestion-pill:active:not(:disabled) {
  transform: translateY(0);
  background: #f3f4f6;
  border-color: #d1d5db;
}

.chat-suggestion-pill:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Custom CSS classes matching tailwind-like animation utilities in Preact widget */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-in {
  animation-name: fadeInUp;
  animation-fill-mode: both;
}

.duration-300 {
  animation-duration: 300ms;
}

@media (max-width: 480px) {
  .chat-window {
    width: calc(100vw - 40px);
    right: 20px;
    left: 20px;
    height: calc(100vh - 100px);
    max-height: calc(100vh - 100px);
  }
}
`;


