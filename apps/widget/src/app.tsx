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
  const lastDispatchedMsgId = useRef<string | null>(null);
  const [config, setConfig] = useState<any>(null);
  const configRef = useRef(config);
  useEffect(() => { configRef.current = config; }, [config]);
  const [chatbotData, setChatbotData] = useState<any>(null);
  
  // Intercom-like state
  const [conversationId, setConversationId] = useState<string | null>(null);
  const conversationIdRef = useRef<string | null>(null);
  const [mode, setMode] = useState<'ai' | 'human'>('ai');
  const [status, setStatus] = useState<'open' | 'closed'>('open');
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // Teaser Welcome Callout states
  const [isTeaserClosed, setIsTeaserClosed] = useState(false);

  useEffect(() => {
    if (!config?.chatbotId) return;
    try {
      const closed = localStorage.getItem(`ragchat_teaser_closed_${config.chatbotId}`);
      if (closed === 'true') {
        setIsTeaserClosed(true);
      }
    } catch (e) {
      console.error(e);
    }
  }, [config]);

  const handleCloseTeaser = (e: any) => {
    e.stopPropagation();
    setIsTeaserClosed(true);
    if (config?.chatbotId) {
      try {
        localStorage.setItem(`ragchat_teaser_closed_${config.chatbotId}`, 'true');
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleTeaserClick = () => {
    setIsOpen(true);
  };

  // Booking states
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [selectedDates, setSelectedDates] = useState<Record<string, string>>({});
  const [selectedSlots, setSelectedSlots] = useState<Record<string, any>>({});
  const [bookingNames, setBookingNames] = useState<Record<string, string>>({});
  const [bookingEmails, setBookingEmails] = useState<Record<string, string>>({});
  const [completedBookings, setCompletedBookings] = useState<Record<string, boolean>>({});
  const [submittingBookings, setSubmittingBookings] = useState<Record<string, boolean>>({});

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
    if (!config?.chatbotId) return;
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
  }, [config?.chatbotId]);

  // Load conversation history on config load
  useEffect(() => {
    if (!config?.chatbotId) return;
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
  }, [config?.chatbotId]);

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
        
        // If the conversation was reset or switched in the meantime, ignore
        if (conversationId !== conversationIdRef.current) return;

        const data = await res.json();
        
        // Re-check after parsing JSON
        if (conversationId !== conversationIdRef.current) return;
        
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

  // Load available slots on widget load
  useEffect(() => {
    if (!config || !isOpen) return;
    const fetchSlots = async () => {
      try {
        const res = await fetch(`${config.apiHost}/api/public/chatbots/${config.chatbotId}/availability`);
        if (res.ok) {
          const data = await res.json();
          setAvailableSlots(data.slots || []);
        }
      } catch (e) {
        console.error("Error loading availability slots:", e);
      }
    };
    fetchSlots();
  }, [config, isOpen]);

  // Listen for open/close/toggle/reset/update events from the SDK
  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    const handleClose = () => setIsOpen(false);
    const handleToggle = () => setIsOpen(prev => !prev);
    const handleReset = () => handleResetChat();
    const handleUpdateConfig = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setConfig((prev: any) => {
          const updated = { ...prev, ...customEvent.detail };
          // @ts-ignore
          window.ragchatConfig = updated;
          return updated;
        });
      }
    };

    window.addEventListener('ragchat:open', handleOpen);
    window.addEventListener('ragchat:close', handleClose);
    window.addEventListener('ragchat:toggle', handleToggle);
    window.addEventListener('ragchat:reset', handleReset);
    window.addEventListener('ragchat:update-config', handleUpdateConfig);

    return () => {
      window.removeEventListener('ragchat:open', handleOpen);
      window.removeEventListener('ragchat:close', handleClose);
      window.removeEventListener('ragchat:toggle', handleToggle);
      window.removeEventListener('ragchat:reset', handleReset);
      window.removeEventListener('ragchat:update-config', handleUpdateConfig);
    };
  }, [config?.chatbotId]);

  // Dispatch open/close events to parent page
  useEffect(() => {
    if (!config) return;
    const eventName = isOpen ? 'ragchat:onOpen' : 'ragchat:onClose';
    window.dispatchEvent(new CustomEvent(eventName, { detail: { chatbotId: config.chatbotId } }));
  }, [isOpen, config]);

  // Dispatch agent handoff events to parent page
  useEffect(() => {
    if (config && mode === 'human') {
      window.dispatchEvent(new CustomEvent('ragchat:onAgentHandoff', { detail: { chatbotId: config.chatbotId } }));
    }
  }, [mode, config]);

  // Dispatch message events to parent page (respecting streaming state)
  useEffect(() => {
    if (!config || messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];

    if (lastMsg.id !== lastDispatchedMsgId.current) {
      const isUser = lastMsg.role === 'user';
      const isDoneStreaming = !isLoading;

      if (isUser || isDoneStreaming) {
        lastDispatchedMsgId.current = lastMsg.id;
        window.dispatchEvent(new CustomEvent('ragchat:onMessage', {
          detail: {
            chatbotId: config.chatbotId,
            message: lastMsg
          }
        }));
      }
    }
  }, [messages, isLoading, config]);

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
    const currentConfig = configRef.current;
    if (!currentConfig) return;
    localStorage.removeItem(`ragchat_conv_${currentConfig.chatbotId}`);
    localStorage.removeItem(`ragchat_session_id_${currentConfig.chatbotId}`);
    localStorage.removeItem(`ragchat_unread_${currentConfig.chatbotId}`);
    localStorage.removeItem(`ragchat_last_read_${currentConfig.chatbotId}`);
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

  const renderScheduler = (msgId: string) => {
    const isCompleted = completedBookings[msgId];
    const isSubmitting = submittingBookings[msgId];
    const selectedDate = selectedDates[msgId] || '';
    const selectedSlot = selectedSlots[msgId] || null;
    const nameVal = bookingNames[msgId] || '';
    const emailVal = bookingEmails[msgId] || '';

    if (isCompleted) {
      // Build Google Calendar Link
      const formatGoogleDate = (dateStr: string) => {
        try {
          return new Date(dateStr).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        } catch (e) {
          return '';
        }
      };
      
      const startStr = selectedSlot ? formatGoogleDate(selectedSlot.startTime) : '';
      const endStr = selectedSlot ? formatGoogleDate(selectedSlot.endTime) : '';
      const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Consultation Chat Call')}&dates=${startStr}/${endStr}&details=${encodeURIComponent('Appointment booked via support assistant chat widget.')}&sf=true&output=xml`;

      const downloadICS = () => {
        if (!selectedSlot) return;
        const icsContent = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//RAGChat//Scheduler//EN',
          'CALSCALE:GREGORIAN',
          'BEGIN:VEVENT',
          `SUMMARY:Consultation Chat Call`,
          `DTSTART:${startStr}`,
          `DTEND:${endStr}`,
          'DESCRIPTION:Appointment booked via support assistant chat widget.',
          'STATUS:CONFIRMED',
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'appointment.ics');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      };

      return (
        <div style={{
          marginTop: '10px',
          padding: '14px',
          background: '#ecfdf5',
          border: '1px solid #a7f3d0',
          borderRadius: '12px',
          color: '#065f46',
          fontSize: '10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
            <span style={{ fontSize: '14px' }}>📅</span>
            <span>Appointment successfully booked! Thank you.</span>
          </div>
          
          {selectedSlot && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <a 
                href={googleUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  flex: 1,
                  padding: '6px 8px',
                  background: '#047857',
                  color: 'white',
                  borderRadius: '6px',
                  textAlign: 'center',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  fontSize: '9px',
                  display: 'inline-block'
                }}
              >
                Add to Google Calendar
              </a>
              <button
                type="button"
                onClick={downloadICS}
                style={{
                  flex: 1,
                  padding: '6px 8px',
                  background: 'white',
                  color: '#047857',
                  border: '1px solid #a7f3d0',
                  borderRadius: '6px',
                  textAlign: 'center',
                  fontWeight: 'bold',
                  fontSize: '9px',
                  cursor: 'pointer'
                }}
              >
                Download .ics File
              </button>
            </div>
          )}
        </div>
      );
    }

    if (availableSlots.length === 0) {
      return (
        <div style={{ marginTop: '10px', fontSize: '9px', color: '#64748b', fontStyle: 'italic' }}>
          No available appointment slots at this time. Please try again later.
        </div>
      );
    }

    // Group slots by date
    const slotsByDate: Record<string, any[]> = {};
    availableSlots.forEach(slot => {
      const dateStr = new Date(slot.startTime).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });
      if (!slotsByDate[dateStr]) slotsByDate[dateStr] = [];
      slotsByDate[dateStr].push(slot);
    });

    const dates = Object.keys(slotsByDate);
    const activeDate = selectedDate || dates[0] || '';
    const activeSlots = slotsByDate[activeDate] || [];

    const handleSelectDate = (d: string) => {
      setSelectedDates(prev => ({ ...prev, [msgId]: d }));
      setSelectedSlots(prev => ({ ...prev, [msgId]: null }));
    };

    const handleSelectSlot = (slot: any) => {
      setSelectedSlots(prev => ({ ...prev, [msgId]: slot }));
    };

    const handleConfirmBooking = async () => {
      if (!nameVal.trim() || !emailVal.trim() || !selectedSlot) {
        alert("Please fill in your name, email, and choose a time slot.");
        return;
      }
      
      setSubmittingBookings(prev => ({ ...prev, [msgId]: true }));
      try {
        const res = await fetch(`${config.apiHost}/api/public/chatbots/${config.chatbotId}/bookings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: 'Consultation Chat Call',
            customerName: nameVal,
            customerEmail: emailVal,
            startTime: selectedSlot.startTime,
            endTime: selectedSlot.endTime,
            conversationId: conversationIdRef.current
          })
        });

        if (res.ok) {
          setCompletedBookings(prev => ({ ...prev, [msgId]: true }));
          // Reload conversation history to fetch system notification messages
          setTimeout(async () => {
            if (conversationIdRef.current) {
              await loadConversationHistory(conversationIdRef.current);
            }
          }, 800);
        } else {
          alert("Failed to submit booking slot. Please select another slot.");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setSubmittingBookings(prev => ({ ...prev, [msgId]: false }));
      }
    };

    return (
      <div className="widget-inline-scheduler" style={{
        marginTop: '10px',
        padding: '12px',
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        textAlign: 'left'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
          <span style={{ fontSize: '14px' }}>📅</span>
          <span style={{ fontWeight: 'extrabold', fontSize: '10px', color: '#1e293b' }}>Select Time Slot</span>
        </div>

        {/* Date chips */}
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px', scrollbarWidth: 'none' }}>
          {dates.map(d => (
            <button
              key={d}
              type="button"
              onClick={() => handleSelectDate(d)}
              style={{
                padding: '4px 8px',
                borderRadius: '8px',
                border: d === activeDate ? '1px solid #4f46e5' : '1px solid #e2e8f0',
                background: d === activeDate ? '#4f46e5' : 'white',
                color: d === activeDate ? 'white' : '#475569',
                fontSize: '8px',
                fontWeight: 'bold',
                whiteSpace: 'nowrap',
                cursor: 'pointer'
              }}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Time slots */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
          {activeSlots.map((slot, sIdx) => {
            const isSelected = selectedSlot && selectedSlot.startTime === slot.startTime;
            const timeLabel = new Date(slot.startTime).toLocaleTimeString(undefined, {
              hour: '2-digit',
              minute: '2-digit'
            });
            return (
              <button
                key={sIdx}
                type="button"
                onClick={() => handleSelectSlot(slot)}
                style={{
                  padding: '6px 4px',
                  borderRadius: '8px',
                  border: isSelected ? '1px solid #4f46e5' : '1px solid #e2e8f0',
                  background: isSelected ? '#4f46e5' : 'white',
                  color: isSelected ? 'white' : '#334155',
                  fontSize: '9px',
                  fontWeight: 'semibold',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                {timeLabel}
              </button>
            );
          })}
        </div>

        {/* Confirm form */}
        {selectedSlot && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '8px', animation: 'fade-in 0.2s' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type="text"
                placeholder="Name"
                value={nameVal}
                onInput={e => setBookingNames(prev => ({ ...prev, [msgId]: e.currentTarget.value }))}
                style={{
                  width: '50%',
                  padding: '6px 8px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '9px',
                  outline: 'none',
                  background: 'white'
                }}
              />
              <input
                type="email"
                placeholder="Email"
                value={emailVal}
                onInput={e => setBookingEmails(prev => ({ ...prev, [msgId]: e.currentTarget.value }))}
                style={{
                  width: '50%',
                  padding: '6px 8px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '9px',
                  outline: 'none',
                  background: 'white'
                }}
              />
            </div>
            <button
              type="button"
              onClick={handleConfirmBooking}
              disabled={isSubmitting || !nameVal.trim() || !emailVal.trim()}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '8px',
                border: 'none',
                background: '#4f46e5',
                color: 'white',
                fontSize: '9px',
                fontWeight: 'bold',
                cursor: 'pointer',
                opacity: isSubmitting || !nameVal.trim() || !emailVal.trim() ? 0.6 : 1
              }}
            >
              {isSubmitting ? 'Scheduling...' : 'Confirm Appointment'}
            </button>
          </div>
        )}
      </div>
    );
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

  const theme = config?.theme || {};
  const alignment = theme.position === 'left' ? 'left' : 'right';

  const toUnit = (val: any) => {
    if (val === undefined || val === null) return undefined;
    if (typeof val === 'number') return `${val}px`;
    if (typeof val === 'string' && /^\d+$/.test(val)) return `${val}px`;
    return val;
  };

  const dynamicStyle: Record<string, string | undefined> = {
    '--ragchat-config-primary': theme.primaryColor,
    '--ragchat-config-primary-hover': theme.primaryHoverColor,
    '--ragchat-config-primary-glow': theme.primaryGlowColor,

    '--ragchat-config-toggle-bg': theme.toggleBg,
    '--ragchat-config-toggle-icon': theme.toggleIconColor,
    '--ragchat-config-toggle-hover': theme.toggleBgHover,

    '--ragchat-config-window-bg': theme.windowBg,
    '--ragchat-config-window-border': theme.windowBorderColor,
    '--ragchat-config-window-radius': toUnit(theme.windowRadius),
    '--ragchat-config-backdrop-blur': toUnit(theme.backdropBlur),

    '--ragchat-config-width': toUnit(theme.width),
    '--ragchat-config-height': toUnit(theme.height),

    '--ragchat-config-user-bubble-bg': theme.userBubbleBg,
    '--ragchat-config-user-bubble-text': theme.userBubbleTextColor,

    '--ragchat-config-bot-bubble-bg': theme.botBubbleBg,
    '--ragchat-config-bot-bubble-text': theme.botBubbleTextColor,
    '--ragchat-config-bot-bubble-border': theme.botBubbleBorderColor,

    '--ragchat-config-header-bg': theme.headerBg,
    '--ragchat-config-header-text': theme.headerTextColor,
    '--ragchat-config-header-border': theme.headerBorderColor,

    '--ragchat-config-bubble-radius': toUnit(theme.bubbleRadius),

    '--ragchat-config-pos-bottom': toUnit(theme.bottomOffset),
    '--ragchat-config-pos-left': alignment === 'left' ? toUnit(theme.sideOffset || '24px') : 'auto',
    '--ragchat-config-pos-right': alignment === 'right' ? toUnit(theme.sideOffset || '24px') : 'auto',
    '--ragchat-config-pos-origin': alignment === 'left' ? 'left' : 'right',
  };

  const filteredStyles = Object.entries(dynamicStyle).reduce((acc, [key, val]) => {
    if (val !== undefined) {
      acc[key] = val;
    }
    return acc;
  }, {} as Record<string, string>);

  const welcomeTitleElement = theme.welcomeTitle || (chatbotData && chatbotData.welcomeMessage) || config.welcomeMessage || (
    <>How can we <span className="serif-accent">help</span> you?</>
  );

  const welcomeSubtitleElement = theme.welcomeSubtitle || "Our AI assistant is ready to answer.";

  const finalTeaserEnabled = config?.teaserEnabled !== undefined 
    ? config.teaserEnabled 
    : (chatbotData ? (chatbotData.teaserEnabled ?? true) : false);

  const finalTeaserTitle = config?.teaserTitle 
    || chatbotData?.teaserTitle 
    || 'Ask me anything!';

  const finalTeaserSubtitle = config?.teaserSubtitle 
    || chatbotData?.teaserSubtitle 
    || 'Have questions? I reply instantly.';

  const finalTeaserAvatar = config?.teaserTitle
    ? config.teaserTitle[0].toUpperCase()
    : (chatbotData?.name || 'A')[0].toUpperCase();

  return (
    <div className="ragchat-widget" style={filteredStyles}>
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
                    {welcomeTitleElement}
                  </div>
                  <div className="chat-welcome-sub">
                    {welcomeSubtitleElement}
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
                      <>
                        <div 
                          className="message-text"
                          dangerouslySetInnerHTML={{ __html: marked.parse(message.content.replace(/\[BOOKING_?WIDGET\]/gi, '').trim()) as string }}
                        />
                        {!isUser && /\[BOOKING_?WIDGET\]/i.test(message.content) && renderScheduler(message.id)}
                      </>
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
          
          {mode === 'ai' && status !== 'closed' && messages.filter(m => m.role === 'user').length >= 3 && (
            <div className="chat-human-handoff-bar">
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
      {finalTeaserEnabled && !isOpen && !isTeaserClosed && (
        <div 
          className={`chat-teaser ${alignment === 'left' ? 'chat-teaser-left' : ''}`}
          onClick={handleTeaserClick}
        >
          <button 
            className="chat-teaser-close"
            onClick={handleCloseTeaser}
            aria-label="Close welcome bubble"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
          <div className="chat-teaser-content">
            <div className="chat-teaser-avatar">
              {finalTeaserAvatar}
            </div>
            <div className="chat-teaser-text">
              <div className="chat-teaser-title">{finalTeaserTitle}</div>
              <div className="chat-teaser-subtitle">{finalTeaserSubtitle}</div>
            </div>
          </div>
        </div>
      )}

      <button 
        className={`chat-toggle-btn ${isOpen ? 'chat-toggle-btn-open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
