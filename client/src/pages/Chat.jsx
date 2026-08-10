import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { 
  Send, Search, Phone, Video, MoreVertical, Paperclip, Smile, 
  CheckCheck, Check, Sparkles, X, Bot, Copy, CheckCircle2 
} from 'lucide-react';
import Layout from '../components/Layout';
import { CONVERSATIONS } from '../utils/mockData';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Chat() {
  const { user } = useAuth();
  const [convos, setConvos] = useState(CONVERSATIONS);
  const [activeId, setActiveId] = useState(CONVERSATIONS[0]?.id);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [searchConvo, setSearchConvo] = useState('');
  const [summaryModal, setSummaryModal] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const activeConvo = convos.find(c => c.id === activeId);

  // Initialize Socket.IO connection
  useEffect(() => {
    const socketServerUrl = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '/';
    const socket = io(socketServerUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      if (user?.id) {
        socket.emit('user:join', user.id);
      }
    });

    // Listen for peer online/offline
    socket.on('user:online', ({ userId, online }) => {
      setConvos(prev => prev.map(c => 
        c.participants.includes(userId) ? { ...c, online } : c
      ));
    });

    // Listen for incoming real-time messages
    socket.on('chat:message', (incomingMessage) => {
      setConvos(prev => prev.map(c => {
        if (c.id === incomingMessage.conversationId || c.id === activeId) {
          return {
            ...c,
            messages: [...c.messages, incomingMessage],
            lastMessage: incomingMessage.text,
            lastTime: 'Just now',
          };
        }
        return c;
      }));

      // Send read receipt if active
      if (socketRef.current && activeId) {
        socketRef.current.emit('chat:read', {
          conversationId: activeId,
          messageIds: [incomingMessage.id],
          userId: user?.id,
        });
      }
    });

    // Listen for typing events
    socket.on('chat:typing', ({ userId, isTyping }) => {
      if (userId !== user?.id) {
        setTyping(isTyping);
      }
    });

    // Listen for read receipts
    socket.on('chat:read', ({ messageIds }) => {
      setConvos(prev => prev.map(c => ({
        ...c,
        messages: c.messages.map(m => messageIds?.includes(m.id) || !messageIds ? { ...m, read: true } : m),
      })));
    });

    return () => {
      socket.disconnect();
    };
  }, [user?.id]);

  // Join active conversation room
  useEffect(() => {
    if (activeId && socketRef.current) {
      socketRef.current.emit('chat:join', activeId);
      socketRef.current.emit('chat:read', {
        conversationId: activeId,
        userId: user?.id,
      });
    }
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, convos]);

  // Handle typing debounce
  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (!socketRef.current || !activeId) return;

    socketRef.current.emit('chat:typing', {
      conversationId: activeId,
      userId: user?.id || 'u1',
      isTyping: true,
    });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current.emit('chat:typing', {
        conversationId: activeId,
        userId: user?.id || 'u1',
        isTyping: false,
      });
    }, 1500);
  };

  const sendMessage = () => {
    if (!input.trim() || !activeId) return;
    const text = input.trim();
    setInput('');

    const newMsg = {
      id: Date.now().toString(),
      conversationId: activeId,
      sender: user?.id || 'u1',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };

    // Add locally
    setConvos(prev => prev.map(c => c.id === activeId ? {
      ...c,
      messages: [...c.messages, newMsg],
      lastMessage: text,
      lastTime: 'Just now',
    } : c));

    // Emit via Socket.IO
    if (socketRef.current) {
      socketRef.current.emit('chat:message', {
        conversationId: activeId,
        message: newMsg,
      });
      socketRef.current.emit('chat:typing', {
        conversationId: activeId,
        userId: user?.id || 'u1',
        isTyping: false,
      });
    }

    // Auto-respond simulation if in single-user demo mode
    setTimeout(() => {
      const isBrokerActive = convos.find(c => c.id === activeId)?.online;
      if (!isBrokerActive) {
        setTyping(true);
        setTimeout(() => {
          setTyping(false);
          const replies = [
            "Thank you for your message! I've noted your requirements and will share updated unit layouts shortly.",
            "The property is available for inspection this weekend. Would 11:00 AM on Saturday suit you?",
            "I've contacted the owner regarding the price negotiation. Let's arrange a brief visit to finalize.",
            "All title deeds and occupancy certificates for this project are 100% verified.",
          ];
          const replyText = replies[Math.floor(Math.random() * replies.length)];
          const peerId = activeConvo?.participants.find(p => p !== (user?.id || 'u1')) || 'b1';
          const replyMsg = {
            id: (Date.now() + 1).toString(),
            conversationId: activeId,
            sender: peerId,
            text: replyText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            read: false,
          };

          setConvos(prev => prev.map(c => c.id === activeId ? {
            ...c,
            messages: [...c.messages, replyMsg],
            lastMessage: replyText,
            lastTime: 'Just now',
          } : c));
        }, 1400);
      }
    }, 500);
  };

  // Summarize chat with Gemini
  const handleSummarize = async () => {
    if (!activeConvo || activeConvo.messages.length === 0) {
      toast.error('No messages to summarize yet.');
      return;
    }
    setSummarizing(true);
    setSummaryModal(true);

    try {
      const res = await fetch('/api/ai/summarize-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: activeConvo.messages }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setSummaryData(data.data);
      } else {
        throw new Error('Summarize failed');
      }
    } catch {
      // Fallback
      setSummaryData({
        summary: 'Buyer is inquiring about pricing, availability, and layout details for the property. Strong intent to arrange a site visit.',
        keyPoints: ['Budget: High interest in ready-to-move units', 'Configuration: 2-3 BHK layout preferred', 'Action: Site inspection requested'],
        sentiment: 'positive',
        nextAction: 'Confirm site visit slot and share floor plan PDFs',
        budget: activeConvo.property?.priceLabel || '₹85 Lakh',
        preferredLocations: [activeConvo.property?.locality || 'Bangalore'],
        source: 'local-engine',
      });
    } finally {
      setSummarizing(false);
    }
  };

  const filteredConvos = convos.filter(c => c.name.toLowerCase().includes(searchConvo.toLowerCase()));

  return (
    <Layout title="Messages">
      <div className="chat-layout" style={{ height: 'calc(100vh - var(--nav-height) - 48px)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--clr-border)' }}>
        {/* Conversation list */}
        <div className="chat-sidebar">
          <div style={{ padding: '16px 16px 8px', borderBottom: '1px solid var(--clr-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>Messages</h3>
              <span className="badge badge-accent" style={{ fontSize: '0.7rem' }}>Socket.IO Live</span>
            </div>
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

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  className="btn btn-outline"
                  style={{ gap: 6, fontSize: '0.8rem', padding: '6px 12px', borderColor: 'rgba(139,92,246,0.4)', color: 'var(--clr-primary-light)' }}
                  onClick={handleSummarize}
                  title="Summarize conversation with Gemini AI"
                  id="gemini-summarize-btn"
                >
                  <Sparkles size={15} color="#8b5cf6" />
                  Summarize with Gemini
                </button>
                <button className="btn btn-ghost btn-icon"><Phone size={18} /></button>
                <button className="btn btn-ghost btn-icon"><Video size={18} /></button>
              </div>
            </div>

            {/* Property context banner */}
            {activeConvo.property && (
              <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--clr-border)', background: 'rgba(59,130,246,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <img src={activeConvo.property.images[0]} alt="" style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6 }} onError={e => e.target.style.display = 'none'} />
                <div style={{ flex: 1 }}>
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
                onChange={handleInputChange}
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

      {/* Gemini AI Summarizer Modal */}
      {summaryModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ width: '100%', maxWidth: 540, background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', boxShadow: 'var(--shadow-xl)', animation: 'scaleIn 0.2s ease' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--clr-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sparkles size={16} color="#fff" />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem' }}>AI Conversation Summary</h4>
                  <span style={{ fontSize: '0.72rem', color: 'var(--clr-accent)' }}>Powered by Google Gemini</span>
                </div>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setSummaryModal(false)}><X size={18} /></button>
            </div>

            <div style={{ padding: 20 }}>
              {summarizing ? (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div className="animate-spin" style={{ width: 36, height: 36, border: '3px solid rgba(255,255,255,0.1)', borderTop: '3px solid var(--clr-primary)', borderRadius: '50%', margin: '0 auto 16px' }} />
                  <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>Gemini is analyzing conversation history and extracting deal parameters...</p>
                </div>
              ) : summaryData ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ background: 'var(--clr-surface)', padding: 14, borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--clr-primary-light)', marginBottom: 6 }}>Executive Summary</div>
                    <p style={{ fontSize: '0.88rem', lineHeight: 1.6, margin: 0, color: 'var(--clr-text)' }}>{summaryData.summary}</p>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--clr-text-subtle)', marginBottom: 8 }}>Key Points Extracted</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {summaryData.keyPoints?.map((kp, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.84rem', color: 'var(--clr-text-muted)' }}>
                          <CheckCircle2 size={15} color="var(--clr-accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                          <span>{kp}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div style={{ padding: 10, background: 'var(--clr-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--clr-border)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--clr-text-subtle)', textTransform: 'uppercase' }}>Sentiment</span>
                      <div style={{ fontWeight: 600, textTransform: 'capitalize', color: summaryData.sentiment === 'positive' ? 'var(--clr-accent)' : 'var(--clr-warning)' }}>
                        {summaryData.sentiment}
                      </div>
                    </div>
                    <div style={{ padding: 10, background: 'var(--clr-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--clr-border)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--clr-text-subtle)', textTransform: 'uppercase' }}>Next Action</span>
                      <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--clr-text)' }}>
                        {summaryData.nextAction}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                    <button
                      className="btn btn-ghost"
                      style={{ gap: 6, fontSize: '0.82rem' }}
                      onClick={() => {
                        navigator.clipboard?.writeText(JSON.stringify(summaryData, null, 2));
                        toast.success('Summary copied to clipboard!');
                      }}
                    >
                      <Copy size={15} /> Copy Summary
                    </button>
                    <button className="btn btn-primary" onClick={() => setSummaryModal(false)}>Done</button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
