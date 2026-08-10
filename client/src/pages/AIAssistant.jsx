import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Bot, User, Building2, ArrowRight, Sparkles, X } from 'lucide-react';
import Layout from '../components/Layout';
import PropertyCard from '../components/PropertyCard';
import { PROPERTIES, AI_RESPONSES } from '../utils/mockData';

const SUGGESTIONS = [
  '2 BHK under ₹70L near Whitefield metro',
  'Best investment property in Bangalore',
  'Show me luxury villas with pool',
  'Compare HSR Layout vs Koramangala',
  'Calculate EMI for ₹95 lakh property',
  'Which localities have best rental yield?',
];

const INITIAL_MESSAGES = [
  {
    id: 'init',
    role: 'bot',
    text: "Hi! I'm **PropConnect AI** 🤖\n\nI can help you:\n• Find properties matching your budget & location\n• Compare properties side-by-side\n• Calculate EMI and investment analysis\n• Answer questions about neighbourhoods\n\nWhat are you looking for today?",
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    properties: [],
  }
];

function generateAIResponse(userMessage) {
  const msg = userMessage.toLowerCase();
  let text = '';
  let properties = [];

  if (msg.includes('emi') || msg.includes('loan') || msg.includes('finance')) {
    const price = msg.includes('crore') || msg.includes('cr') ? 15000000 : msg.includes('lakh') ? 7000000 : 9500000;
    text = `📊 **EMI Calculation**\n\nFor a property at ₹${(price/100000).toFixed(0)}L:\n• Down Payment (20%): ₹${(price*0.2/100000).toFixed(0)}L\n• Loan Amount: ₹${(price*0.8/100000).toFixed(0)}L\n• Interest Rate: 8.5% p.a.\n• Tenure: 20 years\n\n💰 **Monthly EMI: ₹${Math.round(price * 0.8 * (0.085/12) / (1 - Math.pow(1+0.085/12,-240))).toLocaleString('en-IN')}**\n\nWant me to compare EMIs for different properties?`;
  } else if (msg.includes('compare') || msg.includes('vs') || msg.includes('difference')) {
    text = `🔄 **Property Comparison Analysis**\n\nHere are the top properties to compare. I recommend checking:\n• **Price per sqft** — best value indicator\n• **Livability score** — quality of life metric\n• **EMI range** — financial feasibility\n\nClick "Compare" on any property card to add it to the comparison table!`;
    properties = PROPERTIES.filter(p => p.featured).slice(0, 2);
  } else if (msg.includes('invest') || msg.includes('return') || msg.includes('yield') || msg.includes('appreciation')) {
    text = `📈 **Investment Analysis — Bangalore 2026**\n\n**Top performing localities:**\n• **Whitefield**: 15.2% YoY appreciation | 3.8% rental yield\n• **Koramangala**: 12.8% appreciation | 4.2% rental yield\n• **HSR Layout**: 10.5% appreciation | 3.5% rental yield\n• **Indiranagar**: 18.1% appreciation | 4.8% rental yield\n\n💡 **AI Recommendation**: Indiranagar offers the best rental yield, while Whitefield has strongest capital appreciation due to IT sector growth.`;
  } else if (msg.includes('luxury') || msg.includes('villa') || msg.includes('penthouse') || msg.includes('premium')) {
    text = `✨ **Luxury Properties — Top Picks**\n\nHere are my handpicked luxury properties:`;
    properties = PROPERTIES.filter(p => p.type === 'villa' || p.type === 'penthouse');
  } else if (msg.includes('rent') || msg.includes('rental') || msg.includes('tenant')) {
    text = `🏠 **Rental Properties Available**\n\nGreat choice for renting! Here are the best options:`;
    properties = PROPERTIES.filter(p => p.listingType === 'rent');
  } else if (msg.includes('2 bhk') || msg.includes('2bhk')) {
    text = `🏢 **2 BHK Properties Found**\n\nI found **${PROPERTIES.filter(p => p.bedrooms === 2).length} properties** matching your search! Here are the top picks based on livability score and value:`;
    properties = PROPERTIES.filter(p => p.bedrooms === 2);
  } else if (msg.includes('3 bhk') || msg.includes('3bhk')) {
    text = `🏢 **3 BHK Properties Found**\n\nFound **${PROPERTIES.filter(p => p.bedrooms === 3).length} properties** with 3 bedrooms:`;
    properties = PROPERTIES.filter(p => p.bedrooms === 3);
  } else if (msg.includes('whitefield')) {
    text = `📍 **Whitefield — Area Insights**\n\nWhitefield is Bangalore's premier IT hub:\n• 🚇 Metro connectivity: Excellent (Purple Line)\n• 💼 IT Parks: ITPL, Bagmane Tech Park, RGA Tech Park\n• 🏥 Hospitals: Columbia Asia, Narayana\n• 📈 Price trend: ₹5,500–8,000/sqft\n• 🎯 Best for: IT professionals, families\n\n**Current listings in Whitefield:**`;
    properties = PROPERTIES.filter(p => p.locality === 'Whitefield');
  } else if (msg.includes('metro') || msg.includes('commute') || msg.includes('transport')) {
    text = `🚇 **Metro-Connected Properties**\n\nProperties within walking distance of metro stations — great for daily commuters!`;
    properties = PROPERTIES.filter(p => p.tags.some(t => t.toLowerCase().includes('metro')));
  } else if (msg.includes('hello') || msg.includes('hi ') || msg.includes('hey')) {
    text = `👋 **Hello! Great to meet you!**\n\nI'm your AI-powered real estate assistant. I can help you find, compare, and analyze properties across Bangalore.\n\nTry asking me:\n• "Show 2 BHK under ₹70L in Koramangala"\n• "Best investment areas in Bangalore"\n• "Calculate EMI for ₹95 lakh property"`;
  } else {
    const matchedProps = PROPERTIES.filter(p =>
      p.title.toLowerCase().includes(msg) ||
      p.locality.toLowerCase().includes(msg) ||
      p.tags.some(t => t.toLowerCase().includes(msg)) ||
      p.amenities.some(a => a.toLowerCase().includes(msg))
    );
    if (matchedProps.length > 0) {
      text = `🏡 **Found ${matchedProps.length} Properties**\n\nHere are the best matches for your search:`;
      properties = matchedProps;
    } else {
      text = `🔍 I searched our database for "**${userMessage}**" and here are properties that might interest you:\n\nFor better results, try specifying:\n• Budget (e.g., "under ₹70 lakh")\n• Location (e.g., "in Whitefield")\n• Type (e.g., "2 BHK")`;
      properties = PROPERTIES.slice(0, 3);
    }
  }

  return { text, properties };
}

function renderMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br />');
}

export default function AIAssistant() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text = input.trim()) => {
    if (!text || loading) return;
    setInput('');

    const userMsg = { id: Date.now().toString(), role: 'user', text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), properties: [] };
    setMessages(m => [...m, userMsg]);
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const resData = await response.json();
      
      if (resData && resData.success && resData.data) {
        const botMsg = {
          id: (Date.now() + 1).toString(),
          role: 'bot',
          text: resData.data.text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          properties: resData.data.properties && resData.data.properties.length > 0 ? resData.data.properties : [],
          source: resData.data.source || 'gemini-1.5-flash',
        };
        setMessages(m => [...m, botMsg]);
      } else {
        throw new Error('Fallback to local');
      }
    } catch {
      // Fallback
      await new Promise(r => setTimeout(r, 600));
      const { text: aiText, properties } = generateAIResponse(text);
      const botMsg = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        text: aiText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        properties,
      };
      setMessages(m => [...m, botMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="AI Assistant">
      <div style={{ display: 'flex', height: 'calc(100vh - var(--nav-height) - 48px)', gap: 0, borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--clr-border)' }}>
        {/* Sidebar */}
        <div style={{ width: 260, background: 'var(--clr-bg-2)', borderRight: '1px solid var(--clr-border)', padding: 20, display: 'flex', flexDirection: 'column', gap: 16, flexShrink: 0 }}>
          {/* AI header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(139,92,246,0.15))', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(59,130,246,0.2)' }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 15px var(--clr-primary-glow)' }}>
              <Bot size={20} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--clr-text)' }}>PropConnect AI</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--clr-accent)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--clr-accent)', display: 'inline-block', animation: 'pulse 2s ease infinite' }} />
                Online · Instant responses
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-subtle)', marginBottom: 10 }}>💡 Try asking...</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => sendMessage(s)}
                  style={{ padding: '8px 12px', background: 'var(--clr-surface)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-md)', fontSize: '0.78rem', color: 'var(--clr-text-muted)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', lineHeight: 1.4 }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--clr-primary)'; e.currentTarget.style.color = 'var(--clr-text)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--clr-border)'; e.currentTarget.style.color = 'var(--clr-text-muted)'; }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 'auto', padding: '12px 14px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--clr-accent)', fontWeight: 600, marginBottom: 4 }}>🔒 Privacy</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--clr-text-subtle)', lineHeight: 1.5 }}>Your conversations are private and never shared with brokers without your consent.</div>
          </div>
        </div>

        {/* Main chat */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--clr-bg)' }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {messages.map(msg => (
              <div key={msg.id} className={`ai-message ${msg.role === 'user' ? 'user' : 'bot'}`} style={{ maxWidth: '80%', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                  {msg.role === 'bot' && (
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Bot size={16} color="#fff" />
                    </div>
                  )}
                  <div className={`ai-bubble ${msg.role}`}>
                    <div dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.text) }} />
                    <div style={{ fontSize: '0.68rem', color: msg.role === 'user' ? 'rgba(255,255,255,0.6)' : 'var(--clr-text-subtle)', marginTop: 6, textAlign: msg.role === 'user' ? 'right' : 'left' }}>{msg.time}</div>
                  </div>
                </div>

                {/* Property results */}
                {msg.properties && msg.properties.length > 0 && (
                  <div style={{ marginTop: 4 }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--clr-text-subtle)', marginBottom: 10 }}>📊 {msg.properties.length} properties found</div>
                    <div style={{ display: 'grid', gridTemplateColumns: msg.properties.length > 1 ? 'repeat(2, 1fr)' : '1fr', gap: 12, maxWidth: 640 }}>
                      {msg.properties.slice(0, 4).map(p => (
                        <PropertyCard key={p.id} property={p} showCompare={false} />
                      ))}
                    </div>
                    {msg.properties.length > 4 && (
                      <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => navigate('/properties')}>
                        View all {msg.properties.length} results <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, alignSelf: 'flex-start' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={16} color="#fff" />
                </div>
                <div style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '16px 16px 16px 4px', padding: '12px 18px', display: 'flex', gap: 6, alignItems: 'center' }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--clr-primary)', animation: `pulse 1.4s ease ${i * 0.25}s infinite` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '16px 24px', borderTop: '1px solid var(--clr-border)', background: 'var(--clr-bg-2)', display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <textarea
                className="chat-input"
                style={{ width: '100%', borderRadius: 'var(--radius-lg)', minHeight: 48, maxHeight: 120, resize: 'none', paddingRight: 48, lineHeight: 1.5 }}
                placeholder="Ask me anything about properties... (Press Enter to send)"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                rows={1}
              />
              <Sparkles size={16} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-primary)', opacity: 0.7 }} />
            </div>
            <button
              className="btn btn-primary"
              style={{ borderRadius: 'var(--radius-lg)', width: 48, height: 48, padding: 0, flexShrink: 0 }}
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              id="ai-send-btn"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
