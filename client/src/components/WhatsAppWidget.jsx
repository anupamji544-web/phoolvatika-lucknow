import {
  X,
  Flower2,
  HeartHandshake,
  Cake,
  PackageCheck,
  ArrowUpRight,
  Flame,
  Send,
  Bot,
  Plus,
  Check,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api, buildWhatsAppLink, formatINR } from '../api';
import WhatsAppIcon from './WhatsAppIcon';

const INITIAL_QUICK_REPLIES = [
  'Bouquets under ₹700',
  '6 AM Puja Pass (3 Days Free)',
  'Wedding Varmala & Decor',
  'Delivery slots in Lucknow',
  'Today promo codes',
];

const INITIAL_MESSAGES = [
  {
    id: 'welcome',
    role: 'assistant',
    text: 'Namaste! 🌸 I am your PhoolVatika AI Floral & Puja Agent. Ask me for bouquet ideas by budget, 250g+ daily puja flowers, 3-day free monthly pass, delivery slots, or paste your order code (e.g. PHL-...) to track!',
    suggestions: [],
    quickReplies: INITIAL_QUICK_REPLIES,
    actions: [],
  },
];

export default function WhatsAppWidget({
  whatsappNumber,
  city = 'Lucknow',
  onAddToCart,
  onNavigateSection,
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('ai'); // 'ai' | 'whatsapp'
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [chatInput, setChatInput] = useState('');
  const [sending, setSending] = useState(false);
  const [addedIds, setAddedIds] = useState({});
  const [customMsg, setCustomMsg] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open && mode === 'ai') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, mode, sending]);

  const sendToAiAgent = async (textInput) => {
    const clean = String(textInput || chatInput).trim();
    if (!clean || sending) return;

    const userMsg = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setSending(true);

    try {
      const data = await api.askChatAgent(clean, city);
      const botMsg = {
        id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        text: data.reply || 'Here is what I found for you at PhoolVatika Lucknow:',
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
        quickReplies: Array.isArray(data.quickReplies) ? data.quickReplies : [],
        actions: Array.isArray(data.actions) ? data.actions : [],
        whatsappUrl: data.whatsappUrl || buildWhatsAppLink(whatsappNumber, clean),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          text: 'Could not reach the studio assistant right now. You can browse our catalog directly or chat on WhatsApp below.',
          suggestions: [],
          quickReplies: INITIAL_QUICK_REPLIES.slice(0, 3),
          actions: [],
          whatsappUrl: buildWhatsAppLink(whatsappNumber, clean),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleQuickAddSuggestion = (s) => {
    if (!onAddToCart) return;
    const cartKey = s.item_type === 'puja' && s.box_size ? `puja:${s.id}:${s.box_size}` : `${s.item_type}:${s.id}:std`;
    onAddToCart({
      cartKey,
      id: s.id,
      item_type: s.item_type,
      box_size: s.box_size || null,
      name: s.name,
      category: s.category,
      price: s.price,
      image: s.image,
    });
    setAddedIds((prev) => ({ ...prev, [`${s.item_type}_${s.id}`]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [`${s.item_type}_${s.id}`]: false }));
    }, 1500);
  };

  const handleActionClick = (act) => {
    if (!onNavigateSection) return;
    if (act.type === 'tab') {
      onNavigateSection(act.value);
      setOpen(false);
    } else if (act.type === 'scroll') {
      onNavigateSection('home', act.value);
      setOpen(false);
    }
  };

  const quickTopics = [
    {
      label: 'Puja Path & Flower Boxes',
      desc: 'Mini, Medium, Large pooja boxes & samagri',
      icon: Flame,
      text: 'Hi PhoolVatika Lucknow! 🙏 I want to order a Puja Flower Box / Pooja Samagri.',
    },
    {
      label: 'Fresh Flower Bouquet',
      desc: 'Affordable bouquets under ₹1,000 in Lucknow',
      icon: Flower2,
      text: 'Hi PhoolVatika Lucknow! 🌸 I would like to order a fresh flower bouquet for today.',
    },
    {
      label: 'Marriage, Varmala & Mandap',
      desc: 'Royal Varmala pairs, stage & haldi in Lucknow',
      icon: HeartHandshake,
      text: 'Hi PhoolVatika Lucknow! 💍 I want to order luxury Wedding Varmala / Mandap decoration.',
    },
    {
      label: 'Birthday Party Decor',
      desc: 'Floral arches, balloons & tables in Lucknow',
      icon: Cake,
      text: 'Hi PhoolVatika Lucknow! 🎂 I want to book birthday party flower & balloon decoration.',
    },
    {
      label: 'Order Support & Tracking',
      desc: 'Check live bouquet or event status',
      icon: PackageCheck,
      text: 'Hi PhoolVatika Lucknow! 📦 I need an update on my order / event booking.',
    },
  ];

  return (
    <div className="fixed bottom-24 right-3 sm:right-4 lg:bottom-6 lg:right-6 z-40 flex flex-col items-end gap-2.5 sm:gap-3">
      {open && (
        <div className="w-[calc(100vw-1.5rem)] sm:w-96 h-[74dvh] max-h-[540px] flex flex-col rounded-3xl bg-white shadow-2xl border border-rose-100 overflow-hidden animate-in fade-in slide-in-from-bottom-3">
          {/* Header + Mode Switcher */}
          <div className="bg-[#3B0A18] text-white px-4 py-3.5 shrink-0 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-white shadow-inner shrink-0 ${
                    mode === 'ai'
                      ? 'bg-gradient-to-br from-rose-500 to-pink-600'
                      : 'bg-[#25D366]'
                  }`}
                >
                  {mode === 'ai' ? <Bot className="w-5 h-5" /> : <WhatsAppIcon className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm leading-tight truncate">
                    {mode === 'ai' ? 'PhoolVatika AI Agent' : 'WhatsApp Concierge'}
                  </p>
                  <p className="text-[11px] text-pink-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    {mode === 'ai' ? 'Instant Floral Assistant · Online' : 'Replies in 2 mins on WhatsApp'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {mode === 'ai' && messages.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setMessages(INITIAL_MESSAGES)}
                    className="p-1.5 rounded-full hover:bg-white/10 text-pink-200 hover:text-white transition"
                    title="Reset Chat"
                    aria-label="Reset AI chat"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-gray-200 hover:text-white transition"
                  aria-label="Close chat concierge"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mode Tabs: AI Agent vs Direct WhatsApp */}
            <div className="grid grid-cols-2 gap-1.5 bg-black/25 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setMode('ai')}
                className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold transition ${
                  mode === 'ai'
                    ? 'bg-white text-[#2D0A14] shadow-sm'
                    : 'text-pink-100 hover:bg-white/10'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI Agent Chat
              </button>
              <button
                type="button"
                onClick={() => setMode('whatsapp')}
                className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold transition ${
                  mode === 'whatsapp'
                    ? 'bg-[#25D366] text-white shadow-sm'
                    : 'text-pink-100 hover:bg-white/10'
                }`}
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                WhatsApp
              </button>
            </div>
          </div>

          {mode === 'ai' ? (
            <>
              {/* AI Messages Feed */}
              <div data-lenis-prevent className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FFF7F8]">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[90%] px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line shadow-xs ${
                          isUser
                            ? 'bg-[#3B0A18] text-white rounded-2xl rounded-br-sm font-medium'
                            : 'bg-white text-[#2D0A14] border border-rose-100 rounded-2xl rounded-bl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {/* Product Recommendation Cards inside AI Reply */}
                      {!isUser && msg.suggestions?.length > 0 && (
                        <div className="w-full space-y-2">
                          {msg.suggestions.map((s) => {
                            const justAdded = addedIds[`${s.item_type}_${s.id}`];
                            return (
                              <div
                                key={`${s.item_type}_${s.id}`}
                                className="flex items-center gap-2.5 p-2 rounded-2xl bg-white border border-rose-100 shadow-xs"
                              >
                                <img
                                  src={s.image}
                                  alt={s.name}
                                  onClick={() => handleActionClick({ type: 'tab', value: s.tabId })}
                                  className="w-12 h-12 rounded-xl object-cover shrink-0 cursor-pointer border border-rose-100"
                                />
                                <div className="flex-1 min-w-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleActionClick({ type: 'tab', value: s.tabId })
                                    }
                                    className="text-left text-xs font-bold text-[#2D0A14] hover:text-rose-600 line-clamp-1 block w-full"
                                  >
                                    {s.name}
                                  </button>
                                  <p className="text-[10px] text-gray-500 line-clamp-1">
                                    {s.category}
                                  </p>
                                  <p className="text-xs font-extrabold text-rose-600">
                                    {formatINR(s.price)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleQuickAddSuggestion(s)}
                                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition ${
                                    justAdded
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-gradient-to-r from-rose-600 to-red-600 text-white hover:opacity-95'
                                  }`}
                                >
                                  {justAdded ? (
                                    <>
                                      <Check className="w-3 h-3" />
                                      Added
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="w-3 h-3" />
                                      Add
                                    </>
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Action Buttons & WhatsApp Escalation */}
                      {!isUser && (msg.actions?.length > 0 || msg.whatsappUrl) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {msg.actions?.map((act) => (
                            <button
                              key={`${act.label}_${act.value}`}
                              type="button"
                              onClick={() => handleActionClick(act)}
                              className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold inline-flex items-center gap-1 transition"
                            >
                              {act.label}
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          ))}
                          {msg.whatsappUrl && (
                            <a
                              href={msg.whatsappUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white text-[11px] font-bold inline-flex items-center gap-1 transition"
                            >
                              <WhatsAppIcon className="w-3 h-3" />
                              Ask Florist
                            </a>
                          )}
                        </div>
                      )}

                      {/* Follow-up Quick Prompt Chips */}
                      {!isUser && msg.quickReplies?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {msg.quickReplies.map((qr) => (
                            <button
                              key={qr}
                              type="button"
                              onClick={() => sendToAiAgent(qr)}
                              disabled={sending}
                              className="px-2.5 py-1 rounded-full bg-white hover:bg-rose-50 text-[#2D0A14] border border-rose-200 text-[11px] font-semibold transition disabled:opacity-50"
                            >
                              {qr}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {sending && (
                  <div className="flex items-start">
                    <div className="px-3.5 py-2 rounded-2xl rounded-bl-sm bg-white border border-rose-100 text-xs text-gray-500 flex items-center gap-1.5">
                      <Bot className="w-3.5 h-3.5 text-rose-600 animate-bounce" />
                      Finding best match...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* AI Chat Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendToAiAgent();
                }}
                className="p-3 bg-white border-t border-rose-100 flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask AI: roses under 700, puja, track..."
                  className="flex-1 px-3.5 py-2 rounded-full bg-[#FFF7F8] border border-rose-200 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-400"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || sending}
                  className="p-2.5 rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-sm transition hover:scale-105 disabled:opacity-45 shrink-0"
                  title="Send to AI Agent"
                  aria-label="Send message to AI Agent"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </>
          ) : (
            /* Direct WhatsApp Quick Topics Panel */
            <div data-lenis-prevent className="flex-1 overflow-y-auto p-4 space-y-2 bg-[#FFF7F8]">
              <p className="text-xs font-medium text-gray-500 px-1 mb-2">
                Tap a topic to start a pre-filled WhatsApp chat:
              </p>
              {quickTopics.map((topic) => {
                const Icon = topic.icon;
                return (
                  <a
                    key={topic.label}
                    href={buildWhatsAppLink(whatsappNumber, topic.text)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-rose-100 hover:border-rose-300 hover:shadow-sm transition group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 group-hover:bg-rose-600 group-hover:text-white transition">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#2D0A14] truncate">{topic.label}</p>
                      <p className="text-xs text-gray-500 truncate">{topic.desc}</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-rose-600 shrink-0" />
                  </a>
                );
              })}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = customMsg.trim() || 'Hi PhoolVatika Lucknow! 🌸';
                  window.open(buildWhatsAppLink(whatsappNumber, text), '_blank', 'noreferrer');
                  setCustomMsg('');
                }}
                className="pt-2 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  placeholder="Type your WhatsApp message..."
                  className="flex-1 px-3 py-2 rounded-full bg-white border border-rose-200 text-xs text-[#2D0A14] focus:outline-none focus:border-rose-400"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white shadow-sm transition shrink-0"
                  title="Send on WhatsApp"
                  aria-label="Send WhatsApp message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="group flex items-center gap-2 bg-[#3B0A18] hover:opacity-95 text-white font-semibold px-3.5 sm:px-4 py-3 rounded-full shadow-xl shadow-rose-900/30 border border-white/20 transition-all hover:scale-105 active:scale-95"
        aria-label="Open PhoolVatika AI Agent and WhatsApp Chat"
      >
        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 flex items-center justify-center shrink-0">
          <Bot className="w-3.5 h-3.5" />
        </span>
        <span className="text-xs sm:text-sm whitespace-nowrap">
          <span className="sm:hidden">AI Chat</span>
          <span className="hidden sm:inline">AI Chat & WhatsApp</span>
        </span>
        <span className="w-5 h-5 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
          <WhatsAppIcon className="w-3 h-3" />
        </span>
      </button>
    </div>
  );
}
