"use client";
import React from 'react';
import { MessageSquare, Bot, Send } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';

interface PlaygroundTabProps {
    chatMessages: Array<{ role: 'user' | 'assistant'; content: string; id?: string }>;
    chatInput: string;
    setChatInput: (val: string) => void;
    chatLoading: boolean;
    handleSendMessage: (e: React.FormEvent) => void;
    chatMessagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export default function PlaygroundTab({
    chatMessages,
    chatInput,
    setChatInput,
    chatLoading,
    handleSendMessage,
    chatMessagesEndRef
}: PlaygroundTabProps) {
    return (
        <div className="flex-1 flex flex-col overflow-hidden bg-background">
            <div className="border-b bg-card px-6 py-4 shrink-0 h-[70px] flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-indigo-50 dark:bg-indigo-950 rounded-xl flex items-center justify-center text-indigo-500">
                        <MessageSquare size={20} />
                    </div>
                    <div>
                        <h2 className="font-bold text-sm">Widget Simulator</h2>
                        <p className="text-xs text-muted-foreground font-medium">Test how the automated RAG flows operate</p>
                    </div>
                </div>
            </div>

            {/* Playground message thread */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-muted/20">
                {chatMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto">
                        <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950 rounded-full flex items-center justify-center mb-4 text-indigo-500">
                            <Bot size={24} />
                        </div>
                        <h3 className="font-bold text-sm mb-1 text-foreground">Simulate visitor chats</h3>
                        <p className="text-xs text-muted-foreground mb-4">Send a query to stream answers using your custom knowledge base.</p>
                        <Button 
                            size="sm" 
                            onClick={() => {
                                setChatInput('What is this chatbot about?');
                            }} 
                            className="w-full text-xs font-semibold"
                        >
                            Ask: "What is this chatbot about?"
                        </Button>
                    </div>
                ) : (
                    <div className="max-w-2xl mx-auto space-y-4">
                        {chatMessages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                                    msg.role === 'user' 
                                        ? 'bg-indigo-600 text-indigo-foreground rounded-tr-none' 
                                        : 'bg-card text-foreground border rounded-tl-none shadow-sm'
                                }`}>
                                    {msg.role === 'user' ? (
                                        <p>{msg.content}</p>
                                    ) : (
                                        <div className="prose prose-sm dark:prose-invert">
                                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {chatLoading && (
                            <div className="flex justify-start">
                                <div className="bg-card border px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce delay-100"></span>
                                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce delay-200"></span>
                                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce delay-300"></span>
                                </div>
                            </div>
                        )}
                        <div ref={chatMessagesEndRef} />
                    </div>
                )}
            </div>

            {/* Playground Input Area */}
            <div className="p-4 border-t bg-card shrink-0">
                <form onSubmit={handleSendMessage} className="max-w-2xl mx-auto flex gap-2">
                    <Input
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        placeholder="Simulate visitor message..."
                        className="flex-1 text-xs"
                        disabled={chatLoading}
                    />
                    <Button type="submit" disabled={chatLoading || !chatInput.trim()} size="icon">
                        <Send size={16} />
                    </Button>
                </form>
            </div>
        </div>
    );
}
