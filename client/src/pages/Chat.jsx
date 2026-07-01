import { useState, useEffect, useRef } from 'react';
import { Send, Search, Phone, Video, MoreVertical, Paperclip, Smile, CheckCheck, Check } from 'lucide-react';
import Layout from '../components/Layout';
import { CONVERSATIONS } from '../utils/mockData';
import { useAuth } from '../context/AuthContext';

export default function Chat() {
  const { user } = useAuth();
  const [convos, setConvos] = useState(CONVERSATIONS);
  const [activeId, setActiveId] = useState(CONVERSATIONS[0]?.id);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [searchConvo, setSearchConvo] = useState('');
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  const activeConvo = convos.find(c => c.id === activeId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, convos]);

  const sendMessage = () => {
    if (!input.trim() || !activeId) return;
    const text = input.trim();
    setInput('');

    // Add user message
    setConvos(prev => prev.map(c => c.id === activeId ? {
      ...c,
      messages: [...c.messages, { id: Date.now().toString(), sender: user?.id || 'u1', text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), read: false }],
      lastMessage: text,
      lastTime: 'Just now',
    } : c));

    // Simulate broker typing & reply
    setTyping(true);
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      setTyping(false);
      const replies = [
        "Thank you for your message! I'll get back to you shortly.",
        "Great question! I'll check the availability and update you.",
        "The property is still available. Would you like to schedule a visit?",
        "I can arrange a site visit this weekend. Does Saturday morning work for you?",
        "The owner has agreed to the negotiated price. Let's proceed with the documentation.",
      ];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      setConvos(prev => prev.map(c => c.id === activeId ? {
        ...c,
        messages: [...c.messages, { id: (Date.now()+1).toString(), sender: c.participants.find(p => p !== (user?.id || 'u1')), text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), read: false }],
        lastMessage: reply,
        lastTime: 'Just now',
      } : c));
    }, 1500 + Math.random() * 1000);
  };

  const filteredConvos = convos.filter(c => c.name.toLowerCase().includes(searchConvo.toLowerCase()));

  return (
    <Layout title="Messages">
      <div className="chat-layout" style={{ height: 'calc(100vh - var(--nav-height) - 48px)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--clr-border)' }}>
        {/* Conversation list */}
        <div className="chat-sidebar">
          <div style={{ padding: '16px 16px 8px', borderBottom: '1px solid var(--clr-border)' }}>
            <h3 style={{ marginBottom: 12 }}>Messages</h3>
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
              <input className="input" style={{ paddingLeft: 36, fontSize: '0.85rem' }} placeholder="Search conversations..." value={searchConvo} onChange={e => setSearchConvo(e.target.value)} />
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {filteredConvos.map(convo => (
              <div
                key={convo.id}
                className={`chat-list-item${activeId === convo.id ? ' active' : ''}`}
                onClick={() => setActiveId(convo.id)}
                id={`convo-${convo.id}`}
              >
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div className="avatar avatar-md">{convo.avatar}</div>
                  {convo.online && <span style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: 'var(--clr-accent)', border: '2px solid var(--clr-bg-2)' }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--clr-text)' }}>{convo.name}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--clr-text-subtle)' }}>{convo.lastTime}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--clr-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{convo.lastMessage}</span>
                    {convo.unread > 0 && <span style={{ background: 'var(--clr-primary)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: 'var(--radius-full)', marginLeft: 6, flexShrink: 0 }}>{convo.unread}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat window */}
        {activeConvo ? (
          <div className="chat-main">
            {/* Header */}
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--clr-bg-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ position: 'relative' }}>
                  <div className="avatar avatar-md">{activeConvo.avatar}</div>
                  {activeConvo.online && <span style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: 'var(--clr-accent)', border: '2px solid var(--clr-bg-2)' }} />}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--clr-text)' }}>{activeConvo.name}</div>
                  <div style={{ fontSize: '0.78rem', color: activeConvo.online ? 'var(--clr-accent)' : 'var(--clr-text-subtle)' }}>
                    {typing ? 'typing...' : activeConvo.online ? 'Online' : 'Offline'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost btn-icon"><Phone size={18} /></button>
                <button className="btn btn-ghost btn-icon"><Video size={18} /></button>
                <button className="btn btn-ghost btn-icon"><MoreVertical size={18} /></button>
              </div>
            </div>

            {/* Property context banner */}
            {activeConvo.property && (
              <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--clr-border)', background: 'rgba(59,130,246,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <img src={activeConvo.property.images[0]} alt="" style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6 }} onError={e => e.target.style.display = 'none'} />
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--clr-text)' }}>{activeConvo.property.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--clr-primary-light)' }}>{activeConvo.property.priceLabel} · {activeConvo.property.locality}</div>
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="chat-messages">
              {activeConvo.messages.map(msg => {
                const isMe = msg.sender === (user?.id || 'u1');
                return (
                  <div key={msg.id} className={`message ${isMe ? 'sent' : 'received'}`}>
                    {!isMe && <div className="avatar avatar-sm">{activeConvo.avatar}</div>}
                    <div>
                      <div className="message-bubble">{msg.text}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                        <span className="message-time">{msg.time}</span>
                        {isMe && (msg.read ? <CheckCheck size={12} color="var(--clr-primary)" /> : <Check size={12} color="var(--clr-text-subtle)" />)}
                      </div>
                    </div>
                    {isMe && <div className="avatar avatar-sm">{user?.avatar || 'ME'}</div>}
                  </div>
                );
              })}

              {/* Typing indicator */}
              {typing && (
                <div className="message received">
                  <div className="avatar avatar-sm">{activeConvo.avatar}</div>
                  <div className="message-bubble" style={{ background: 'var(--clr-surface)', border: '1px solid var(--clr-border)', display: 'flex', gap: 5, alignItems: 'center', padding: '12px 16px' }}>
                    {[0,1,2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--clr-text-subtle)', animation: `pulse 1.4s ease ${i * 0.25}s infinite` }} />)}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input bar */}
            <div className="chat-input-bar">
              <button className="btn btn-ghost btn-icon"><Paperclip size={18} /></button>
              <textarea
                className="chat-input"
                placeholder="Type a message... (Enter to send)"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                rows={1}
                style={{ resize: 'none', maxHeight: 120 }}
              />
              <button className="btn btn-ghost btn-icon"><Smile size={18} /></button>
              <button
                className="btn btn-primary btn-icon"
                style={{ width: 42, height: 42, borderRadius: '50%' }}
                onClick={sendMessage}
                disabled={!input.trim()}
                id="chat-send-btn"
              >
                <Send size={17} />
              </button>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: '3rem' }}>💬</div>
            <h3 style={{ color: 'var(--clr-text)' }}>Select a conversation</h3>
            <p style={{ color: 'var(--clr-text-muted)' }}>Choose a conversation from the left to start chatting</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
