import React, { useState } from 'react';
import { Send, Bot, User, BookOpen } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { ragService } from '../../services/ragService';
import { RAGChatMessage } from '../../types';

export const RAGAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<RAGChatMessage[]>([
    {
      id: 'rag-welcome',
      sender: 'assistant',
      timestamp: '10:00 AM',
      content:
        'Hello Dr. Sana. I am your RehabIQ Clinical Knowledge Assistant, grounded in the approved 12-exercise protocols, KIMORE, MobiPhysio, and REHAB24-6 biomechanical guidelines. How may I assist with patient care plans or movement validation today?',
      grounded_in_approved_rules: true,
    },
  ]);
  const [query, setQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isTyping) return;

    const userMsg: RAGChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuery('');
    setIsTyping(true);

    try {
      const assistantMsg = await ragService.askQuestion(userMsg.content);
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handlePromptChip = (chipText: string) => {
    setQuery(chipText);
  };

  return (
    <div className="h-[calc(100vh-8.5rem)] flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#18221D]">Therapist RAG Clinical Assistant</h2>
            <Badge variant="success">FAISS Vector Grounded</Badge>
          </div>
          <p className="text-xs text-[#526058]">
            Evidence-backed queries over the approved 12-exercise protocols, setup requirements, and research citations.
          </p>
        </div>
      </div>

      {/* Main Chat Interface */}
      <Card className="flex-1 flex flex-col p-0 overflow-hidden bg-white border border-[#E4E2DC]">
        {/* Chat Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 max-w-2xl ${
                m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                  m.sender === 'user'
                    ? 'bg-[#244435] text-white'
                    : 'bg-[#E6F0EC] text-[#244435]'
                }`}
              >
                {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`p-4 rounded-2xl text-xs space-y-2 leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[#244435] text-white rounded-tr-none'
                    : 'bg-[#F7F6F2] text-[#18221D] border border-[#E4E2DC] rounded-tl-none'
                }`}
              >
                <p>{m.content}</p>

                {/* Grounded Source Citations */}
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#E4E2DC] space-y-1.5">
                    <span className="text-[10px] font-bold text-[#5E8370] uppercase tracking-wider flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      Grounded Citations & References
                    </span>
                    <div className="space-y-1">
                      {m.citations.map((c) => (
                        <div key={c.source_id} className="text-[11px] bg-white p-2 rounded-lg border border-[#EFECE6]">
                          <div className="flex items-center justify-between font-semibold text-[#18221D]">
                            <span>{c.title}</span>
                            <span className="text-[10px] text-[#78857D]">{c.publication}</span>
                          </div>
                          <p className="text-[10px] text-[#526058] mt-0.5">{c.relevance}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <span
                  className={`block text-[10px] text-right ${
                    m.sender === 'user' ? 'text-white/60' : 'text-[#78857D]'
                  }`}
                >
                  {m.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3 max-w-md">
              <div className="w-8 h-8 rounded-xl bg-[#E6F0EC] text-[#244435] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-[#F7F6F2] border border-[#E4E2DC] text-xs text-[#78857D] flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#5E8370] animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-[#5E8370] animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 rounded-full bg-[#5E8370] animate-bounce [animation-delay:0.4s]" />
                <span className="ml-1">Retrieving verified protocol evidence...</span>
              </div>
            </div>
          )}
        </div>

        {/* Suggestion Chips */}
        <div className="px-6 py-2 bg-[#FAFAF8] border-t border-[#EFECE6] flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-[10px] font-bold text-[#78857D] uppercase">Queries:</span>
          <button
            onClick={() => handlePromptChip('What is the corrective threshold for knee valgus in standing abduction?')}
            className="px-2.5 py-1 rounded-full bg-white border border-[#E4E2DC] hover:border-[#244435] text-[#526058] shrink-0"
          >
            Knee Valgus Criteria
          </button>
          <button
            onClick={() => handlePromptChip('What camera setup is required for Seated Knee Extension?')}
            className="px-2.5 py-1 rounded-full bg-white border border-[#E4E2DC] hover:border-[#244435] text-[#526058] shrink-0"
          >
            Camera Setup Protocols
          </button>
          <button
            onClick={() => handlePromptChip('How should I progress shoulder external rotation for rotator cuff patients?')}
            className="px-2.5 py-1 rounded-full bg-white border border-[#E4E2DC] hover:border-[#244435] text-[#526058] shrink-0"
          >
            Shoulder Progression Guide
          </button>
        </div>

        {/* Message Input Box */}
        <form onSubmit={handleSend} className="p-4 bg-white border-t border-[#E4E2DC] flex items-center gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask questions regarding the 12 exercises, clinical angle limits, or research datasets..."
            className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-[#E4E2DC] bg-[#F7F6F2] focus:bg-white text-[#18221D] focus:ring-2 focus:ring-[#244435] outline-none transition-all"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            icon={<Send className="w-3.5 h-3.5" />}
            disabled={!query.trim() || isTyping}
          >
            Send Query
          </Button>
        </form>
      </Card>
    </div>
  );
};
