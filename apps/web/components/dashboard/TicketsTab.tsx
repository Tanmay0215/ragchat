"use client";
import React, { useEffect, useState } from 'react';
import { 
    Plus, Trash2, Edit, MessageSquare, AlertCircle, 
    ArrowRight, CheckCircle2, User, HelpCircle, Trello, Search, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useInboxStore } from './inboxStore';

export default function TicketsTab() {
    const {
        tickets,
        loadingTickets,
        fetchTickets,
        handleCreateTicket,
        handleUpdateTicket,
        handleDeleteTicket,
        orgMembers,
        fetchOrgsData,
        setInboxCurrentConvId,
        setActiveTab,
        session
    } = useInboxStore();

    // Board states
    const [searchQuery, setSearchQuery] = useState('');
    const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTicket, setEditingTicket] = useState<any | null>(null);
    const [ticketTitle, setTicketTitle] = useState('');
    const [ticketDesc, setTicketDesc] = useState('');
    const [ticketPriority, setTicketPriority] = useState('medium');
    const [ticketStatus, setTicketStatus] = useState('todo');
    const [ticketAssigneeId, setTicketAssigneeId] = useState<string>('');

    // Load initial data
    useEffect(() => {
        fetchTickets();
        fetchOrgsData();
    }, []);

    // Filter tickets by query
    const filteredTickets = tickets.filter(t => 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    // Categorize tickets by status
    const getColumnTickets = (status: 'todo' | 'in_progress' | 'done') => {
        return filteredTickets.filter(t => t.status === status);
    };

    // Drag-and-drop handlers
    const handleDragStart = (e: React.DragEvent, ticketId: string) => {
        e.dataTransfer.setData('text/plain', ticketId);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDrop = async (e: React.DragEvent, status: 'todo' | 'in_progress' | 'done') => {
        e.preventDefault();
        setDragOverColumn(null);
        const ticketId = e.dataTransfer.getData('text/plain');
        if (ticketId) {
            await handleUpdateTicket(ticketId, { status });
        }
    };

    // Modal controls
    const openCreateModal = (status: string = 'todo') => {
        setEditingTicket(null);
        setTicketTitle('');
        setTicketDesc('');
        setTicketPriority('medium');
        setTicketStatus(status);
        setTicketAssigneeId(session?.user?.id || '');
        setIsModalOpen(true);
    };

    const openEditModal = (ticket: any) => {
        setEditingTicket(ticket);
        setTicketTitle(ticket.title);
        setTicketDesc(ticket.description || '');
        setTicketPriority(ticket.priority);
        setTicketStatus(ticket.status);
        setTicketAssigneeId(ticket.assignedToId || '');
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!ticketTitle.trim()) return;

        const payload = {
            title: ticketTitle.trim(),
            description: ticketDesc.trim(),
            priority: ticketPriority,
            status: ticketStatus,
            assignedToId: ticketAssigneeId || null,
        };

        if (editingTicket) {
            await handleUpdateTicket(editingTicket.id, payload);
        } else {
            await handleCreateTicket(payload);
        }
        setIsModalOpen(false);
    };

    const columns: Array<{ id: 'todo' | 'in_progress' | 'done'; label: string; color: string; bg: string }> = [
        { id: 'todo', label: 'To Do', color: 'border-t-sky-500 text-sky-700 bg-sky-500/10', bg: 'bg-sky-500' },
        { id: 'in_progress', label: 'In Progress', color: 'border-t-amber-500 text-amber-700 bg-amber-500/10', bg: 'bg-amber-500' },
        { id: 'done', label: 'Done', color: 'border-t-emerald-500 text-emerald-700 bg-emerald-500/10', bg: 'bg-emerald-500' }
    ];

    return (
        <div className="flex-1 flex flex-col h-screen overflow-hidden bg-background">
            {/* Header Area */}
            <div className="px-4 sm:px-6 py-3 border-b min-h-[70px] h-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0 bg-card">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-lg shrink-0">
                        <Trello size={20} className="animate-pulse" />
                    </div>
                    <div>
                        <h2 className="font-extrabold text-sm text-foreground">Tickets Kanban</h2>
                        <p className="text-[10px] text-muted-foreground">Manage and resolve customer requests</p>
                    </div>
                </div>

                <div className="flex flex-row flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
                    {/* Search Field */}
                    <div className="relative flex-1 sm:w-56 sm:flex-initial">
                        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search tickets..."
                            className="pl-8 h-8 text-xs bg-muted/40 border-indigo-100/50 focus-visible:ring-indigo-500 w-full"
                        />
                    </div>

                    <Button 
                        onClick={() => openCreateModal()}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-8 shadow-sm flex items-center gap-1.5 shrink-0"
                    >
                        <Plus size={15} /> Create Ticket
                    </Button>
                </div>
            </div>

            {/* Board Viewport */}
            {loadingTickets ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2">
                    <Loader2 size={24} className="animate-spin text-indigo-600" />
                    <span className="text-xs text-muted-foreground">Loading ticket board...</span>
                </div>
            ) : (
                <div className="flex-1 p-4 md:p-6 flex flex-row overflow-x-auto gap-4 md:grid md:grid-cols-3 md:gap-6 min-h-0 bg-muted/10">
                    {columns.map(col => {
                        const colTickets = getColumnTickets(col.id);
                        const isDraggingOver = dragOverColumn === col.id;

                        return (
                            <div 
                                key={col.id}
                                onDragOver={e => {
                                    e.preventDefault();
                                    setDragOverColumn(col.id);
                                }}
                                onDragLeave={() => setDragOverColumn(null)}
                                onDrop={e => handleDrop(e, col.id)}
                                className={`flex flex-col rounded-2xl border bg-card/65 dark:bg-card/35 backdrop-blur-md h-full overflow-hidden transition-all duration-300 w-[280px] shrink-0 md:w-auto md:shrink ${
                                    isDraggingOver ? 'ring-2 ring-indigo-500 ring-offset-2 scale-[1.01]' : 'border-border'
                                }`}
                            >
                                {/* Column Header */}
                                <div className={`px-4 py-3.5 border-b border-t-2 border-t-transparent ${col.color} flex items-center justify-between`}>
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${col.bg}`}></span>
                                        <h3 className="font-extrabold text-xs tracking-wide uppercase text-foreground">{col.label}</h3>
                                        <span className="text-[10px] font-bold bg-background px-2 py-0.5 rounded-full text-muted-foreground border">
                                            {colTickets.length}
                                        </span>
                                    </div>
                                    <button 
                                        onClick={() => openCreateModal(col.id)}
                                        className="text-muted-foreground hover:text-foreground hover:bg-background/80 p-1 rounded transition-colors"
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>

                                {/* Column Card List */}
                                <div className="flex-1 p-4 space-y-3.5 overflow-y-auto max-h-[calc(100vh-210px)] select-none">
                                    {colTickets.length === 0 ? (
                                        <div className="h-28 border border-dashed rounded-xl flex flex-col items-center justify-center text-center p-4 text-muted-foreground opacity-50">
                                            <HelpCircle size={18} className="mb-1" />
                                            <span className="text-[10px]">No tickets here</span>
                                        </div>
                                    ) : (
                                        colTickets.map(ticket => (
                                            <div
                                                key={ticket.id}
                                                draggable
                                                onDragStart={e => handleDragStart(e, ticket.id)}
                                                className="bg-card border border-border/80 hover:border-indigo-200/80 dark:hover:border-indigo-900/50 p-4 rounded-xl shadow-xs hover:shadow-md transition-all duration-300 cursor-grab active:cursor-grabbing group space-y-3 relative"
                                            >
                                                {/* Priority & Quick Actions */}
                                                <div className="flex items-center justify-between">
                                                    <span className={`text-[8.5px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                                        ticket.priority === 'high'
                                                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                                                            : ticket.priority === 'medium'
                                                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                                                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                    }`}>
                                                        {ticket.priority}
                                                    </span>

                                                    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button 
                                                            onClick={() => openEditModal(ticket)}
                                                            className="text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 p-0.5 rounded"
                                                        >
                                                            <Edit size={11} />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteTicket(ticket.id)}
                                                            className="text-muted-foreground hover:text-red-500 p-0.5 rounded"
                                                        >
                                                            <Trash2 size={11} />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Text Content */}
                                                <div>
                                                    <h4 className="font-extrabold text-[12px] text-foreground leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                        {ticket.title}
                                                    </h4>
                                                    {ticket.description && (
                                                        <p className="text-[10.5px] text-muted-foreground leading-relaxed mt-1 line-clamp-2">
                                                            {ticket.description}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Footer metadata & actions */}
                                                <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[10px]">
                                                    {/* Teammate Assignee */}
                                                    <div className="flex items-center gap-1 max-w-[100px] truncate">
                                                        <div className="w-4 h-4 rounded-full bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-[8.5px] font-bold border border-indigo-100/50">
                                                            {ticket.assignedTo?.name ? (
                                                                ticket.assignedTo.name.charAt(0).toUpperCase()
                                                            ) : (
                                                                <User size={8} />
                                                            )}
                                                        </div>
                                                        <span className="text-muted-foreground truncate">
                                                            {ticket.assignedTo?.name || 'Unassigned'}
                                                        </span>
                                                    </div>

                                                    {/* Live Chat link back */}
                                                    {ticket.conversationId && (
                                                        <button
                                                            onClick={() => {
                                                                setInboxCurrentConvId(ticket.conversationId);
                                                                setActiveTab('inbox');
                                                            }}
                                                            className="bg-indigo-50/50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 text-[9px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border border-indigo-100/50 dark:border-indigo-950 transition-colors cursor-pointer"
                                                        >
                                                            <MessageSquare size={9} /> Chat
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create/Edit Ticket Modal Overlay */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-[999] select-none animate-fadeIn p-4">
                    <div className="bg-card border border-border w-full max-w-[390px] rounded-2xl shadow-xl overflow-hidden animate-slideUp">
                        <div className="p-4 border-b flex justify-between items-center bg-muted/10">
                            <h3 className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                                🎫 {editingTicket ? 'Edit Ticket' : 'Create New Ticket'}
                            </h3>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="text-muted-foreground hover:text-foreground text-xs font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase">Ticket Title</label>
                                <Input 
                                    value={ticketTitle}
                                    onChange={e => setTicketTitle(e.target.value)}
                                    placeholder="Enter descriptive ticket title..."
                                    className="text-xs h-8.5 border-indigo-100 focus-visible:ring-indigo-500 bg-background"
                                    required
                                    autoFocus
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase">Description</label>
                                <textarea
                                    value={ticketDesc}
                                    onChange={e => setTicketDesc(e.target.value)}
                                    placeholder="Enter ticket details or context..."
                                    className="w-full text-xs p-2.5 border rounded-md min-h-[80px] outline-none focus:ring-1 focus:ring-indigo-500 bg-background resize-none border-indigo-100 dark:border-indigo-900/50"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-muted-foreground uppercase">Priority</label>
                                    <select
                                        value={ticketPriority}
                                        onChange={e => setTicketPriority(e.target.value)}
                                        className="w-full text-xs h-8.5 px-2 border rounded bg-background outline-none focus:ring-1 focus:ring-indigo-500 border-indigo-100 dark:border-indigo-900/50"
                                    >
                                        <option value="low">Low 🟢</option>
                                        <option value="medium">Medium 🟡</option>
                                        <option value="high">High 🔴</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-muted-foreground uppercase">Status</label>
                                    <select
                                        value={ticketStatus}
                                        onChange={e => setTicketStatus(e.target.value)}
                                        className="w-full text-xs h-8.5 px-2 border rounded bg-background outline-none focus:ring-1 focus:ring-indigo-500 border-indigo-100 dark:border-indigo-900/50"
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="done">Done</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase">Teammate Assignee</label>
                                <select
                                    value={ticketAssigneeId}
                                    onChange={e => setTicketAssigneeId(e.target.value)}
                                    className="w-full text-xs h-8.5 px-2 border rounded bg-background outline-none focus:ring-1 focus:ring-indigo-500 border-indigo-100 dark:border-indigo-900/50"
                                >
                                    <option value="">Unassigned</option>
                                    {orgMembers.map((member: any) => (
                                        <option key={member.id} value={member.user.id}>
                                            {member.user.name || member.user.email} {member.user.id === session?.user?.id ? '(Me)' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="pt-2 flex items-center justify-end gap-2">
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-xs h-8"
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    size="sm" 
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8 font-bold shadow-xs"
                                    disabled={!ticketTitle.trim()}
                                >
                                    {editingTicket ? 'Save Changes' : 'Create Ticket'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
