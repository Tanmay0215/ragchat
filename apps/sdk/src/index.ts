export interface RagChatConfig {
  chatbotId: string;
  apiHost?: string;
  welcomeMessage?: string;
  customerEmail?: string;
  customerName?: string;
  metadata?: Record<string, any>;
  widgetUrl?: string;
  theme?: Record<string, any>;
  teaserEnabled?: boolean;
  teaserTitle?: string;
  teaserSubtitle?: string;
}

class RagChatSDK {
  private initialized = false;

  /**
   * Initializes the chat widget, sets the global configuration, and injects the widget script.
   */
  init(config: RagChatConfig) {
    if (this.initialized) return;
    this.initialized = true;

    // 1. Assign configuration globally for the widget to read
    (window as any).ragchatConfig = {
      chatbotId: config.chatbotId,
      apiHost: config.apiHost || 'http://localhost:3001',
      welcomeMessage: config.welcomeMessage,
      customerEmail: config.customerEmail,
      customerName: config.customerName,
      metadata: config.metadata,
      theme: config.theme,
      teaserEnabled: config.teaserEnabled,
      teaserTitle: config.teaserTitle,
      teaserSubtitle: config.teaserSubtitle,
    };

    // 2. Dynamically inject the widget.js script if not present
    if (!document.getElementById('ragchat-widget-script')) {
      const script = document.createElement('script');
      script.id = 'ragchat-widget-script';
      
      const apiHost = config.apiHost || 'http://localhost:3001';
      
      // Fallback url resolver
      let widgetUrl = config.widgetUrl || `${apiHost}/widget.js`;
      
      // If we are developing locally, resolve to the vite dev server for widget
      if (!config.widgetUrl && (apiHost.includes('localhost:3001') || apiHost.includes('127.0.0.1:3001'))) {
        widgetUrl = 'http://localhost:5173/widget.js';
      }

      script.src = widgetUrl;
      script.async = true;
      document.body.appendChild(script);
    }
  }

  /**
   * Opens the chat window.
   */
  open() {
    window.dispatchEvent(new CustomEvent('ragchat:open'));
  }

  /**
   * Closes the chat window.
   */
  close() {
    window.dispatchEvent(new CustomEvent('ragchat:close'));
  }

  /**
   * Toggles the open/close state of the chat window.
   */
  toggle() {
    window.dispatchEvent(new CustomEvent('ragchat:toggle'));
  }

  /**
   * Resets the conversation and clears local storage history.
   */
  reset() {
    window.dispatchEvent(new CustomEvent('ragchat:reset'));
  }

  /**
   * Dynamically updates the widget configuration.
   */
  updateConfig(properties: Partial<RagChatConfig>) {
    window.dispatchEvent(new CustomEvent('ragchat:update-config', { detail: properties }));
  }

  /**
   * Registers a listener for widget events (e.g. 'onOpen', 'onClose', 'onMessage', 'onAgentHandoff').
   */
  on(event: 'onOpen' | 'onClose' | 'onMessage' | 'onAgentHandoff', callback: (detail: any) => void) {
    const handler = (e: Event) => callback((e as CustomEvent).detail);
    window.addEventListener(`ragchat:${event}`, handler);
    return () => window.removeEventListener(`ragchat:${event}`, handler);
  }
}

const instance = new RagChatSDK();

// Define a unified callable wrapper supporting RagChat('open') and RagChat({ chatbotId })
function callableRagChat(methodOrConfig: string | RagChatConfig, params?: any) {
  if (typeof methodOrConfig === 'object' && methodOrConfig !== null) {
    instance.init(methodOrConfig);
  } else if (typeof methodOrConfig === 'string') {
    if (methodOrConfig === 'init' && typeof params === 'object') {
      instance.init(params);
    } else if (typeof (instance as any)[methodOrConfig] === 'function') {
      (instance as any)[methodOrConfig](params);
    }
  }
}

// Inherit all instance methods on the callable wrapper for direct object-oriented usage (e.g. RagChat.open())
Object.setPrototypeOf(callableRagChat, instance);

export const RagChat = callableRagChat as unknown as RagChatSDK & typeof callableRagChat;

// Handle browser CDN script queues and exports
if (typeof window !== 'undefined') {
  const existingQueue = (window as any).RagChat && (window as any).RagChat.q;
  
  // Set window global
  (window as any).RagChat = RagChat;

  // Drain the queue of any events queued prior to script loading
  if (Array.isArray(existingQueue)) {
    for (const item of existingQueue) {
      if (Array.isArray(item)) {
        callableRagChat(item[0], item[1]);
      } else {
        callableRagChat(item);
      }
    }
  }
}
