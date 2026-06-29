import { useState, useRef, useEffect, useCallback } from 'react';
import { Bot, X, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './ChatBot.css';

const ANCHOR_KEY = 'ai-agent-assistant-anchor';
const EDGE_MARGIN = 24;
const DRAG_THRESHOLD = 6;

const ASSISTANT_BY_ROLE = {
  admin: {
    welcomeSub: 'How can I help with administration today?',
    emptyMessage: 'Ask about workstations, servers, service desk, reports, or AMC & warranty.',
    quickPrompts: [
      'Manage workstations',
      'Service desk tickets',
      'AMC & warranty',
      'Generate reports',
    ],
    default:
      'I am your AI Agent Assistant for administrators. Ask about workstations, servers, assets, service desk, reports, AMC & warranty, or alerts.',
    rules: [
      {
        match: ['workstation', 'desktop', 'laptop', 'pc'],
        reply:
          'Open Workstations from the sidebar to view, assign, and manage employee devices. You can also check status from the Overview dashboard.',
      },
      {
        match: ['server', 'datacenter', 'data center'],
        reply:
          'Use Servers for server inventory and Data Center for facility metrics. Both are available from the admin sidebar.',
      },
      {
        match: ['asset', 'repository', 'inventory'],
        reply:
          'Go to Asset Repository to browse and manage the full hardware catalog, assignments, and asset records.',
      },
      {
        match: ['ticket', 'service desk', 'approval', 'request', 'call'],
        reply:
          'Open Service Desk to review, approve, or escalate user service calls. Pending items also appear on your Overview dashboard.',
      },
      {
        match: ['report', 'analytics', 'chart', 'export'],
        reply:
          'Open Reports for utilization, asset, and service metrics. Use filters to export summaries for management review.',
      },
      {
        match: ['amc', 'warranty', 'contract', 'expir'],
        reply:
          'AMCs & Warranty shows contract coverage and upcoming expiries. Renew or flag items before they lapse.',
      },
      {
        match: ['alert', 'notification'],
        reply:
          'Check Alerts for system warnings, warranty reminders, and service updates. Unread counts appear on the sidebar badge.',
      },
      {
        match: ['network', 'operation'],
        reply:
          'Open Network under Operations to monitor connectivity, uptime, and infrastructure health across sites.',
      },
      {
        match: ['controller', 'admin control', 'setting'],
        reply:
          'Use Controller for admin settings and portal configuration. Account preferences are under Settings.',
      },
    ],
  },
  user: {
    welcomeSub: 'How can I help you today?',
    emptyMessage: 'Ask about service calls, your workstation, passwords, warranty, or the knowledge bank.',
    quickPrompts: [
      'Reset password',
      'Check ticket status',
      'Warranty info',
      'Create service call',
    ],
    default:
      'I am your AI Agent Assistant. Ask about service calls, your workstation, passwords, warranty, notifications, or the knowledge bank.',
    rules: [
      {
        match: ['password', 'login', 'account'],
        reply:
          'Go to Settings to update your account, or open Create Service Call if you need IT to reset your password.',
      },
      {
        match: ['ticket', 'call', 'status', 'request'],
        reply:
          'Track open requests under Service Calls → My requests, or on your Dashboard. Create a new call from Create Service Call.',
      },
      {
        match: ['warranty', 'amc', 'expir'],
        reply:
          'Warranty details are on My Workstation. If coverage expires within 60 days, raise a service call so IT can follow up.',
      },
      {
        match: ['slow', 'performance', 'system', 'workstation', 'computer'],
        reply:
          'Check My Workstation for CPU, memory, and disk usage. Close unused apps, then create a service call if the issue continues.',
      },
      {
        match: ['knowledge', 'article', 'guide', 'how'],
        reply:
          'Browse Knowledge Bank for step-by-step guides on common IT tasks before opening a new service call.',
      },
      {
        match: ['notification', 'alert'],
        reply:
          'Open Notifications for ticket updates, warranty reminders, and messages from IT support.',
      },
      {
        match: ['profile', 'email', 'phone', 'detail'],
        reply:
          'Update your contact details and department info on the Profile page.',
      },
      {
        match: ['feedback', 'suggest', 'complaint'],
        reply:
          'Share suggestions or report issues on the Feedback page. IT reviews submissions regularly.',
      },
    ],
  },
  service_engineer: {
    welcomeSub: 'How can I help with field support today?',
    emptyMessage: 'Ask about service calls, AMCs, warranties, hardware, software, or assets.',
    quickPrompts: [
      'Open service calls',
      'AMC schedules',
      'Warranty checks',
      'Asset lookup',
    ],
    default:
      'I am your AI Agent Assistant for service engineers. Ask about service calls, AMCs, warranties, hardware, software, assets, or network operations.',
    rules: [
      {
        match: ['ticket', 'call', 'service', 'approval', 'request'],
        reply:
          'Open Service Calls to view assigned tickets, update status, and close resolved items. Create a call if you need to log onsite work.',
      },
      {
        match: ['amc', 'maintenance', 'contract'],
        reply:
          'AMCs lists annual maintenance contracts and visit schedules. Check due dates before closing related service calls.',
      },
      {
        match: ['warranty', 'expir', 'coverage'],
        reply:
          'Warranties shows device coverage and expiry dates. Verify warranty before replacing parts or escalating to vendors.',
      },
      {
        match: ['hardware', 'device', 'peripheral'],
        reply:
          'Hardware has installed equipment details. Cross-check serial numbers and assignments before onsite repairs.',
      },
      {
        match: ['software', 'license', 'install', 'application'],
        reply:
          'Software lists licensed applications and versions. Confirm license availability before deploying to a user machine.',
      },
      {
        match: ['asset', 'repository', 'inventory'],
        reply:
          'Asset Repository is your full catalog for lookups, assignments, and asset history during field visits.',
      },
      {
        match: ['network', 'operation', 'uptime', 'connect'],
        reply:
          'Network under Operations shows connectivity and infrastructure health useful for diagnosing site issues.',
      },
      {
        match: ['report', 'datacenter', 'metric'],
        reply:
          'Reports (Data Center) provides utilization and incident metrics for status updates and handoffs.',
      },
      {
        match: ['alert', 'notification'],
        reply:
          'Alerts surfaces system warnings and ticket updates. Check the sidebar badge for unread items.',
      },
      {
        match: ['profile', 'setting'],
        reply:
          'Update your engineer profile under Profile. Portal preferences are in Settings.',
      },
    ],
  },
};

function resolveAssistantRole(isAdmin, isServiceEngineer) {
  if (isAdmin) return 'admin';
  if (isServiceEngineer) return 'service_engineer';
  return 'user';
}

function getReply(text, role) {
  const config = ASSISTANT_BY_ROLE[role] ?? ASSISTANT_BY_ROLE.user;
  const t = text.toLowerCase();
  for (const rule of config.rules) {
    if (rule.match.some((keyword) => t.includes(keyword))) return rule.reply;
  }
  return config.default;
}

function defaultAnchor() {
  return { right: EDGE_MARGIN, bottom: EDGE_MARGIN };
}

function loadSavedAnchor() {
  try {
    const raw = localStorage.getItem(ANCHOR_KEY);
    if (!raw) return defaultAnchor();
    const parsed = JSON.parse(raw);
    if (typeof parsed?.bottom === 'number') {
      return { right: EDGE_MARGIN, bottom: parsed.bottom };
    }
  } catch {
    /* ignore */
  }
  return defaultAnchor();
}

/** Keep the assistant pinned to the right edge; only vertical position changes. */
function clampAnchor(bottom, rootEl) {
  const rect = rootEl?.getBoundingClientRect();
  const height = rect?.height ?? 60;
  const maxBottom = Math.max(EDGE_MARGIN, window.innerHeight - height - EDGE_MARGIN);
  return {
    right: EDGE_MARGIN,
    bottom: Math.min(Math.max(EDGE_MARGIN, bottom), maxBottom),
  };
}

export default function ChatBot() {
  const { isAdmin, isServiceEngineer } = useAuth();
  const assistantRole = resolveAssistantRole(isAdmin, isServiceEngineer);
  const assistant = ASSISTANT_BY_ROLE[assistantRole];

  const [isOpen, setIsOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showBadge, setShowBadge] = useState(true);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [anchor, setAnchor] = useState(() => loadSavedAnchor());
  const [isDragging, setIsDragging] = useState(false);
  const [hasBeenDragged, setHasBeenDragged] = useState(() => {
    const saved = loadSavedAnchor();
    return saved.bottom !== EDGE_MARGIN;
  });
  const bottomRef = useRef(null);
  const rootRef = useRef(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    suppressClick: false,
    startY: 0,
    startBottom: 0,
  });

  const applyAnchor = useCallback((bottom) => {
    const clamped = clampAnchor(bottom, rootRef.current);
    setAnchor(clamped);
    return clamped;
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (!showWelcome || isOpen) return;
    const timer = setTimeout(() => setShowWelcome(false), 10000);
    return () => clearTimeout(timer);
  }, [showWelcome, isOpen]);

  useEffect(() => {
    const onResize = () => {
      setAnchor((prev) => clampAnchor(prev.bottom, rootRef.current));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    localStorage.setItem(ANCHOR_KEY, JSON.stringify(anchor));
  }, [anchor]);

  useEffect(() => {
    const timer = requestAnimationFrame(() => {
      setAnchor((prev) => clampAnchor(prev.bottom, rootRef.current));
    });
    return () => cancelAnimationFrame(timer);
  }, [isOpen, showWelcome]);

  const startDrag = (e) => {
    if (e.button !== 0 || isOpen) return;
    dragRef.current = {
      active: true,
      moved: false,
      suppressClick: false,
      startY: e.clientY,
      startBottom: anchor.bottom,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDragMove = (e) => {
    if (!dragRef.current.active) return;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.moved) {
      if (Math.abs(dy) < DRAG_THRESHOLD) return;
      dragRef.current.moved = true;
      setIsDragging(true);
    }
    applyAnchor(dragRef.current.startBottom - dy);
  };

  const endDrag = () => {
    if (!dragRef.current.active) return;
    const wasDrag = dragRef.current.moved;
    dragRef.current.active = false;
    setIsDragging(false);
    if (wasDrag) {
      dragRef.current.suppressClick = true;
      setHasBeenDragged(true);
      setTimeout(() => {
        dragRef.current.suppressClick = false;
      }, 0);
    }
  };

  const toggleChat = () => {
    if (dragRef.current.suppressClick) return;
    setIsOpen((prev) => !prev);
    setShowWelcome(false);
    setShowBadge(false);
  };

  const dismissWelcome = () => {
    setShowWelcome(false);
  };

  const send = (text) => {
    const msg = text.trim();
    if (!msg) return;
    setMessages((m) => [...m, { role: 'user', text: msg }]);
    setInput('');
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((m) => [...m, { role: 'bot', text: getReply(msg, assistantRole) }]);
    }, 700);
  };

  return (
    <div
      ref={rootRef}
      className={`chatbot-root${isDragging ? ' chatbot-root--dragging' : ''}`}
      style={{ right: anchor.right, bottom: anchor.bottom }}
      aria-live="polite"
    >
      {showWelcome && !isOpen && (
        <div
          className={`chatbot-welcome${hasBeenDragged ? ' chatbot-welcome--moved' : ''}`}
          role="dialog"
          aria-label="Assistant greeting"
        >
          <button
            type="button"
            className="chatbot-welcome-close"
            onClick={dismissWelcome}
            aria-label="Dismiss welcome message"
          >
            <X size={14} />
          </button>
          <div className="chatbot-welcome-icon">
            <Bot size={20} />
          </div>
          <p className="chatbot-welcome-title">Hi! I&apos;m AI Agent Assistant.</p>
          <p className="chatbot-welcome-sub">{assistant.welcomeSub}</p>
        </div>
      )}

      {isOpen && (
        <div className="chatbot-window" role="dialog" aria-label="AI Agent Assistant chat">
          <header className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-header-avatar">
                <Bot size={22} />
              </div>
              <div>
                <strong>AI Agent Assistant</strong>
                <span className="chatbot-status">
                  <span className="chatbot-status-dot" />
                  Online
                </span>
              </div>
            </div>
            <button
              type="button"
              className="chatbot-header-close"
              onClick={toggleChat}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </header>

          <div className="chatbot-messages">
            {messages.length === 0 && (
              <div className="chatbot-empty">
                <Bot size={32} strokeWidth={1.5} />
                <p>{assistant.emptyMessage}</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`chatbot-bubble chatbot-bubble-${m.role}`}>
                {m.role === 'bot' && (
                  <span className="chatbot-bubble-avatar">
                    <Bot size={14} />
                  </span>
                )}
                <span className="chatbot-bubble-text">{m.text}</span>
              </div>
            ))}
            {isTyping && (
              <div className="chatbot-bubble chatbot-bubble-bot chatbot-typing">
                <span className="chatbot-bubble-avatar">
                  <Bot size={14} />
                </span>
                <span className="chatbot-typing-dots">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="chatbot-quick">
            {assistant.quickPrompts.map((q) => (
              <button key={q} type="button" className="chatbot-quick-btn" onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>

          <form
            className="chatbot-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              aria-label="Chat message"
            />
            <button type="submit" className="chatbot-send-btn" aria-label="Send message">
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className={`chatbot-fab${isOpen ? ' chatbot-fab-active' : ' chatbot-drag-handle'}`}
        onClick={toggleChat}
        onPointerDown={startDrag}
        onPointerMove={onDragMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        aria-label={isOpen ? 'Close AI Agent Assistant' : 'Open AI Agent Assistant'}
        aria-expanded={isOpen}
        title={isOpen ? 'Click to close' : 'Drag up or down · Click to open'}
      >
        {isOpen ? <X size={26} /> : <Bot size={28} />}
        {showBadge && !isOpen && <span className="chatbot-badge" aria-hidden="true" />}
      </button>
    </div>
  );
}
