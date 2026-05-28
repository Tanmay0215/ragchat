"use client";
import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
    Inbox, Send, CheckCircle2, Trash2, Star, Edit2, Check, Calendar, ChevronLeft, Info, Menu, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

import { useInboxStore } from './inboxStore';

export default function InboxTab() {
    const {
        inboxConversations,
        inboxCurrentConvId,
        setInboxCurrentConvId,
        inboxMessages,
        inboxInput,
        setInboxInput,
        inboxSending,
        inboxFilter,
        setInboxFilter,
        inboxModeFilter,
        setInboxModeFilter,
        handleSendInboxReply,
        handleAssignInboxConversation,
        handleToggleInboxMode,
        handleToggleInboxStatus,
        handleDeleteInboxConversation,
        handleUpdateConversation,
        chatbot,
        session,
        fetchInboxConversations,
        fetchInboxMessages,
        handleCreateTicket,
        handleUpdateTicket,
        fetchTickets,
        setActiveTab
    } = useInboxStore();

    const inboxMessagesEndRef = useRef<HTMLDivElement>(null);
    const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
    const [editTitleValue, setEditTitleValue] = useState('');

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [ticketTitle, setTicketTitle] = useState('');
    const [ticketDesc, setTicketDesc] = useState('');
    const [ticketPriority, setTicketPriority] = useState('medium');
    const [ticketStatus, setTicketStatus] = useState('todo');
    const [showMobileTelemetry, setShowMobileTelemetry] = useState(false);

    // Initial and interval polling for conversations
    useEffect(() => {
        if (!chatbot?.id) return;
        fetchInboxConversations();
        const interval = setInterval(fetchInboxConversations, 3000);
        return () => clearInterval(interval);
    }, [chatbot?.id]);

    // Initial and interval polling for conversation messages
    useEffect(() => {
        if (!inboxCurrentConvId) return;
        fetchInboxMessages();
        const interval = setInterval(fetchInboxMessages, 2500);
        return () => clearInterval(interval);
    }, [inboxCurrentConvId]);

    // Auto scroll message feed
    useEffect(() => {
        if (inboxMessages.length > 0) {
            inboxMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [inboxMessages.length]);
    // Filter inbox conversations list based on status and mode filters
    const filteredInboxConversations = inboxConversations.filter(c => {
        if (inboxFilter === 'bookmarked') return c.isBookmarked && (inboxModeFilter === 'all' || c.mode === inboxModeFilter);
        const matchesStatus = inboxFilter === 'all' || c.status === inboxFilter;
        const matchesMode = inboxModeFilter === 'all' || c.mode === inboxModeFilter;
        return matchesStatus && matchesMode;
    }).sort((a, b) => {
        if (a.isBookmarked && !b.isBookmarked) return -1;
        if (!a.isBookmarked && b.isBookmarked) return 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    const activeInboxConversation = inboxConversations.find(c => c.id === inboxCurrentConvId);
    const linkedTicket = activeInboxConversation?.tickets?.[0];

    return (
        <div className="flex-1 flex overflow-hidden bg-background">
            {/* Column 1 - Conversations List */}
            <div className={cn("w-full border-r flex flex-col bg-card shrink-0 md:w-[300px]", inboxCurrentConvId ? "hidden md:flex" : "flex")}>
                <div className="p-4 border-b h-[70px] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <Inbox size={18} className="text-indigo-500" />
                        <span className="font-bold text-sm">Live Inbox</span>
                    </div>
                    <span className="text-xs bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 font-bold px-2 py-0.5 rounded-full">
                        {inboxConversations.filter(c => c.status === 'open').length} Open
                    </span>
                </div>

                {/* Inbox Filters Bar */}
                <div className="p-3 border-b bg-muted/20 flex flex-col gap-2 shrink-0">
                    <div className="flex gap-1 flex-wrap">
                        <Button 
                            variant={inboxFilter === 'open' ? 'secondary' : 'ghost'} 
                            size="sm" 
                            onClick={() => setInboxFilter('open')}
                            className="flex-1 text-[11px] h-7"
                        >
                            Open
                        </Button>
                        <Button 
                            variant={inboxFilter === 'closed' ? 'secondary' : 'ghost'} 
                            size="sm" 
                            onClick={() => setInboxFilter('closed')}
                            className="flex-1 text-[11px] h-7"
                        >
                            Closed
                        </Button>
                        <Button 
                            variant={inboxFilter === 'bookmarked' ? 'secondary' : 'ghost'} 
                            size="sm" 
                            onClick={() => setInboxFilter('bookmarked')}
                            className="flex-1 text-[11px] h-7"
                        >
                            Starred
                        </Button>
                        <Button 
                            variant={inboxFilter === 'all' ? 'secondary' : 'ghost'} 
                            size="sm" 
                            onClick={() => setInboxFilter('all')}
                            className="flex-1 text-[11px] h-7"
                        >
                            All
                        </Button>
                    </div>
                    <div className="flex gap-1 items-center justify-between text-[10px] text-muted-foreground px-1 mt-1">
                        <span>Mode:</span>
                        <div className="flex gap-1">
                            <button onClick={() => setInboxModeFilter('all')} className={`px-1.5 py-0.5 rounded ${inboxModeFilter === 'all' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold' : ''}`}>All</button>
                            <button onClick={() => setInboxModeFilter('ai')} className={`px-1.5 py-0.5 rounded ${inboxModeFilter === 'ai' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold' : ''}`}>AI</button>
                            <button onClick={() => setInboxModeFilter('human')} className={`px-1.5 py-0.5 rounded ${inboxModeFilter === 'human' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold' : ''}`}>Agent</button>
                        </div>
                    </div>
                </div>

                {/* Conversational Cards */}
                <div className="flex-1 overflow-y-auto divide-y divide-muted max-h-[calc(100vh-170px)]">
                    {filteredInboxConversations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground h-[200px]">
                            <Inbox size={24} className="mb-2 opacity-50" />
                            <p className="text-xs">No matching chats found.</p>
                        </div>
                    ) : (
                        filteredInboxConversations.map((c) => (
                            <div
                                key={c.id}
                                onClick={() => setInboxCurrentConvId(c.id)}
                                className={`p-4 cursor-pointer transition-colors relative group hover:bg-muted/30 ${
                                    inboxCurrentConvId === c.id ? 'bg-indigo-50/30 dark:bg-indigo-950/10 border-l-2 border-indigo-500' : ''
                                }`}
                            >
                                <div className="flex items-start justify-between mb-1.5">
                                    <h3 className="font-bold text-xs truncate max-w-[170px] flex items-center gap-1">
                                        {c.title || `Chat with Guest`}
                                    </h3>
                                    <span className="text-[10px] text-muted-foreground min-w-[50px] text-right font-medium shrink-0">
                                        {new Date(c.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    {c.mode === 'human' ? (
                                        <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-bold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Live Agent
                                        </span>
                                    ) : (
                                        <span className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 font-bold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span> AI bot
                                        </span>
                                    )}
                                    
                                    {c.assignedTo ? (
                                        <span className="text-[10px] text-muted-foreground truncate max-w-[100px]">
                                            👤 {c.assignedTo.name || c.assignedTo.email}
                                        </span>
                                    ) : (
                                        <span className="text-[10px] text-red-500 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/30 px-1 py-0.5 rounded">
                                            Unassigned
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Column 2 - Main Operator Feed */}
            <div className={cn("flex-1 flex flex-col overflow-hidden bg-muted/10", !inboxCurrentConvId ? "hidden md:flex" : "flex")}>
                {activeInboxConversation ? (
                    <>
                        {/* Thread Header */}
                        <div className="px-4 sm:px-6 py-3 border-b bg-card flex justify-between items-center h-[70px] shrink-0 gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                                {/* Back button for mobile */}
                                <button 
                                    onClick={() => setInboxCurrentConvId(null)}
                                    className="flex md:hidden p-1.5 rounded-lg border hover:bg-muted text-muted-foreground transition-colors shrink-0"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <div className="min-w-0">
                                    <h3 className="font-bold text-sm truncate max-w-[150px] sm:max-w-xs md:max-w-sm">
                                        {activeInboxConversation.title || "Active Guest Support Chat"}
                                    </h3>
                                    <p className="text-[10px] text-muted-foreground truncate">
                                        ID: <span className="font-mono">{activeInboxConversation.id.slice(0, 8)}...</span>
                                    </p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-1.5 shrink-0">
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleToggleInboxMode(activeInboxConversation.mode)}
                                    className="text-xs h-8 hidden sm:flex"
                                >
                                    {activeInboxConversation.mode === 'human' ? (
                                        <>🤖 Handback to AI</>
                                    ) : (
                                        <>🧑‍💼 Take Over</>
                                    )}
                                </Button>

                                <Button 
                                    variant={activeInboxConversation.status === 'open' ? 'secondary' : 'default'} 
                                    size="sm"
                                    onClick={() => handleToggleInboxStatus(activeInboxConversation.status)}
                                    className="text-xs h-8 px-2.5 sm:px-3"
                                >
                                    {activeInboxConversation.status === 'open' ? (
                                        <><CheckCircle2 size={13} className="sm:mr-1 text-emerald-500" /><span className="hidden sm:inline">Close Chat</span></>
                                    ) : (
                                        <>Reopen</>
                                    )}
                                </Button>
                                
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    onClick={() => setShowMobileTelemetry(!showMobileTelemetry)}
                                    className="lg:hidden h-8 w-8 hover:bg-muted shrink-0"
                                >
                                    <Info size={15} />
                                </Button>
                            </div>
                        </div>

                        {/* Message History Feed */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {inboxMessages.length === 0 ? (
                                <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
                                    Loading conversation history...
                                </div>
                            ) : (
                                inboxMessages.map((msg) => {
                                    const isUser = msg.role === 'user';
                                    const isAgent = msg.role === 'agent';
                                    const isSystem = msg.senderName === 'System';

                                    const contentToRender = msg.content.replace('[BOOKING_WIDGET]', '').trim();
                                    const hasWidget = msg.content.includes('[BOOKING_WIDGET]');

                                    if (isSystem) {
                                        return (
                                            <div key={msg.id} className="flex justify-center">
                                                <span className="bg-muted border border-border px-3 py-1 rounded-full text-[10px] text-muted-foreground max-w-[80%] text-center">
                                                    ℹ️ {contentToRender}
                                                </span>
                                            </div>
                                        );
                                    }

                                    return (
                                        <div 
                                            key={msg.id} 
                                            className={`flex flex-col ${
                                                isUser ? 'items-start' : 'items-end'
                                            }`}
                                        >
                                            <span className="text-[10px] text-muted-foreground mb-1 px-1">
                                                {isUser ? '👤 Guest' : isAgent ? `🧑‍💼 Operator: ${msg.senderName || 'Agent'}` : '🤖 AI Agent'}
                                            </span>
                                            
                                            <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2 text-xs leading-relaxed ${
                                                isUser 
                                                    ? 'bg-card text-foreground border rounded-tl-none shadow-sm' 
                                                    : isAgent 
                                                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                                                        : 'bg-violet-600 text-white rounded-tr-none'
                                            }`}>
                                                {isUser ? (
                                                    <p className="whitespace-pre-wrap">{contentToRender}</p>
                                                ) : (
                                                    <div className="prose prose-xs prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_li]:my-0.5 [&_h1]:text-sm [&_h2]:text-xs [&_h3]:text-xs [&_strong]:font-bold [&_code]:bg-white/20 [&_code]:px-1 [&_code]:rounded [&_pre]:bg-white/10 [&_pre]:p-2 [&_pre]:rounded [&_blockquote]:border-l-2 [&_blockquote]:border-white/40 [&_blockquote]:pl-2 [&_blockquote]:italic">
                                                        {contentToRender && <ReactMarkdown>{contentToRender}</ReactMarkdown>}
                                                        {hasWidget && (
                                                            <div className="mt-3 p-3 bg-white/10 border border-white/20 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
                                                                <Calendar size={20} className="mb-1 text-white opacity-90" />
                                                                <p className="text-[10px] font-bold text-white">Interactive Booking Scheduler</p>
                                                                <p className="text-[9px] text-white/70 mt-0.5">Widget rendered for customer</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={inboxMessagesEndRef} />
                        </div>

                        {/* Operator Message Input */}
                        <div className="p-4 border-t bg-card shrink-0">
                            {activeInboxConversation.status === 'closed' ? (
                                <div className="p-2 text-center text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-lg">
                                    This conversation is marked as closed. Re-open it or send a message to re-activate support mode.
                                </div>
                            ) : null}
                            <form onSubmit={handleSendInboxReply} className="flex gap-2 mt-2">
                                <Input
                                    value={inboxInput}
                                    onChange={e => setInboxInput(e.target.value)}
                                    placeholder={
                                        activeInboxConversation.mode === 'human' 
                                            ? "Type live reply as human agent..." 
                                            : "Take over chat and write message..."
                                    }
                                    className="flex-1 text-xs border-indigo-200 focus-visible:ring-indigo-500"
                                    disabled={inboxSending}
                                />
                                <Button type="submit" disabled={inboxSending || !inboxInput.trim()} className="bg-indigo-600 text-white hover:bg-indigo-700 text-xs">
                                    <Send size={16} className="mr-1" /> Reply
                                </Button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-sm mx-auto text-muted-foreground">
                        <Inbox size={48} className="mb-4 text-indigo-300 animate-pulse" />
                        <h3 className="font-bold text-sm text-foreground mb-1">Select a Live Chat</h3>
                        <p className="text-xs">Select any customer support conversation on the left to review metrics, monitor chat activity, and reply to customers manually.</p>
                    </div>
                )}
            </div>

            {/* Column 3 - Right Telemetry Info Dashboard */}
            {activeInboxConversation && (
                <>
                    {/* Backdrop Overlay for mobile telemetry drawer */}
                    {showMobileTelemetry && (
                        <div 
                            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-40 lg:hidden animate-in fade-in duration-200"
                            onClick={() => setShowMobileTelemetry(false)}
                        />
                    )}
                    
                    <div className={cn(
                        "bg-card flex flex-col p-4 space-y-4 shrink-0 text-xs overflow-y-auto border-l transition-all duration-300",
                        "fixed inset-y-0 right-0 z-45 h-full w-[280px] lg:relative lg:translate-x-0 lg:z-0 lg:w-[240px]",
                        showMobileTelemetry ? "translate-x-0" : "translate-x-full"
                    )}>
                        <div className="flex items-center justify-between border-b pb-2">
                            <div className="flex items-center gap-2 min-w-0">
                                <button 
                                    onClick={() => setShowMobileTelemetry(false)}
                                    className="lg:hidden p-1 rounded-lg border hover:bg-muted text-slate-500 hover:text-slate-800 transition-colors shrink-0"
                                >
                                    <X size={12} />
                                </button>
                                <h3 className="font-bold text-xs uppercase text-muted-foreground tracking-wide truncate">Customer Profile</h3>
                            </div>
                            <button
                                onClick={() => handleUpdateConversation(activeInboxConversation.id, { isBookmarked: !activeInboxConversation.isBookmarked })}
                                className="text-muted-foreground hover:text-yellow-400 focus:outline-none transition-colors p-1 rounded-md hover:bg-muted/50 shrink-0"
                                title={activeInboxConversation.isBookmarked ? "Unstar conversation" : "Star conversation"}
                            >
                                <Star 
                                    size={14} 
                                    className={activeInboxConversation.isBookmarked ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"} 
                                />
                            </button>
                        </div>
                    
                    <div className="space-y-3">
                        <div>
                            <p className="text-[10px] text-muted-foreground">Status</p>
                            <span className={`inline-block font-bold mt-0.5 px-2 py-0.5 rounded text-[10px] ${
                                activeInboxConversation.status === 'open' 
                                    ? 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400' 
                                    : 'bg-muted text-muted-foreground'
                            }`}>
                                {activeInboxConversation.status.toUpperCase()}
                            </span>
                        </div>

                        <div>
                            <p className="text-[10px] text-muted-foreground">Assigned Teammate</p>
                            {activeInboxConversation.assignedTo ? (
                                <div className="space-y-1.5 mt-1">
                                    <p className="font-semibold text-foreground">
                                        👤 {activeInboxConversation.assignedTo.name || activeInboxConversation.assignedTo.email}
                                    </p>
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => handleAssignInboxConversation(null)}
                                        className="text-[10px] h-6 p-0 text-red-500 hover:text-red-600 hover:bg-transparent"
                                    >
                                        Unassign Teammate
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-2 mt-1">
                                    <p className="text-[11px] text-red-500 font-medium">Unassigned</p>
                                    <Button 
                                        size="sm" 
                                        onClick={() => handleAssignInboxConversation(session?.user?.id || null)}
                                        className="w-full text-[10px] h-7 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 hover:bg-indigo-100"
                                    >
                                        Assign to Me
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div>
                            <p className="text-[10px] text-muted-foreground">Telemetry ID</p>
                            <p className="font-mono text-[10px] text-muted-foreground select-all mt-0.5 truncate bg-muted p-1 rounded">
                                {activeInboxConversation.id}
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] text-muted-foreground">Visitor Created</p>
                            <p className="font-semibold mt-0.5">
                                {new Date(activeInboxConversation.createdAt).toLocaleString()}
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] text-muted-foreground">Last Message Time</p>
                            <p className="font-semibold mt-0.5">
                                {new Date(activeInboxConversation.updatedAt).toLocaleString()}
                            </p>
                        </div>

                        {/* Ticket Management Section */}
                        <div className="border-t pt-3 mt-4 space-y-3">
                            <p className="text-[10px] text-indigo-500 font-semibold uppercase tracking-wider">Ticketing</p>
                            {linkedTicket ? (
                                <div className="bg-indigo-50/55 dark:bg-indigo-950/15 border border-indigo-100 dark:border-indigo-950/50 rounded-xl p-3 space-y-2.5">
                                    <div className="flex items-start justify-between gap-1">
                                        <h4 className="font-bold text-xs truncate text-foreground pr-2" title={linkedTicket.title}>
                                            🎫 {linkedTicket.title}
                                        </h4>
                                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0 ${
                                            linkedTicket.priority === 'high' 
                                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400' 
                                                : linkedTicket.priority === 'medium' 
                                                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' 
                                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                                        }`}>
                                            {linkedTicket.priority}
                                        </span>
                                    </div>
                                    {linkedTicket.description && (
                                        <p className="text-[10px] text-muted-foreground line-clamp-2">
                                            {linkedTicket.description}
                                        </p>
                                    )}
                                    <div className="space-y-1">
                                        <label className="text-[9px] text-muted-foreground font-medium">Ticket Status</label>
                                        <select
                                            value={linkedTicket.status}
                                            onChange={(e) => handleUpdateTicket(linkedTicket.id, { status: e.target.value })}
                                            className="w-full text-[11px] h-7 px-2 border rounded bg-card outline-none focus:ring-1 focus:ring-indigo-500 border-indigo-100 dark:border-indigo-900/50"
                                        >
                                            <option value="todo">To Do</option>
                                            <option value="in_progress">In Progress</option>
                                            <option value="done">Done</option>
                                        </select>
                                    </div>
                                    <Button 
                                        variant="link" 
                                        onClick={() => {
                                            setActiveTab('tickets');
                                            fetchTickets();
                                        }}
                                        className="text-[10px] h-6 p-0 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-semibold"
                                    >
                                        View on Kanban Board →
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <p className="text-[11px] text-muted-foreground italic">No ticket linked to this chat.</p>
                                    <Button 
                                        size="sm" 
                                        onClick={() => {
                                            setTicketTitle(activeInboxConversation.title || "Ticket: Chat with Guest");
                                            const lastUserMsg = [...inboxMessages].reverse().find(m => m.role === 'user')?.content || "";
                                            setTicketDesc(lastUserMsg);
                                            setTicketPriority('medium');
                                            setTicketStatus('todo');
                                            setShowCreateModal(true);
                                        }}
                                        className="w-full text-[10px] h-8 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:hover:bg-indigo-950/70 border border-indigo-200/50 dark:border-indigo-900/30 font-bold shadow-xs transition-colors"
                                    >
                                        Create Ticket from Chat
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div className="border-t pt-3 mt-4 space-y-2">
                            <p className="text-[10px] text-red-500 font-semibold uppercase tracking-wider">Danger Zone</p>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="w-full text-xs h-8 text-red-600 hover:text-white border-red-200 hover:border-red-600 hover:bg-red-600 dark:border-red-900/30 dark:hover:bg-red-600 font-medium"
                                    >
                                        <Trash2 size={13} className="mr-1.5 shrink-0" /> Delete Conversation
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action will permanently delete this conversation and all associated messages. This action cannot be undone.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction 
                                            onClick={() => handleDeleteInboxConversation(activeInboxConversation.id)}
                                            className="bg-red-600 hover:bg-red-700 text-white"
                                        >
                                            Delete
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </div>
                </div>
            </>
            )}

            {/* Create Ticket Modal Overlay */}
            {showCreateModal && activeInboxConversation && (
                <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-[999] select-none animate-fadeIn">
                    <div className="bg-card border border-border w-[380px] rounded-2xl shadow-xl overflow-hidden animate-slideUp">
                        <div className="p-4 border-b flex justify-between items-center bg-muted/10">
                            <h3 className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                                🎫 Save Chat as Ticket
                            </h3>
                            <button 
                                onClick={() => setShowCreateModal(false)}
                                className="text-muted-foreground hover:text-foreground text-xs font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            if (!ticketTitle.trim()) return;
                            await handleCreateTicket({
                                title: ticketTitle.trim(),
                                description: ticketDesc.trim(),
                                priority: ticketPriority,
                                status: ticketStatus,
                                conversationId: activeInboxConversation.id,
                                assignedToId: activeInboxConversation.assignedToId || null
                            });
                            setShowCreateModal(false);
                        }} className="p-4 space-y-3">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase">Ticket Title</label>
                                <Input 
                                    value={ticketTitle}
                                    onChange={e => setTicketTitle(e.target.value)}
                                    placeholder="Enter descriptive ticket title..."
                                    className="text-xs h-8 border-indigo-100 focus-visible:ring-indigo-500 bg-background"
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase">Description</label>
                                <textarea
                                    value={ticketDesc}
                                    onChange={e => setTicketDesc(e.target.value)}
                                    placeholder="Enter additional description or context..."
                                    className="w-full text-xs p-2 border rounded-md min-h-[70px] outline-none focus:ring-1 focus:ring-indigo-500 bg-background resize-none border-indigo-100 dark:border-indigo-900/50"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-muted-foreground uppercase">Priority</label>
                                    <select
                                        value={ticketPriority}
                                        onChange={e => setTicketPriority(e.target.value)}
                                        className="w-full text-xs h-8 px-2 border rounded bg-background outline-none focus:ring-1 focus:ring-indigo-500 border-indigo-100 dark:border-indigo-900/50"
                                    >
                                        <option value="low">Low 🟢</option>
                                        <option value="medium">Medium 🟡</option>
                                        <option value="high">High 🔴</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-muted-foreground uppercase">Initial Status</label>
                                    <select
                                        value={ticketStatus}
                                        onChange={e => setTicketStatus(e.target.value)}
                                        className="w-full text-xs h-8 px-2 border rounded bg-background outline-none focus:ring-1 focus:ring-indigo-500 border-indigo-100 dark:border-indigo-900/50"
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="done">Done</option>
                                    </select>
                                </div>
                            </div>
                            <div className="pt-2 flex items-center justify-end gap-2">
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-xs h-8"
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    size="sm" 
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8"
                                    disabled={!ticketTitle.trim()}
                                >
                                    Create Ticket
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
