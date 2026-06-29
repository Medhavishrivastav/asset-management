import { useState, useRef, useEffect } from 'react';
import { Send, Bot } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const QUICK = [
  'How do I reset my password?',
  'Why is my system slow?',
  'Check my ticket status',
  'Warranty information',
];

const REPLIES = {
  password:
    'Go to Settings → Account → Reset password, or raise a service call with ID INC-AUTO.',
  slow: 'High CPU or disk usage may slow your PC. I see your workstation metrics on the dashboard — try closing unused apps.',
  ticket: 'Your pending tickets are listed below. Use the row menu to view details or escalate.',
  warranty: 'Warranty status is shown on your workstation card. Contact IT if expiry is within 60 days.',
  default:
    'I am your IT assistant. Ask about passwords, performance, tickets, or warranty. Your User ID is used for all requests.',
};

function getReply(text) {
  const t = text.toLowerCase();
  if (t.includes('password')) return REPLIES.password;
  if (t.includes('slow') || t.includes('performance')) return REPLIES.slow;
  if (t.includes('ticket') || t.includes('call')) return REPLIES.ticket;
  if (t.includes('warranty')) return REPLIES.warranty;
  return REPLIES.default;
}

export default function AiChatbot({ compact }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: `Hi! I'm your AI assistant. You're signed in with ID ${user?.employeeId || user?.loginId || ''}. How can I help?`,
    },
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = (text) => {
    const msg = text.trim();
    if (!msg) return;
    setMessages((m) => [...m, { role: 'user', text: msg }]);
    setInput('');
    setTimeout(() => {
      setMessages((m) => [...m, { role: 'bot', text: getReply(msg) }]);
    }, 600);
  };

  return (
    <div className={`ai-chat ${compact ? 'ai-chat-compact' : ''}`}>
      <div className="ai-chat-head">
        <Bot size={22} />
        <div>
          <strong>AI Assistant</strong>
          <span className="ai-online">● Online</span>
        </div>
      </div>
      <div className="ai-chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`ai-bubble ai-bubble-${m.role}`}>
            {m.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="ai-quick">
        {QUICK.map((q) => (
          <button key={q} type="button" className="ai-quick-btn" onClick={() => send(q)}>
            {q}
          </button>
        ))}
      </div>
      <form
        className="ai-chat-input"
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
        />
        <button type="submit" aria-label="Send">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
