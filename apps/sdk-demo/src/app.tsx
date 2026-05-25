import { useState, useEffect, useRef } from 'preact/hooks';
import { RagChat } from 'ragchat-sdk';

interface LogEntry {
  id: string;
  time: string;
  event: string;
  detail: any;
}

export function App() {
  // Input settings states
  const [chatbotId, setChatbotId] = useState('c-developer-sandbox');
  const [welcomeMessage, setWelcomeMessage] = useState('Hello! How can we build something amazing today?');
  const [customerEmail, setCustomerEmail] = useState('developer@company.com');
  const [customerName, setCustomerName] = useState('Tanmay');
  const [metadataKey, setMetadataKey] = useState('plan');
  const [metadataVal, setMetadataVal] = useState('enterprise');

  // Interactive UI states
  const [isInitialized, setIsInitialized] = useState(false);
  const [activeTab, setActiveTab] = useState<'cdn' | 'npm' | 'events'>('cdn');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Helper to add logs to the terminal console
  const addLog = (event: string, detail: any) => {
    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substr(2, 9),
        time: new Date().toLocaleTimeString(),
        event,
        detail,
      },
    ]);
  };

  // Scroll terminal logs automatically to the bottom on new entry
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Clean up any SDK listeners on component unmount
  useEffect(() => {
    return () => {
      // In case we hot-reload, the DOM listeners automatically garbage collect
    };
  }, []);

  const handleInitialize = () => {
    // Collect active metadata
    const metadata: Record<string, string> = {};
    if (metadataKey.trim() && metadataVal.trim()) {
      metadata[metadataKey.trim()] = metadataVal.trim();
    }

    // Initialize SDK
    RagChat.init({
      chatbotId: chatbotId.trim(),
      apiHost: 'http://localhost:3001',
      welcomeMessage: welcomeMessage.trim() || undefined,
      customerEmail: customerEmail.trim() || undefined,
      customerName: customerName.trim() || undefined,
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
    });

    addLog('SDK:INITIALIZED', {
      chatbotId: chatbotId.trim(),
      welcomeMessage: welcomeMessage.trim(),
      customer: { name: customerName, email: customerEmail },
      metadata,
    });

    setIsInitialized(true);

    // Register active bi-directional telemetry events
    RagChat.on('onOpen', (detail) => {
      addLog('EVENT:onOpen', detail || { chatbotId });
    });

    RagChat.on('onClose', (detail) => {
      addLog('EVENT:onClose', detail || { chatbotId });
    });

    RagChat.on('onMessage', (detail) => {
      addLog('EVENT:onMessage', detail);
    });

    RagChat.on('onAgentHandoff', (detail) => {
      addLog('EVENT:onAgentHandoff', detail || { chatbotId });
    });
  };

  const handleUpdateConfig = () => {
    if (!isInitialized) return;
    
    const metadata: Record<string, string> = {};
    if (metadataKey.trim() && metadataVal.trim()) {
      metadata[metadataKey.trim()] = metadataVal.trim();
    }

    const payload = {
      welcomeMessage: welcomeMessage.trim(),
      customerEmail: customerEmail.trim(),
      customerName: customerName.trim(),
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
    };

    RagChat.updateConfig(payload);
    addLog('SDK:UPDATE_CONFIG', payload);
  };

  const handleOpen = () => {
    if (!isInitialized) return;
    RagChat.open();
    addLog('SDK:CALL_METHOD', { method: 'RagChat.open()' });
  };

  const handleClose = () => {
    if (!isInitialized) return;
    RagChat.close();
    addLog('SDK:CALL_METHOD', { method: 'RagChat.close()' });
  };

  const handleToggle = () => {
    if (!isInitialized) return;
    RagChat.toggle();
    addLog('SDK:CALL_METHOD', { method: 'RagChat.toggle()' });
  };

  const handleReset = () => {
    if (!isInitialized) return;
    RagChat.reset();
    addLog('SDK:CALL_METHOD', { method: 'RagChat.reset()' });
  };

  const handleCopyCode = (code: string, tab: string) => {
    navigator.clipboard.writeText(code);
    setCopiedText(tab);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Generate code snippets dynamically based on the active state values
  const cdnCode = `<script>
  // 1. Declare the global RagChat queue
  window.RagChat = window.RagChat || function() { 
    (window.RagChat.q = window.RagChat.q || []).push(arguments);
  };

  // 2. Initialize with your parameters
  RagChat('init', {
    chatbotId: "${chatbotId}",
    apiHost: "https://api.ragchat.com",
    welcomeMessage: "${welcomeMessage}"${customerEmail ? `,\n    customerEmail: "${customerEmail}"` : ''}${customerName ? `,\n    customerName: "${customerName}"` : ''}
  });
</script>

<!-- 3. Load the SDK script asynchronously -->
<script src="https://cdn.ragchat.com/sdk.js" async></script>`;

  const npmCode = `// 1. Install using your package manager:
// npm install ragchat-sdk

import { RagChat } from 'ragchat-sdk';

// 2. Initialize in your entrypoint (e.g. main.js or App.tsx)
RagChat.init({
  chatbotId: "${chatbotId}",
  welcomeMessage: "${welcomeMessage}"${customerEmail ? `,\n  customerEmail: "${customerEmail}"` : ''}${customerName ? `,\n  customerName: "${customerName}"` : ''}
});

// 3. Open or control the chat programmatically
function MyChatButton() {
  return (
    <button onClick={() => RagChat.toggle()}>
      Toggle Chat Widget
    </button>
  );
}`;

  const eventsCode = `import { RagChat } from 'ragchat-sdk';

// Listen to RAGChat lifecycle and message events
const unsubscribeOpen = RagChat.on('onOpen', () => {
  console.log("Chat expanded!");
});

const unsubscribeMessage = RagChat.on('onMessage', ({ message }) => {
  console.log("Received message from " + message.role + ": " + message.content);
});

// Unsubscribe later (e.g. on React component unmount)
// unsubscribeOpen();
// unsubscribeMessage();`;

  return (
    <div>
      {/* App Header */}
      <header className="app-header">
        <div className="logo-container">
          <div className="logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <div className="logo-text">RAGChat <span>SDK Playground</span></div>
        </div>
        <span className="header-badge">v1.0.0 Stable</span>
      </header>

      {/* Main Grid Dashboard */}
      <main className="dashboard-grid">
        {/* Left Column: Interactive Settings Form */}
        <section className="glass-panel">
          <h2 className="panel-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
            Widget Settings
          </h2>

          <div className="form-group">
            <label className="form-label">Chatbot ID</label>
            <input 
              type="text" 
              className="text-input" 
              value={chatbotId} 
              onInput={(e) => setChatbotId(e.currentTarget.value)} 
              disabled={isInitialized}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Welcome Message</label>
            <input 
              type="text" 
              className="text-input" 
              value={welcomeMessage} 
              onInput={(e) => setWelcomeMessage(e.currentTarget.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Customer Email</label>
            <input 
              type="email" 
              className="text-input" 
              value={customerEmail} 
              onInput={(e) => setCustomerEmail(e.currentTarget.value)} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Customer Name</label>
            <input 
              type="text" 
              className="text-input" 
              value={customerName} 
              onInput={(e) => setCustomerName(e.currentTarget.value)} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">User Metadata (Key/Value)</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="text" 
                className="text-input" 
                placeholder="Key" 
                style={{ width: '40%' }}
                value={metadataKey} 
                onInput={(e) => setMetadataKey(e.currentTarget.value)} 
              />
              <input 
                type="text" 
                className="text-input" 
                placeholder="Value" 
                style={{ width: '60%' }}
                value={metadataVal} 
                onInput={(e) => setMetadataVal(e.currentTarget.value)} 
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {!isInitialized ? (
              <button className="btn btn-primary" onClick={handleInitialize} style={{ width: '100%' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
                Initialize SDK
              </button>
            ) : (
              <>
                <button className="btn btn-outline" onClick={handleUpdateConfig} style={{ width: '100%', borderColor: 'var(--accent-purple)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
                  </svg>
                  Push Config Update
                </button>
                
                <h3 className="form-label" style={{ marginTop: '8px', fontSize: '10px' }}>SDK Methods Playground</h3>
                <div className="control-buttons-grid">
                  <button className="btn btn-outline" onClick={handleOpen}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>
                    </svg>
                    open()
                  </button>
                  <button className="btn btn-outline" onClick={handleClose}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                      <line x1="9" x2="15" y1="9" y2="15"/>
                      <line x1="15" x2="9" y1="9" y2="15"/>
                    </svg>
                    close()
                  </button>
                  <button className="btn btn-outline" onClick={handleToggle}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <path d="M16 3h5v5M8 3H3v5M12 21v-8M21 16v5h-5M3 16v5h5"/>
                    </svg>
                    toggle()
                  </button>
                  <button className="btn btn-outline" onClick={handleReset} style={{ color: '#ef4444' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"/>
                    </svg>
                    reset()
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Right Column: Telemetry Log & Interactive Docs */}
        <section className="content-area">
          {/* Real-time Telemetry Event Terminal */}
          <div className="terminal-panel">
            <div className="terminal-header">
              <div className="terminal-title">
                <span className="terminal-dot"></span>
                Event Telemetry Log Stream
              </div>
              <button 
                className="btn-copy" 
                onClick={() => { setLogs([]); addLog('CONSOLE:CLEARED', {}); }}
                style={{ fontSize: '10px' }}
              >
                Clear Logs
              </button>
            </div>
            <div className="terminal-body">
              {logs.length === 0 ? (
                <div className="terminal-empty">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/>
                  </svg>
                  <span>Waiting for actions or custom widget event triggers...</span>
                </div>
              ) : (
                logs.map((log) => (
                  <div className="terminal-log-row" key={log.id}>
                    <div className="log-meta">
                      <span className="log-time">[{log.time}]</span>
                      <span className="log-event" style={{
                        color: log.event.startsWith('EVENT:') ? '#c084fc' : 
                               log.event.startsWith('SDK:UPDATE') ? '#38bdf8' : 
                               log.event.startsWith('SDK:CALL') ? '#fbbf24' : '#10b981'
                      }}>{log.event}</span>
                    </div>
                    {log.event === 'EVENT:onMessage' ? (
                      <div className="log-content">
                        <strong>Sender:</strong> <span style={{ color: '#a5b4fc', textTransform: 'capitalize' }}>{log.detail.message.role}</span> &mdash; 
                        <span style={{ fontStyle: 'italic', color: '#e2e8f0', marginLeft: '6px' }}>&quot;{log.detail.message.content}&quot;</span>
                      </div>
                    ) : Object.keys(log.detail).length > 0 ? (
                      <div className="log-detail-json">
                        {JSON.stringify(log.detail, null, 2)}
                      </div>
                    ) : (
                      <div className="log-content" style={{ color: '#6b7280' }}>
                        Method call dispatched successfully
                      </div>
                    )}
                  </div>
                ))
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>

          {/* Interactive Documentation Code Tabs */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div className="tabs-header">
              <button 
                type="button"
                className={`tab-btn ${activeTab === 'cdn' ? 'tab-btn-active' : ''}`}
                onClick={() => setActiveTab('cdn')}
              >
                CDN Integration
              </button>
              <button 
                type="button"
                className={`tab-btn ${activeTab === 'npm' ? 'tab-btn-active' : ''}`}
                onClick={() => setActiveTab('npm')}
              >
                NPM Package
              </button>
              <button 
                type="button"
                className={`tab-btn ${activeTab === 'events' ? 'tab-btn-active' : ''}`}
                onClick={() => setActiveTab('events')}
              >
                API Events
              </button>
            </div>

            <div style={{ marginTop: '16px' }}>
              {activeTab === 'cdn' && (
                <div className="code-wrapper">
                  <div className="code-header">
                    <span>HTML Snippet (Copy-Paste)</span>
                    <button className="btn-copy" onClick={() => handleCopyCode(cdnCode, 'cdn')}>
                      {copiedText === 'cdn' ? (
                        <>✓ Copied!</>
                      ) : (
                        <>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="code-block">
                    <code>
                      <span className="syntax-comment">&lt;!-- Embed snippet into parent HTML --&gt;</span>{'\n'}
                      <span className="syntax-keyword">&lt;script&gt;</span>{'\n'}
                      {'  '}<span className="syntax-comment">// 1. Initialize global queue</span>{'\n'}
                      {'  '}window.<span className="syntax-keyword">RagChat</span> = window.<span className="syntax-keyword">RagChat</span> || <span className="syntax-keyword">function</span>() &#123;{'\n'}
                      {'    '}(window.<span className="syntax-keyword">RagChat</span>.q = window.<span className="syntax-keyword">RagChat</span>.q || []).push(arguments);{'\n'}
                      {'  '}&#125;;{'\n'}{'\n'}
                      {'  '}<span className="syntax-comment">// 2. Configure variables</span>{'\n'}
                      {'  '}<span className="syntax-keyword">RagChat</span>(<span className="syntax-string">'init'</span>, &#123;{'\n'}
                      {'    '}chatbotId: <span className="syntax-string">&quot;{chatbotId}&quot;</span>,{'\n'}
                      {'    '}apiHost: <span className="syntax-string">&quot;http://localhost:3001&quot;</span>,{'\n'}
                      {'    '}welcomeMessage: <span className="syntax-string">&quot;{welcomeMessage}&quot;</span>
                      {customerEmail ? `,\n    customerEmail: "${customerEmail}"` : ''}
                      {customerName ? `,\n    customerName: "${customerName}"` : ''}
                      {'\n'}{'  '}&#125;);{'\n'}
                      <span className="syntax-keyword">&lt;/script&gt;</span>{'\n'}{'\n'}
                      <span className="syntax-comment">&lt;!-- 3. Load script asynchronously --&gt;</span>{'\n'}
                      <span className="syntax-keyword">&lt;script</span> <span className="syntax-string">src=&quot;http://localhost:3001/sdk.js&quot;</span> <span className="syntax-string">async</span><span className="syntax-keyword">&gt;&lt;/script&gt;</span>
                    </code>
                  </pre>
                </div>
              )}

              {activeTab === 'npm' && (
                <div className="code-wrapper">
                  <div className="code-header">
                    <span>NPM ESModule usage</span>
                    <button className="btn-copy" onClick={() => handleCopyCode(npmCode, 'npm')}>
                      {copiedText === 'npm' ? (
                        <>✓ Copied!</>
                      ) : (
                        <>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="code-block">
                    <code>
                      <span className="syntax-comment">// Install using pnpm or npm:</span>{'\n'}
                      <span className="syntax-comment">// pnpm add ragchat-sdk</span>{'\n'}{'\n'}
                      <span className="syntax-keyword">import</span> &#123; <span className="syntax-keyword">RagChat</span> &#125; <span className="syntax-keyword">from</span> <span className="syntax-string">'ragchat-sdk'</span>;{'\n'}{'\n'}
                      <span className="syntax-comment">// Configure parameters</span>{'\n'}
                      <span className="syntax-keyword">RagChat</span>.init(&#123;{'\n'}
                      {'  '}chatbotId: <span className="syntax-string">&quot;{chatbotId}&quot;</span>,{'\n'}
                      {'  '}apiHost: <span className="syntax-string">&quot;http://localhost:3001&quot;</span>,{'\n'}
                      {'  '}welcomeMessage: <span className="syntax-string">&quot;{welcomeMessage}&quot;</span>
                      {customerEmail ? `,\n  customerEmail: "${customerEmail}"` : ''}
                      {customerName ? `,\n  customerName: "${customerName}"` : ''}
                      {'\n'}&#125;);{'\n'}{'\n'}
                      <span className="syntax-comment">// Trigger programmatic methods</span>{'\n'}
                      <span className="syntax-keyword">RagChat</span>.open();{'\n'}
                      <span className="syntax-keyword">RagChat</span>.close();{'\n'}
                      <span className="syntax-keyword">RagChat</span>.toggle();
                    </code>
                  </pre>
                </div>
              )}

              {activeTab === 'events' && (
                <div className="code-wrapper">
                  <div className="code-header">
                    <span>Bi-directional Event Listeners</span>
                    <button className="btn-copy" onClick={() => handleCopyCode(eventsCode, 'events')}>
                      {copiedText === 'events' ? (
                        <>✓ Copied!</>
                      ) : (
                        <>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                          </svg>
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="code-block">
                    <code>
                      <span className="syntax-keyword">import</span> &#123; <span className="syntax-keyword">RagChat</span> &#125; <span className="syntax-keyword">from</span> <span className="syntax-string">'ragchat-sdk'</span>;{'\n'}{'\n'}
                      <span className="syntax-comment">// 1. Listen for open events</span>{'\n'}
                      <span className="syntax-keyword">const</span> unsubscribeOpen = <span className="syntax-keyword">RagChat</span>.on(<span className="syntax-string">'onOpen'</span>, (detail) =&gt; &#123;{'\n'}
                      {'  '}console.log(<span className="syntax-string">&quot;Chat expanded! Details:&quot;</span>, detail);{'\n'}
                      &#125;);{'\n'}{'\n'}
                      <span className="syntax-comment">// 2. Listen for messages (dispatched after streaming completes)</span>{'\n'}
                      <span className="syntax-keyword">const</span> unsubscribeMsg = <span className="syntax-keyword">RagChat</span>.on(<span className="syntax-string">'onMessage'</span>, (&#123; message &#125;) =&gt; &#123;{'\n'}
                      {'  '}console.log(<span className="syntax-string">&quot;Received from &quot; + message.role + &quot;: &quot; + message.content</span>);{'\n'}
                      &#125;);{'\n'}{'\n'}
                      <span className="syntax-comment">// 3. To unsubscribe later:</span>{'\n'}
                      <span className="syntax-comment">// unsubscribeOpen();</span>{'\n'}
                      <span className="syntax-comment">// unsubscribeMsg();</span>
                    </code>
                  </pre>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
