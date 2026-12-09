import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  MessageSquare,
  User as UserIcon,
  ExternalLink,
  Layers,
  Loader2
} from 'lucide-react';
import { InvestmentProperty, ChatMessage } from '../types/property';

interface ChatbotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties: InvestmentProperty[];
  activeProperty?: InvestmentProperty | null;
  onSelectProperty?: (property: InvestmentProperty) => void;
  initialQuestion?: string;
}

export const ChatbotDrawer: React.FC<ChatbotDrawerProps> = ({
  isOpen,
  onClose,
  properties,
  activeProperty,
  onSelectProperty,
  initialQuestion
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      role: 'model',
      content:
        'Aloha. I am your Hawaii Property & Agronomy Advisor.\n\nAsk about Fee Simple vs. Leasehold tenure, Hawaii TMK title & surviving tax liens, County LUO & SMA zoning, USDA NRCS volcanic soil suitability, or HDOA & EQIP Hawaii land grants.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(activeProperty ? activeProperty.id : '');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeProperty) {
      setSelectedPropertyId(activeProperty.id);
    }
  }, [activeProperty]);

  useEffect(() => {
    if (initialQuestion && isOpen) {
      setInputText(initialQuestion);
    }
  }, [initialQuestion, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const currentProp = properties.find((p) => p.id === selectedPropertyId);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
          propertyContext: currentProp ? {
            title: currentProp.title,
            island: currentProp.island,
            tmk: currentProp.tmkNumber || currentProp.parcelIdAPN,
            mlsNumber: currentProp.mlsNumber,
            tenure: currentProp.tenure,
            county: currentProp.county,
            state: 'HI',
            acreage: currentProp.acreage,
            distressType: currentProp.distressType,
            askingOrBid: currentProp.financials.askingOrOpeningBid,
            arv: currentProp.financials.estimatedARV,
            liens: currentProp.liens,
            soil: currentProp.soil,
            suitableCrops: currentProp.suitableCrops,
            zoning: currentProp.zoning,
            grants: currentProp.eligibleLandGrants
          } : undefined
        })
      });

      const data = await response.json();
      if (data.success) {
        const botMessage: ChatMessage = {
          id: `bot-${Date.now()}`,
          role: 'model',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sources: data.sources
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        throw new Error(data.error || 'Failed to receive advisor response');
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'model',
        content: `Error: ${err.message || 'Unable to reach Hawaii Property Advisor'}. Please try again.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    'Compare Fee Simple vs. Leasehold risks on this listing',
    'Which Hawaii USDA & HDOA grants apply?',
    'Review volcanic soil pH & top Hawaii crops',
    'Check SMA shoreline & county zoning rules'
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-white shadow-2xl border-l border-slate-200 flex flex-col">
      {/* Header */}
      <div className="p-4 bg-[#003B73] text-white flex items-center justify-between border-b border-[#002850]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-white/15 rounded border border-white/20">
            <MessageSquare className="w-4 h-4 text-sky-200" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white">Hawaii Property Advisor</h3>
            <p className="text-[11px] text-sky-100/90">TerraYeild MLS, TMK Title &amp; Agronomy</p>
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close advisor"
          className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Property Focus Selector */}
      <div className="p-3 bg-[#F4F6F9] border-b border-slate-200 flex items-center gap-2 text-xs">
        <Layers className="w-3.5 h-3.5 text-[#004C97] shrink-0" />
        <select
          value={selectedPropertyId}
          onChange={(e) => {
            setSelectedPropertyId(e.target.value);
            const found = properties.find((p) => p.id === e.target.value);
            if (found && onSelectProperty) onSelectProperty(found);
          }}
          className="flex-1 px-2 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded text-slate-800 truncate focus:outline-none focus:ring-1 focus:ring-[#004C97]"
        >
          <option value="">General Hawaii Real Estate Inquiry</option>
          {properties.slice(0, 50).map((p) => (
            <option key={p.id} value={p.id}>
              {p.island} — {p.title} (MLS #{p.mlsNumber})
            </option>
          ))}
        </select>
      </div>

      {currentProp && (
        <div className="px-4 py-2 bg-sky-50 border-b border-slate-200 text-xs flex items-center justify-between gap-2">
          <span className="font-semibold text-[#003B73] truncate text-[11px]">
            {currentProp.island} · {currentProp.title}
          </span>
          <span className="text-[11px] font-mono font-bold text-slate-700 shrink-0 tabular-nums">
            ${currentProp.financials.askingOrOpeningBid.toLocaleString()}
          </span>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F4F6F9]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'model' && (
              <div className="w-7 h-7 rounded bg-[#003B73] flex items-center justify-center text-white shrink-0 mt-0.5">
                <MessageSquare className="w-3.5 h-3.5" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-md p-3.5 text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#004C97] text-white'
                  : 'bg-white border border-slate-200 text-slate-800'
              }`}
            >
              <div className="whitespace-pre-line">{msg.content}</div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Grounded Hawaii Sources
                  </span>
                  {msg.sources.map((s, idx) => (
                    <a
                      key={idx}
                      href={s.url || s.uri}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between text-[11px] text-[#004C97] hover:underline font-medium truncate"
                    >
                      <span className="truncate">{s.title}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0 ml-1" />
                    </a>
                  ))}
                </div>
              )}

              <div className="mt-1.5 text-[10px] opacity-65 font-mono">{msg.timestamp}</div>
            </div>

            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded bg-slate-700 flex items-center justify-center text-white shrink-0 mt-0.5">
                <UserIcon className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-2.5 justify-start">
            <div className="w-7 h-7 rounded bg-[#003B73] flex items-center justify-center text-white shrink-0">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="bg-white border border-slate-200 rounded-md p-3 text-xs text-slate-600">
              Reviewing Hawaii county records, NRCS volcanic soil data &amp; grants...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-3 py-2 bg-white border-t border-slate-200 flex gap-1.5 overflow-x-auto text-[11px]">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(qp)}
            disabled={isLoading}
            className="px-2.5 py-1 rounded bg-[#F4F6F9] hover:bg-sky-50 text-slate-700 hover:text-[#003B73] font-medium whitespace-nowrap transition border border-slate-200 shrink-0 cursor-pointer"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask about Hawaii TMK liens, SMA zoning, crops, grants..."
            disabled={isLoading}
            className="flex-1 px-3 py-2 text-xs rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#004C97]"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="p-2 bg-[#004C97] hover:bg-[#003B73] disabled:opacity-40 text-white rounded transition cursor-pointer"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
