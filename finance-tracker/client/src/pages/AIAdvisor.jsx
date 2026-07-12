import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, User, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

// Simple Markdown-like formatter for clean dashboard display
const formatMessageText = (text) => {
  if (!text) return '';
  return text.split('\n').map((line, index) => {
    let content = line;
    
    // Header formatting
    if (content.startsWith('### ')) {
      return <h4 key={index} className="text-sm font-bold text-slate-800 dark:text-dark-100 mt-3 mb-1">{content.slice(4)}</h4>;
    }
    if (content.startsWith('#### ')) {
      return <h5 key={index} className="text-xs font-bold text-slate-700 dark:text-dark-200 mt-2 mb-1">{content.slice(5)}</h5>;
    }
    
    // Bold text formatting
    const boldRegex = /\*\*(.*?)\*\*/g;
    const parts = [];
    let lastIndex = 0;
    let match;
    
    while ((match = boldRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }
      parts.push(<strong key={match.index} className="font-bold text-brand-600 dark:text-brand-400">{match[1]}</strong>);
      lastIndex = boldRegex.lastIndex;
    }
    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }
    
    let renderedContent = parts.length > 0 ? parts : content;

    // Bullet point formatting
    if (content.trim().startsWith('- ') || content.trim().startsWith('* ')) {
      const cleanLine = content.replace(/^[-*]\s+/, '');
      return (
        <ul key={index} className="list-disc pl-4 my-1 text-slate-600 dark:text-dark-300">
          <li className="text-xs">{cleanLine}</li>
        </ul>
      );
    }

    // Numbered list formatting
    if (/^\d+\.\s+/.test(content.trim())) {
      const cleanLine = content.replace(/^\d+\.\s+/, '');
      return (
        <ol key={index} className="list-decimal pl-4 my-1 text-slate-600 dark:text-dark-300">
          <li className="text-xs">{cleanLine}</li>
        </ol>
      );
    }
    
    // Normal paragraphs
    return content.trim() === '' ? <div key={index} className="h-2" /> : <p key={index} className="text-xs leading-relaxed text-slate-600 dark:text-dark-300 my-1">{renderedContent}</p>;
  });
};

const AIAdvisor = () => {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: "### Welcome to your AI Financial Advisor! 🤖\n\nI have access to your transactions, budgets, goals, and upcoming bills. Ask me anything about your finances or try asking:\n\n**'How can I reduce my expenses?'** or **'Give me a summary of my financial report'**."
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const suggestionChips = [
    "How can I reduce my expenses?",
    "Show my budget status",
    "List my upcoming bills",
    "How is my savings progress?"
  ];

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (text) => {
    if (!text.trim() || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const res = await api.post('/chatbot/chat', { message: text });
      if (res.data && res.data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: 'bot',
            text: res.data.data.reply
          }
        ]);
      }
    } catch (err) {
      toast.error('Failed to communicate with AI Advisor.');
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: '⚠️ **System Error**: I encountered an error while analyzing your reports. Please verify that your backend server is running and database is connected.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl overflow-hidden shadow-lg transition-colors">
      
      {/* Chat header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950/20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 rounded-xl">
            <Bot size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100 flex items-center gap-1.5">
              FinTrack AI Advisor
              <span className="p-1 rounded bg-emerald-50 dark:bg-emerald-950 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">Data Connected</span>
            </h2>
            <p className="text-[10px] text-slate-400 dark:text-dark-500 mt-0.5">Automated savings audit & recommendations</p>
          </div>
        </div>
        <Sparkles size={16} className="text-brand-500 animate-pulse" />
      </div>

      {/* Message list area */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex gap-3 max-w-[85%] ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            {/* Avatar */}
            <div className={`p-2 rounded-xl h-fit border ${
              msg.sender === 'user'
                ? 'bg-brand-500 border-brand-600 text-white'
                : 'bg-slate-100 dark:bg-dark-800 border-slate-200 dark:border-dark-750 text-slate-600 dark:text-dark-300'
            }`}>
              {msg.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>

            {/* Chat bubble body */}
            <div className={`p-4 rounded-2xl border ${
              msg.sender === 'user'
                ? 'bg-brand-500 border-brand-600 text-white rounded-tr-none'
                : 'bg-slate-50 dark:bg-dark-950/30 border-slate-100 dark:border-dark-800 rounded-tl-none'
            }`}>
              {msg.sender === 'user' ? (
                <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              ) : (
                <div className="space-y-1">
                  {formatMessageText(msg.text)}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex gap-3 max-w-[85%] mr-auto items-center">
            <div className="p-2 rounded-xl bg-slate-100 dark:bg-dark-800 border border-slate-200 dark:border-dark-750 text-slate-600 dark:text-dark-300">
              <Bot size={16} />
            </div>
            <div className="p-4 rounded-2xl border bg-slate-50 dark:bg-dark-950/30 border-slate-100 dark:border-dark-800 rounded-tl-none flex items-center gap-2">
              <Loader2 size={14} className="animate-spin text-slate-400" />
              <span className="text-xs text-slate-400">Analyzing your financial statements...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Chips */}
      {messages.length === 1 && !loading && (
        <div className="px-6 py-2 flex flex-wrap gap-2">
          {suggestionChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip)}
              className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 hover:text-white bg-brand-50 dark:bg-brand-950/40 hover:bg-brand-600 dark:hover:bg-brand-500 border border-brand-100 dark:border-brand-900/60 rounded-full px-3 py-1.5 transition-all"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {/* Input text form */}
      <div className="p-4 border-t border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950/20">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="flex gap-3"
        >
          <input
            type="text"
            disabled={loading}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask me: 'How can I save money this month?'..."
            className="flex-1 px-4 py-3 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 rounded-xl text-xs outline-none transition-all disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="p-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-md shadow-brand-600/10 flex items-center justify-center transition-all disabled:opacity-50 active:scale-95"
          >
            <Send size={16} />
          </button>
        </form>
      </div>

    </div>
  );
};

export default AIAdvisor;
