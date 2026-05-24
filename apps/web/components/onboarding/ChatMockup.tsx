"use client";
import React, { useState } from 'react';
import { Bot, Send, ArrowRight, Loader2 } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface ChatMockupProps {
  setupName: string;
  welcomeMessage: string;
}

export default function ChatMockup({ setupName, welcomeMessage }: ChatMockupProps) {
    const [chatMessages, setChatMessages] = useState<Message[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);

    // Simulated Chat Responses based on custom persona & knowledge
    const simulateBotResponse = (userQuery: string) => {
        setIsTyping(true);
        setTimeout(() => {
            const query = userQuery.toLowerCase();
            let response = '';

            if (query.includes('refund') || query.includes('return')) {
                response = `According to our Support FAQ, we offer a full 100% refund within 30 days of purchase for any reason. Just email support@company.com and we'll take care of it!`;
            } else if (query.includes('hours') || query.includes('support') || query.includes('time')) {
                response = `Our support is available 24/7/365 via live chat. Under our SLA guidelines, critical issues are responded to in under 1 hour, and general questions in under 12 hours.`;
            } else if (query.includes('secure') || query.includes('privacy') || query.includes('data')) {
                response = `We prioritize data security! All chat records and knowledge articles are encrypted using AES-256 standard and are isolated inside private namespaces.`;
            } else {
                response = `Great question! Once you activate me, I'll analyze all documents you've uploaded (like standard PDFs/Txt) or crawl your links, allowing me to answer complex inquiries instantly.`;
            }

            setChatMessages(prev => [...prev, { role: 'model', content: response }]);
            setIsTyping(false);
        }, 1200);
    };

    const handleSendMessage = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!chatInput.trim()) return;

        const userMsg = chatInput.trim();
        setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setChatInput('');
        simulateBotResponse(userMsg);
    };

    const handleSuggestedClick = (text: string) => {
        setChatMessages(prev => [...prev, { role: 'user', content: text }]);
        simulateBotResponse(text);
    };

    return (
        <div className="w-[280px] h-[470px] rounded-[2rem] bg-white border-[6px] border-slate-900 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col relative shrink-0">
            {/* Smartphone Camera Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-4 bg-slate-900 rounded-b-xl z-20 flex items-center justify-center">
                <div className="w-10 h-0.5 bg-slate-800 rounded-full" />
            </div>

            {/* Mockup Header */}
            <div className="bg-[#2A8E9E] border-b border-[#2A8E9E] pt-6 px-4 pb-4 flex items-center gap-3 z-10">
                <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0">
                        <Bot className="h-4.5 w-4.5 text-white animate-bounce" />
                    </div>
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-[#2A8E9E] rounded-full"></div>
                </div>
                <div className="min-w-0">
                    <h4 className="font-extrabold text-[12px] text-white truncate leading-none mb-1">{setupName || 'Acme Support Assistant'}</h4>
                    <span className="text-[8px] text-white/80 font-bold uppercase tracking-wide">Typically replies instantly</span>
                </div>
            </div>

            {/* Chat Interface viewport */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50 text-[11px] flex flex-col">
                {/* Initial Bot Welcome Bubble */}
                <div className="self-start max-w-[90%] bg-white border border-slate-100 text-slate-800 p-3.5 rounded-2xl rounded-tl-sm shadow-[0_4px_12px_rgba(0,0,0,0.02)] leading-relaxed font-medium">
                    {welcomeMessage}
                </div>

                {/* Suggested quick questions */}
                {chatMessages.length === 0 && (
                    <div className="space-y-1.5">
                        <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest pl-1">Suggested Questions</p>
                        <div className="flex flex-col gap-1.5 items-start">
                            <button 
                                type="button"
                                onClick={() => handleSuggestedClick("What is your refund policy?")}
                                className="text-left px-3 py-1.5 rounded-xl bg-white border border-slate-150 hover:border-[#2A8E9E]/40 hover:bg-[#2A8E9E]/5 text-slate-700 font-bold transition-all text-[10px]"
                            >
                                Refund policy?
                            </button>
                            <button 
                                type="button"
                                onClick={() => handleSuggestedClick("What are your support hours?")}
                                className="text-left px-3 py-1.5 rounded-xl bg-white border border-slate-150 hover:border-[#2A8E9E]/40 hover:bg-[#2A8E9E]/5 text-slate-700 font-bold transition-all text-[10px]"
                            >
                                Support hours & SLA?
                            </button>
                        </div>
                    </div>
                )}

                {/* Dynamic Chat Messages */}
                {chatMessages.map((msg, index) => (
                    <div 
                        key={index} 
                        className={`max-w-[90%] p-3.5 rounded-2xl leading-relaxed font-medium ${
                            msg.role === 'user' 
                            ? 'self-end bg-slate-100 text-slate-800 rounded-tr-sm shadow-sm' 
                            : 'self-start bg-white border border-slate-100 text-slate-800 rounded-tl-sm shadow-[0_4px_12px_rgba(0,0,0,0.02)]'
                        }`}
                    >
                        {msg.content}
                    </div>
                ))}

                {/* Typing status loader */}
                {isTyping && (
                    <div className="self-start bg-white border border-slate-100 py-2.5 px-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1">
                        <div className="w-1.5 h-1.5 bg-[#2A8E9E] rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                        <div className="w-1.5 h-1.5 bg-[#2A8E9E] rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                        <div className="w-1.5 h-1.5 bg-[#2A8E9E] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                    </div>
                )}
            </div>

            {/* Chat Mockup Input box */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex gap-2 items-center">
                <input 
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Type a message (e.g. refund)..."
                    className="flex-1 bg-slate-50 border border-slate-150 focus:border-[#2A8E9E]/40 outline-none text-[10px] rounded-full h-8 px-4 text-slate-800 placeholder-slate-400 font-medium"
                />
                <button 
                    type="submit"
                    className="w-8 h-8 rounded-full bg-[#2A8E9E] hover:bg-[#227582] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#2A8E9E]/10"
                >
                    <ArrowRight size={13} />
                </button>
            </form>
        </div>
    );
}
