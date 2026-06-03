import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Leaf } from 'lucide-react';
import { api } from '../services/api';

export default function ChatBot({ activePlant }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "👋 **Hello! I am Florae, your AI Botanical Care Guide.** I can help you water your plants, check pet toxicity, or unlock seeds. \n\nTry asking me: \n- *\"How often do I water my Monstera?\"*\n- *\"Is the Snake Plant safe for dogs?\"*\n- *\"How do I grow plants in this virtual simulator?\"*"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setLoading(true);

    try {
      // Pass the currently selected plant ID in the garden if available to provide local context
      const activeId = activePlant ? (activePlant.id || activePlant._id) : null;
      const res = await api.askChatbot(userMessage, activeId);
      
      setMessages(prev => [...prev, { sender: 'bot', text: res.reply }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { sender: 'bot', text: "⚠️ Sorry, I'm having trouble connecting to the greenhouse database network. Please try again shortly." }]);
    } finally {
      setLoading(false);
    }
  };

  // Helper to format bold text and newlines into basic HTML
  const formatMessageText = (text) => {
    // Replace **text** with <strong>text</strong>
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Replace markdown bullets * or - with bullets
    formatted = formatted.replace(/^\s*[-*]\s*(.*?)$/gm, '• $1');
    // Map newlines to <br/>
    return formatted.split('\n').map((line, i) => (
      <span key={i} style={{ display: 'block', minHeight: line.trim() === '' ? '12px' : 'auto' }}>
        {line.startsWith('• ') ? (
          <span style={{ paddingLeft: '8px', display: 'block' }}>{line}</span>
        ) : (
          <span dangerouslySetInnerHTML={{ __html: line }} />
        )}
      </span>
    ));
  };

  return (
    <>
      {/* Collapsed Bubble Button */}
      {!isOpen && (
        <div 
          className="chatbot-collapsed-btn animate-glow"
          onClick={() => setIsOpen(true)}
        >
          <MessageSquare size={24} />
          <span style={{
            position: 'absolute',
            top: '-2px',
            right: '-2px',
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: 'var(--accent-flower)',
            border: '2px solid var(--bg-deep)'
          }}></span>
        </div>
      )}

      {/* Expanded Chat Widget */}
      {isOpen && (
        <div className="chatbot-widget glass">
          <div className="chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Leaf size={18} color="#000" style={{ background: '#10b981', borderRadius: '50%', padding: '2px' }} />
              <span style={{ fontWeight: '700', fontSize: '14px', color: '#050a07', fontFamily: 'var(--font-outfit)' }}>
                Florae Botanical Advisor
              </span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#050a07' }}
            >
              <X size={18} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`message-bubble ${msg.sender}`}
              >
                {formatMessageText(msg.text)}
              </div>
            ))}
            {loading && (
              <div className="message-bubble bot" style={{ display: 'flex', gap: '4px', padding: '12px 16px' }}>
                <span className="dot-blink" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-secondary)', animation: 'blink 1.4s infinite both' }}></span>
                <span className="dot-blink" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-secondary)', animation: 'blink 1.4s infinite both 0.2s' }}></span>
                <span className="dot-blink" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-secondary)', animation: 'blink 1.4s infinite both 0.4s' }}></span>
              </div>
            )}
            <style>{`
              @keyframes blink {
                0% { opacity: .2; }
                20% { opacity: 1; }
                100% { opacity: .2; }
              }
            `}</style>
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="chat-input-row">
            <input 
              type="text" 
              placeholder="Ask a care question..."
              className="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="chat-send-btn">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
