import { useState, useRef, useEffect } from 'preact/hooks';
import { marked } from 'marked';

// Configure marked for synchronous parsing
marked.setOptions({
  breaks: true,
  gfm: true,
});

interface Message {
  id: string;
  role: 'user' | 'assistant';
  actualRole?: 'user' | 'model' | 'agent';
  content: string;
  createdAt?: string;
  senderName?: string | null;
}

export function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const isLoadingRef = useRef(false);
  useEffect(() => { isLoadingRef.current = isLoading; }, [isLoading]);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [config, setConfig] = useState<any>(null);
  const [chatbotData, setChatbotData] = useState<any>(null);
  
  // Intercom-like state
  const [conversationId, setConversationId] = useState<string | null>(null);
  const conversationIdRef = useRef<string | null>(null);
  const [mode, setMode] = useState<'ai' | 'human'>('ai');
  const [status, setStatus] = useState<'open' | 'closed'>('open');
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // Wait for config to be available and listen for updates
  useEffect(() => {
    // @ts-ignore
    const checkConfig = () => {
      // @ts-ignore
      if (window.ragchatConfig) {
        // @ts-ignore
        const newConfig = window.ragchatConfig;
        setConfig(newConfig);
      } else {
        // Retry after a short delay
        setTimeout(checkConfig, 100);
      }
    };
    
    checkConfig();
    
    // Listen for config updates
    // @ts-ignore
    const handleConfigUpdate = () => {
      // @ts-ignore
      if (window.ragchatConfig) {
        // @ts-ignore
        const newConfig = window.ragchatConfig;
        setConfig(newConfig);
      }
    };
    
    const interval = setInterval(handleConfigUpdate, 300);
    return () => clearInterval(interval);
  }, []);

  // Load chatbot data from public endpoint on config load
  useEffect(() => {
    if (!config) return;
    const fetchChatbotData = async () => {
      try {
        const res = await fetch(`${config.apiHost}/api/public/chatbots/${config.chatbotId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.chatbot) {
            setChatbotData(data.chatbot);
          }
        }
      } catch (err) {
        console.error('Failed to load chatbot details:', err);
      }
    };
    fetchChatbotData();
  }, [config]);

  // Load conversation history on config load
  useEffect(() => {
    if (!config) return;
    const storedConvId = localStorage.getItem(`ragchat_conv_${config.chatbotId}`) || 
                         localStorage.getItem(`ragchat_session_id_${config.chatbotId}`);
    const storedUnread = localStorage.getItem(`ragchat_unread_${config.chatbotId}`);
    if (storedUnread) {
      setUnreadCount(parseInt(storedUnread, 10) || 0);
    } else {
      setUnreadCount(0);
    }

    if (storedConvId) {
      localStorage.setItem(`ragchat_conv_${config.chatbotId}`, storedConvId);
      localStorage.setItem(`ragchat_session_id_${config.chatbotId}`, storedConvId);
      conversationIdRef.current = storedConvId;
      setConversationId(storedConvId);
      loadConversationHistory(storedConvId);
    } else {
      conversationIdRef.current = null;
      setConversationId(null);
      setMessages([]);
      setMode('ai');
      setStatus('open');
    }
  }, [config]);

  // Synchronize unread count when messages, isOpen, or config changes
  useEffect(() => {
    if (!config) return;

    if (isOpen) {
      setUnreadCount(0);
      localStorage.setItem(`ragchat_unread_${config.chatbotId}`, '0');
      if (messages.length > 0) {
        const lastMsg = messages[messages.length - 1];
        localStorage.setItem(`ragchat_last_read_${config.chatbotId}`, lastMsg.id);
      }
    } else {
      if (messages.length === 0) {
        setUnreadCount(0);
        localStorage.setItem(`ragchat_unread_${config.chatbotId}`, '0');
        return;
      }

      const lastReadId = localStorage.getItem(`ragchat_last_read_${config.chatbotId}`);
      if (lastReadId) {
        const index = messages.findIndex(m => m.id === lastReadId);
        if (index !== -1) {
          // Count assistant/agent messages after the last read message
          const count = messages.slice(index + 1).filter(m => m.role === 'assistant').length;
          setUnreadCount(count);
          localStorage.setItem(`ragchat_unread_${config.chatbotId}`, count.toString());
        } else {
          // If the lastReadId is not found (e.g., initial fetch of history), set it to the last message ID
          const lastMsg = messages[messages.length - 1];
          localStorage.setItem(`ragchat_last_read_${config.chatbotId}`, lastMsg.id);
          setUnreadCount(0);
          localStorage.setItem(`ragchat_unread_${config.chatbotId}`, '0');
        }
      } else {
        // No last read message recorded yet. Set it to the last message ID
        const lastMsg = messages[messages.length - 1];
        localStorage.setItem(`ragchat_last_read_${config.chatbotId}`, lastMsg.id);
        setUnreadCount(0);
        localStorage.setItem(`ragchat_unread_${config.chatbotId}`, '0');
      }
    }
  }, [isOpen, messages, config]);

  // Real-time polling for agent replies
  useEffect(() => {
    if (!isOpen || !conversationId || !config) return;

    const pollInterval = setInterval(async () => {
      // Skip polling updates if we are actively streaming a response
      if (isLoadingRef.current) return;
      
      try {
        const res = await fetch(`${config.apiHost}/api/public/conversations/${conversationId}/messages`);
        if (!res.ok) return;
        const data = await res.json();
        
        if (data.messages) {
          // Compare length and last message content to decide whether to update
          setMessages(prev => {
            const hasChanged = prev.length !== data.messages.length || 
                               prev.some((msg, i) => msg.content !== data.messages[i]?.content || msg.actualRole !== data.messages[i]?.actualRole);
            if (hasChanged) {
              return data.messages;
            }
            return prev;
          });
        }
        if (data.conversation) {
          setMode(data.conversation.mode);
          setStatus(data.conversation.status);
        }
      } catch (e) {
        console.error('Polling error:', e);
      }
    }, 2500);

    return () => clearInterval(pollInterval);
  }, [isOpen, conversationId, config]);

  if (!config) {
    return null;
  }

  const loadConversationHistory = async (convId: string) => {
    try {
      const res = await fetch(`${config.apiHost}/api/public/conversations/${convId}/messages`);
      if (!res.ok) throw new Error('Failed to load history');
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
      if (data.conversation) {
        setMode(data.conversation.mode);
        setStatus(data.conversation.status);
      }
    } catch (e) {
      console.error('Error loading history:', e);
      localStorage.removeItem(`ragchat_conv_${config.chatbotId}`);
      localStorage.removeItem(`ragchat_session_id_${config.chatbotId}`);
      localStorage.removeItem(`ragchat_unread_${config.chatbotId}`);
      localStorage.removeItem(`ragchat_last_read_${config.chatbotId}`);
      setConversationId(null);
    }
  };

  const requestHuman = async (convId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${config.apiHost}/api/public/conversations/${convId}/request-human`, {
        method: 'POST'
      });
      if (res.ok) {
        const data = await res.json();
        setMode('human');
        if (data.message) {
          setMessages(prev => [...prev, data.message]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTalkToHuman = async () => {
    if (!config) return;
    
    if (!conversationId) {
      setIsLoading(true);
      setError(null);
      try {
        const userMsg: Message = {
          id: `msg-${Date.now()}`,
          role: 'user',
          content: 'Hello! I would like to speak to a human agent, please.',
        };
        setMessages(prev => [...prev, userMsg]);

        const res = await fetch(`${config.apiHost}/api/chat/${config.chatbotId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: userMsg.content }),
        });
        
        if (!res.ok) throw new Error('Failed to start conversation');
        
        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        if (!reader) throw new Error('No body');
        
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.slice(6));
              if (data.conversationId) {
                localStorage.setItem(`ragchat_conv_${config.chatbotId}`, data.conversationId);
                localStorage.setItem(`ragchat_session_id_${config.chatbotId}`, data.conversationId);
                setConversationId(data.conversationId);
                await loadConversationHistory(data.conversationId);
                break;
              }
            }
          }
        }
      } catch (err) {
        console.error(err);
        setError('Failed to initiate agent handoff.');
      } finally {
        setIsLoading(false);
      }
    } else {
      await requestHuman(conversationId);
    }
  };

  const handleResetChat = () => {
    if (!config) return;
    localStorage.removeItem(`ragchat_conv_${config.chatbotId}`);
    localStorage.removeItem(`ragchat_session_id_${config.chatbotId}`);
    localStorage.removeItem(`ragchat_unread_${config.chatbotId}`);
    localStorage.removeItem(`ragchat_last_read_${config.chatbotId}`);
    conversationIdRef.current = null;
    setConversationId(null);
    setMessages([]);
    setMode('ai');
    setStatus('open');
    setUnreadCount(0);
    setError(null);
    setInput('');
  };

  const submitMessage = async (text: string) => {
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    const assistantMessageId = `assistant-${Date.now()}`;
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
    };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      const res = await fetch(`${config.apiHost}/api/chat/${config.chatbotId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Use the ref so we always send the latest conversationId even if state hasn't re-rendered yet
        body: JSON.stringify({ message: userMessage.content, conversationId: conversationIdRef.current }),
      });

      if (!res.ok) {
        throw new Error('Failed to get response');
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      let buffer = '';
      let fullResponse = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.conversationId && !conversationIdRef.current) {
                localStorage.setItem(`ragchat_conv_${config.chatbotId}`, data.conversationId);
                localStorage.setItem(`ragchat_session_id_${config.chatbotId}`, data.conversationId);
                conversationIdRef.current = data.conversationId;
                setConversationId(data.conversationId);
              }
              if (data.mode) {
                setMode(data.mode);
              }
              if (data.chunk) {
                fullResponse += data.chunk;
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessageId 
                    ? { ...msg, content: fullResponse }
                    : msg
                ));
              }
              if (data.done) {
                setIsLoading(false);
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch (parseError) {
              console.error('Error parsing SSE data:', parseError);
            }
          }
        }
      }

      // Handle any remaining buffer
      if (buffer) {
        const lines = buffer.split('\n\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.chunk) {
                fullResponse += data.chunk;
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessageId 
                    ? { ...msg, content: fullResponse }
                    : msg
                ));
              }
              if (data.done) {
                setIsLoading(false);
              }
            } catch (parseError) {
              console.error('Error parsing final SSE data:', parseError);
            }
          }
        }
      }

      setIsLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to send message. Please try again.');
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMessageId 
          ? { ...msg, content: 'Sorry, something went wrong. Please try again.' }
          : msg
      ));
      setIsLoading(false);
    }
  };

  const sendMessage = async (e: Event) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input.trim();
    setInput('');
    await submitMessage(text);
  };

  const handleSuggestionClick = async (question: string) => {
    if (isLoading) return;
    await submitMessage(question);
  };

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  return (
    <div className="ragchat-widget">
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-header-content">
              <div className="chat-header-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
              </div>
              <div>
                <div className="chat-header-title">Support Desk</div>
                <div className="chat-header-subtitle-container">
                  {mode === 'human' ? (
                    <span className="badge-mode badge-live">
                      <span className="dot dot-green"></span> Live Agent
                    </span>
                  ) : (
                    <span className="badge-mode badge-ai">
                      <span className="dot dot-purple"></span> AI Assistant
                    </span>
                  )}
                  {status === 'closed' && (
                    <span className="badge-mode badge-closed">Closed</span>
                  )}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {conversationId && (
                <button 
                  className="chat-close-btn"
                  onClick={handleResetChat}
                  title="Restart conversation"
                  aria-label="Restart conversation"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
                  </svg>
                </button>
              )}
              <button 
                className="chat-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>
          
          <div className="chat-messages">
            {messages.length === 0 && (
              <>
                <div className="chat-welcome">
                  <div className="chat-welcome-text">
                    {(chatbotData && chatbotData.welcomeMessage) || config.welcomeMessage || (
                      <>How can we <span className="serif-accent">help</span> you?</>
                    )}
                  </div>
                  <div className="chat-welcome-sub">
                    Our AI assistant is ready to answer.
                  </div>
                </div>
                {chatbotData?.suggestedQuestions && chatbotData.suggestedQuestions.filter((q: string) => q.trim() !== '').length > 0 && (
                  <div className="chat-suggestions-container">
                    {chatbotData.suggestedQuestions
                      .filter((q: string) => q.trim() !== '')
                      .map((question: string, index: number) => (
                        <button
                          key={index}
                          type="button"
                          className="chat-suggestion-pill animate-in fade-in slide-in-from-bottom-2 duration-300"
                          style={{ animationDelay: `${index * 50}ms` }}
                          onClick={() => handleSuggestionClick(question)}
                          disabled={isLoading}
                        >
                          {question}
                        </button>
                      ))}
                  </div>
                )}
              </>
            )}
            
            {messages.map((message) => {
              const isUser = message.role === 'user';
              const isSystem = message.senderName === 'System';
              const isAgent = message.actualRole === 'agent';

              if (isSystem) {
                return (
                  <div key={message.id} className="system-message-pill">
                    <span>{message.content}</span>
                  </div>
                );
              }

              return (
                <div key={message.id} className={`message ${isUser ? 'message-user' : 'message-assistant'} ${isAgent ? 'message-agent' : ''}`}>
                  <div className="message-content">
                    {!isUser && isAgent && (
                      <div className="message-sender-name">
                        🧑‍💼 {message.senderName || 'Support Agent'}
                      </div>
                    )}
                    {isUser ? (
                      <div className="message-text">{message.content}</div>
                    ) : message.content === '' ? (
                      // Empty assistant bubble = still loading; show typing dots instead of blank
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    ) : (
                      <div 
                        className="message-text"
                        dangerouslySetInnerHTML={{ __html: marked.parse(message.content) as string }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
            
            {/* Typing indicator is rendered INSIDE the empty assistant bubble (see message map above), not as a separate bubble */}
            
            {error && (
              <div className="message message-error">
                <div className="message-content">
                  <div className="message-text">{error}</div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
          
          {mode === 'ai' && status !== 'closed' && (
            <div className="chat-human-handoff-bar">
              <span>Need more help?</span>
              <button onClick={handleTalkToHuman} className="chat-human-handoff-btn">
                Talk to a human
              </button>
            </div>
          )}

          {status === 'closed' ? (
            <div className="chat-closed-notice">
              This conversation was marked as closed. Send a message to re-open.
            </div>
          ) : null}
          
          <form className="chat-input-area" onSubmit={sendMessage}>
            <input
              className="chat-input"
              value={input}
              onInput={(e) => setInput(e.currentTarget.value)}
              placeholder={mode === 'human' ? "Type a message to our agent..." : "Type your message..."}
              disabled={isLoading}
            />
            <button 
              type="submit"
              className="chat-send-btn"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 2L9 11M18 2L12 18L9 11M18 2L2 8L9 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </form>
        </div>
      )}
      
      <button 
        className={`chat-toggle-btn ${isOpen ? 'chat-toggle-btn-open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
        {!isOpen && unreadCount > 0 && (
          <span className="chat-badge">{unreadCount}</span>
        )}
      </button>
    </div>
  );
}
