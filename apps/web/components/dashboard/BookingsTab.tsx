"use client";
import React, { useEffect, useState } from 'react';
import { 
    Calendar as CalendarIcon, 
    Clock, 
    User, 
    Mail, 
    Check,
    Trash2, 
    Plus,
    Loader2, 
    ChevronRight,
    MessageSquare,
    RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { useInboxStore } from './inboxStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function BookingsTab() {
    const {
        chatbot,
        orgMembers,
        bookings,
        loadingBookings,
        availabilities,
        fetchBookings,
        handleCreateBooking,
        handleUpdateBooking,
        handleDeleteBooking,
        handleSaveAvailability,
        setActiveTab,
        setInboxCurrentConvId
    } = useInboxStore();

    // Tab view state: 'appointments' | 'availability'
    const [subTab, setSubTab] = useState<'appointments' | 'availability'>('appointments');
    const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
    const [calendarView, setCalendarView] = useState<'month' | 'day'>('month');
    const [currentDay, setCurrentDay] = useState<Date>(new Date());

    // Selected Booking for Drawer
    const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

    // Manual Creation Form Modal State
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createForm, setCreateForm] = useState({
        title: 'Customer Consultation',
        customerName: '',
        customerEmail: '',
        startTime: '',
        endTime: '',
        assignedToId: '',
        status: 'pending'
    });
    const [isCreating, setIsCreating] = useState(false);

    // Availability grid local state
    const [localAvailability, setLocalAvailability] = useState<Array<{ dayOfWeek: number; active: boolean; start: string; end: string }>>([
        { dayOfWeek: 1, active: true, start: '09:00', end: '17:00' },
        { dayOfWeek: 2, active: true, start: '09:00', end: '17:00' },
        { dayOfWeek: 3, active: true, start: '09:00', end: '17:00' },
        { dayOfWeek: 4, active: true, start: '09:00', end: '17:00' },
        { dayOfWeek: 5, active: true, start: '09:00', end: '17:00' },
        { dayOfWeek: 6, active: false, start: '10:00', end: '15:00' },
        { dayOfWeek: 0, active: false, start: '10:00', end: '15:00' },
    ]);

    // Initialize availabilities on load
    useEffect(() => {
        if (chatbot?.id) {
            fetchBookings();
        }
    }, [chatbot?.id, fetchBookings]);

    // Populate local availability state when store changes
    useEffect(() => {
        if (availabilities && availabilities.length > 0) {
            const updated = localAvailability.map(day => {
                const found = availabilities.find(a => a.dayOfWeek === day.dayOfWeek);
                if (found) {
                    return {
                        dayOfWeek: day.dayOfWeek,
                        active: true,
                        start: found.slotStart,
                        end: found.slotEnd
                    };
                }
                return { ...day, active: false };
            });
            setLocalAvailability(updated);
        }
    }, [availabilities]);

    // Format weekday index to text
    const getWeekdayName = (idx: number) => {
        const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return names[idx];
    };

    // Toggle active day in availability settings
    const toggleActiveDay = (idx: number) => {
        setLocalAvailability(prev => prev.map(d => d.dayOfWeek === idx ? { ...d, active: !d.active } : d));
    };

    // Update active day start/end time
    const updateDayTime = (idx: number, field: 'start' | 'end', value: string) => {
        setLocalAvailability(prev => prev.map(d => d.dayOfWeek === idx ? { ...d, [field]: value } : d));
    };

    // Save customized availability schedules
    const handleSaveSchedule = async () => {
        const activeSlots = localAvailability
            .filter(d => d.active)
            .map(d => ({
                dayOfWeek: d.dayOfWeek,
                slotStart: d.start,
                slotEnd: d.end
            }));
        await handleSaveAvailability(activeSlots);
    };

    // Calendar UI helper: Get days for current month grid (6 weeks)
    const getDaysInMonthGrid = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDayIndex = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();
        const prevMonthTotalDays = new Date(year, month, 0).getDate();
        const grid = [];
        
        for (let i = firstDayIndex - 1; i >= 0; i--) {
            grid.push({
                date: new Date(year, month - 1, prevMonthTotalDays - i),
                isCurrentMonth: false,
            });
        }
        
        for (let i = 1; i <= totalDays; i++) {
            grid.push({
                date: new Date(year, month, i),
                isCurrentMonth: true,
            });
        }
        
        const remaining = 42 - grid.length;
        for (let i = 1; i <= remaining; i++) {
            grid.push({
                date: new Date(year, month + 1, i),
                isCurrentMonth: false,
            });
        }
        
        return grid;
    };

    // Calendar UI helper: Get bookings on a specific date
    const getBookingsForDate = (d: Date) => {
        return bookings.filter(b => {
            const bDate = new Date(b.startTime);
            return (
                bDate.getDate() === d.getDate() &&
                bDate.getMonth() === d.getMonth() &&
                bDate.getFullYear() === d.getFullYear()
            );
        });
    };

    const prevMonth = () => {
        setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };

    const monthYearStr = currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

    // Submit manual admin booking
    const handleCreateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);
        try {
            await handleCreateBooking({
                title: createForm.title,
                customerName: createForm.customerName,
                customerEmail: createForm.customerEmail,
                startTime: createForm.startTime,
                endTime: createForm.endTime,
                assignedToId: createForm.assignedToId || null,
                status: createForm.status
            });
            setShowCreateModal(false);
            setCreateForm({
                title: 'Customer Consultation',
                customerName: '',
                customerEmail: '',
                startTime: '',
                endTime: '',
                assignedToId: '',
                status: 'pending'
            });
        } catch (e) {
            console.error(e);
        } finally {
            setIsCreating(false);
        }
    };

    // Deep link redirect to conversation thread
    const jumpToConversation = (convId: string) => {
        if (!convId) return;
        setInboxCurrentConvId(convId);
        setActiveTab('inbox');
        setSelectedBooking(null);
        toast.success("Navigated to live customer chat thread");
    };

    // Status details formatting
    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'confirmed':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900';
            case 'completed':
                return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900';
            case 'cancelled':
                return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900';
            case 'pending':
            default:
                return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900';
        }
    };

    return (
        <div className="flex-1 overflow-hidden flex flex-col bg-muted/10">
            {/* Tab Header Viewport */}
            <div className="border-b bg-card shrink-0 p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
                <div className="space-y-1">
                    <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
                        <CalendarIcon className="text-indigo-600 shrink-0" size={20} /> Booking & Appointments Cockpit
                    </h1>
                    <p className="text-[11px] text-muted-foreground">Manage public visitor consultation schedules and teammate availabilities.</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex bg-muted/60 p-0.5 rounded-xl border shrink-0 text-xs font-semibold">
                        <button
                            onClick={() => setSubTab('appointments')}
                            className={`px-3 py-1.5 rounded-lg transition-all ${
                                subTab === 'appointments' 
                                    ? 'bg-card text-foreground shadow-sm' 
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            Appointments
                        </button>
                        <button
                            onClick={() => setSubTab('availability')}
                            className={`px-3 py-1.5 rounded-lg transition-all ${
                                subTab === 'availability' 
                                    ? 'bg-card text-foreground shadow-sm' 
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            Availability
                        </button>
                    </div>

                    <Button 
                        size="sm" 
                        onClick={() => setShowCreateModal(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-9 rounded-xl shadow-sm px-4 flex items-center gap-1 shrink-0"
                    >
                        <Plus size={14} /> New Appointment
                    </Button>
                </div>
            </div>

            {/* main tab layout workspace */}
            <div className="flex-1 overflow-y-auto min-h-0">
                <AnimatePresence mode="wait">
                    {subTab === 'appointments' ? (
                        <motion.div 
                            key="appointments"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto"
                        >

                            {/* Schedule board or scannable listing */}
                            {loadingBookings ? (
                                <div className="flex flex-col items-center justify-center py-20 bg-card border rounded-2xl gap-3">
                                    <Loader2 className="animate-spin text-indigo-600 h-6 w-6" />
                                    <p className="text-xs text-muted-foreground font-semibold">Synchronizing scheduler cockpit...</p>
                                </div>
                            ) : (
                                /* GORGEOUS CALENDAR VIEW */
                                <div className="bg-card border rounded-3xl p-6 shadow-sm select-none">
                                    {/* Calendar Header with Navigation */}
                                    <div className="flex items-center justify-between mb-6 pb-4 border-b">
                                        <div className="space-y-0.5">
                                            <h3 className="font-black text-sm uppercase tracking-wide text-indigo-600">
                                                {calendarView === 'month' 
                                                    ? monthYearStr 
                                                    : currentDay.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
                                                }
                                            </h3>
                                            <p className="text-[10px] text-muted-foreground">Click an empty slot to schedule manually, or select any booking to review details.</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            {/* View Toggle */}
                                            <div className="flex bg-muted/60 p-0.5 rounded-lg border shrink-0 text-[10px] font-bold">
                                                <button
                                                    onClick={() => setCalendarView('month')}
                                                    className={`px-3 py-1 rounded-md transition-all ${
                                                        calendarView === 'month' 
                                                            ? 'bg-card text-foreground shadow-sm' 
                                                            : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                                >
                                                    Month
                                                </button>
                                                <button
                                                    onClick={() => setCalendarView('day')}
                                                    className={`px-3 py-1 rounded-md transition-all ${
                                                        calendarView === 'day' 
                                                            ? 'bg-card text-foreground shadow-sm' 
                                                            : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                                >
                                                    Day
                                                </button>
                                            </div>

                                            {/* Navigation */}
                                            <div className="flex items-center gap-1.5">
                                                <Button 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => {
                                                        if (calendarView === 'month') {
                                                            setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
                                                        } else {
                                                            setCurrentDay(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 1));
                                                        }
                                                    }}
                                                    className="h-8 px-2.5 rounded-xl hover:bg-muted text-[10px] font-bold"
                                                >
                                                    Prev
                                                </Button>
                                                <Button 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => {
                                                        if (calendarView === 'month') setCurrentMonth(new Date());
                                                        else setCurrentDay(new Date());
                                                    }}
                                                    className="h-8 px-3 rounded-xl hover:bg-muted text-[10px] font-bold"
                                                >
                                                    Today
                                                </Button>
                                                <Button 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => {
                                                        if (calendarView === 'month') {
                                                            setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
                                                        } else {
                                                            setCurrentDay(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 1));
                                                        }
                                                    }}
                                                    className="h-8 px-2.5 rounded-xl hover:bg-muted text-[10px] font-bold"
                                                >
                                                    Next
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {calendarView === 'month' ? (
                                        <>
                                            {/* Weekdays names */}
                                    <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[10px] font-black uppercase tracking-wider text-muted-foreground border-b pb-2">
                                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                            <div key={day} className="py-1">{day}</div>
                                        ))}
                                    </div>
                                    
                                    {/* Days Grid */}
                                    <div className="grid grid-cols-7 gap-2">
                                        {getDaysInMonthGrid(currentMonth).map(({ date, isCurrentMonth }, idx) => {
                                            const dayBookings = getBookingsForDate(date);
                                            const isToday = new Date().toDateString() === date.toDateString();
                                            
                                            return (
                                                <div
                                                    key={idx}
                                                    onClick={() => {
                                                        const dateStr = date.toISOString().split('T')[0];
                                                        setCreateForm({
                                                            title: 'Customer Consultation',
                                                            customerName: '',
                                                            customerEmail: '',
                                                            startTime: `${dateStr}T09:00`,
                                                            endTime: `${dateStr}T10:00`,
                                                            assignedToId: '',
                                                            status: 'pending'
                                                        });
                                                        setShowCreateModal(true);
                                                    }}
                                                    className={`min-h-[60px] sm:min-h-[105px] border rounded-xl sm:rounded-2xl p-1 sm:p-2.5 transition-all cursor-pointer relative group flex flex-col justify-between ${
                                                        isCurrentMonth 
                                                            ? 'bg-card hover:bg-muted/10 border-slate-200' 
                                                            : 'bg-muted/10 text-slate-400 border-dashed border-slate-100 hover:bg-muted/20'
                                                    } ${isToday ? 'ring-2 ring-indigo-500 bg-indigo-50/20' : ''}`}
                                                >
                                                    {/* Day number */}
                                                    <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                                                        <span className={`text-[10px] font-black rounded-full h-5 w-5 flex items-center justify-center ${
                                                            isToday 
                                                                ? 'bg-indigo-600 text-white shadow-sm' 
                                                                : isCurrentMonth ? 'text-slate-800' : 'text-slate-400'
                                                        }`}>
                                                            {date.getDate()}
                                                        </span>
                                                        
                                                        {dayBookings.length > 0 && (
                                                            <span className="text-[8px] bg-slate-100 border text-slate-700 font-extrabold px-1.5 py-0.5 rounded-full hidden sm:inline-block">
                                                                {dayBookings.length}
                                                            </span>
                                                        )}
                                                    </div>
                                                    
                                                    {/* Bookings bullet/pill list (desktop only) */}
                                                    <div className="hidden md:block space-y-1 flex-1 overflow-y-auto max-h-[70px] pr-0.5" onClick={(e) => e.stopPropagation()}>
                                                        {dayBookings.slice(0, 3).map(b => {
                                                            const timeStr = new Date(b.startTime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
                                                            
                                                            return (
                                                                <div
                                                                    key={b.id}
                                                                    onClick={() => setSelectedBooking(b)}
                                                                    className={`p-1 rounded-lg text-[8px] font-bold border transition-all truncate hover:-translate-y-0.5 shadow-sm ${
                                                                        b.status === 'confirmed'
                                                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                                                            : b.status === 'completed'
                                                                                ? 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                                                                                : b.status === 'cancelled'
                                                                                    ? 'bg-rose-50 text-rose-800 border-rose-250 hover:bg-rose-100'
                                                                                    : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                                                                    }`}
                                                                >
                                                                    <span className="opacity-80 pr-1">{timeStr}</span>
                                                                    <span>{b.customerName || b.title}</span>
                                                                </div>
                                                            );
                                                        })}
                                                        
                                                        {dayBookings.length > 3 && (
                                                            <div className="text-[7px] font-bold text-center text-muted-foreground bg-muted py-0.5 rounded">
                                                                + {dayBookings.length - 3} more
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Mobile dot indicator */}
                                                    <div className="flex md:hidden items-center justify-center gap-0.5 mt-1 overflow-hidden h-1.5 w-full">
                                                        {dayBookings.slice(0, 3).map(b => (
                                                            <span 
                                                                key={b.id} 
                                                                className={`w-1 h-1 rounded-full shrink-0 ${
                                                                    b.status === 'confirmed'
                                                                        ? 'bg-emerald-550 bg-emerald-500'
                                                                        : b.status === 'cancelled'
                                                                            ? 'bg-rose-550 bg-rose-500'
                                                                            : 'bg-indigo-550 bg-indigo-500'
                                                                }`} 
                                                            />
                                                        ))}
                                                        {dayBookings.length > 3 && (
                                                            <span className="w-1 h-1 rounded-full bg-slate-400 shrink-0" />
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    </>
                                ) : (
                                    /* Daily View Grid */
                                    <div className="flex flex-col border rounded-2xl overflow-hidden bg-card mt-2">
                                        {Array.from({ length: 24 }).map((_, hour) => {
                                            const hourBookings = getBookingsForDate(currentDay).filter(b => {
                                                const d = new Date(b.startTime);
                                                return d.getHours() === hour;
                                            });
                                            const timeLabel = new Date(0, 0, 0, hour).toLocaleTimeString(undefined, { hour: 'numeric', hour12: true });

                                            return (
                                                <div key={hour} className="flex border-b last:border-0 min-h-[80px] group">
                                                    <div className="w-20 shrink-0 border-r p-3 text-right bg-muted/10">
                                                        <span className="text-[10px] font-bold text-muted-foreground">{timeLabel}</span>
                                                    </div>
                                                    <div 
                                                        className="flex-1 p-2 relative hover:bg-muted/5 transition-colors cursor-pointer"
                                                        onClick={() => {
                                                            const dateStr = currentDay.toISOString().split('T')[0];
                                                            const hourStr = hour.toString().padStart(2, '0');
                                                            setCreateForm({
                                                                title: 'Customer Consultation',
                                                                customerName: '',
                                                                customerEmail: '',
                                                                startTime: `${dateStr}T${hourStr}:00`,
                                                                endTime: `${dateStr}T${(hour + 1).toString().padStart(2, '0')}:00`,
                                                                assignedToId: '',
                                                                status: 'pending'
                                                            });
                                                            setShowCreateModal(true);
                                                        }}
                                                    >
                                                        {hourBookings.length > 0 && (
                                                            <div className="absolute inset-1 flex flex-col gap-1 overflow-y-auto" onClick={e => e.stopPropagation()}>
                                                                {hourBookings.map(b => {
                                                                    const startStr = new Date(b.startTime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
                                                                    const endStr = new Date(b.endTime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
                                                                    return (
                                                                        <div
                                                                            key={b.id}
                                                                            onClick={() => setSelectedBooking(b)}
                                                                            className={`px-3 py-1.5 rounded-xl border shadow-sm cursor-pointer transition-all hover:-translate-y-0.5 ${
                                                                                b.status === 'confirmed'
                                                                                    ? 'bg-emerald-50/80 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                                                                    : b.status === 'completed'
                                                                                        ? 'bg-slate-100/80 text-slate-700 border-slate-200 hover:bg-slate-200'
                                                                                        : b.status === 'cancelled'
                                                                                            ? 'bg-rose-50/80 text-rose-800 border-rose-250 hover:bg-rose-100'
                                                                                            : 'bg-indigo-50/80 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                                                                            }`}
                                                                        >
                                                                            <div className="flex items-center justify-between">
                                                                                <span className="text-[10px] font-black">{b.title}</span>
                                                                                <span className="text-[9px] font-bold opacity-70">{startStr} - {endStr}</span>
                                                                            </div>
                                                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5 text-[9px] font-medium opacity-90">
                                                                                <span className="truncate max-w-[120px]">👤 {b.customerName}</span>
                                                                                {b.assignedToId && <span className="truncate text-indigo-600">🧑‍💼 Assigned</span>}
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div 
                            key="availability"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="p-6 space-y-6 max-w-4xl select-none animate-fade-in"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                                {/* LEFT PANEL: Teammate availability grids (12 cols) */}
                                <div className="md:col-span-12 space-y-6">
                                    <Card className="bg-card border shadow-sm rounded-2xl overflow-hidden p-6">
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-3 border-b pb-4">
                                                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                                                    <Clock size={16} strokeWidth={2.5} />
                                                </div>
                                                <div>
                                                    <h3 className="font-extrabold text-sm text-foreground">Weekly Slots Customizer</h3>
                                                    <p className="text-[10px] text-muted-foreground">Configure active booking schedules for your organization seat</p>
                                                </div>
                                            </div>

                                            {/* Weekday list availability */}
                                            <div className="space-y-3.5">
                                                {localAvailability.map(day => (
                                                    <div 
                                                        key={day.dayOfWeek}
                                                        className={`p-3 border rounded-xl flex items-center justify-between gap-4 text-xs font-semibold transition-all ${
                                                            day.active 
                                                                ? 'border-indigo-200 bg-indigo-50/20 shadow-sm' 
                                                                : 'border-slate-100 bg-muted/10 opacity-70'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-3 shrink-0">
                                                            <button
                                                                onClick={() => toggleActiveDay(day.dayOfWeek)}
                                                                className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                                                                    day.active 
                                                                        ? 'bg-indigo-600 border-indigo-650 text-white' 
                                                                        : 'border-slate-350 bg-card hover:bg-muted'
                                                                }`}
                                                            >
                                                                {day.active && <Check size={11} strokeWidth={3} />}
                                                            </button>
                                                            <span className="font-extrabold text-slate-800 w-24">
                                                                {getWeekdayName(day.dayOfWeek)}
                                                            </span>
                                                        </div>

                                                        {day.active ? (
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                <input
                                                                    type="text"
                                                                    value={day.start}
                                                                    onChange={e => updateDayTime(day.dayOfWeek, 'start', e.target.value)}
                                                                    placeholder="09:00"
                                                                    className="w-16 h-8 text-center text-[10px] font-bold border rounded-lg bg-card focus:border-indigo-500 outline-none"
                                                                />
                                                                <span className="text-[10px] font-bold text-muted-foreground">to</span>
                                                                <input
                                                                    type="text"
                                                                    value={day.end}
                                                                    onChange={e => updateDayTime(day.dayOfWeek, 'end', e.target.value)}
                                                                    placeholder="17:00"
                                                                    className="w-16 h-8 text-center text-[10px] font-bold border rounded-lg bg-card focus:border-indigo-500 outline-none"
                                                                />
                                                            </div>
                                                        ) : (
                                                            <span className="text-[10px] font-bold text-slate-400 italic">Unavailable block</span>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="flex justify-end pt-2 border-t">
                                                <Button 
                                                    onClick={handleSaveSchedule}
                                                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-10 rounded-full px-5 shadow-sm"
                                                >
                                                    Save Availability Settings
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* DETAIL SLIDING DRAWER DIALOG */}
            <AnimatePresence>
                {selectedBooking && (
                    <div className="fixed inset-0 z-40 flex justify-end">
                        {/* Overlay */}
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedBooking(null)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />

                        {/* Drawer body */}
                        <motion.div 
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="w-full sm:w-96 bg-card border-l h-full relative z-10 p-6 flex flex-col justify-between shadow-2xl select-none"
                        >
                            <div className="space-y-6">
                                <div className="flex items-center justify-between border-b pb-4">
                                    <div className="space-y-1">
                                        <h3 className="font-extrabold text-sm text-foreground">Appointment Review</h3>
                                        <p className="text-[10px] text-muted-foreground">ID: {selectedBooking.id.slice(0, 8)}...</p>
                                    </div>
                                    <button 
                                        onClick={() => setSelectedBooking(null)}
                                        className="h-7 w-7 rounded-lg border hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center"
                                    >
                                        <ChevronRight size={14} />
                                    </button>
                                </div>

                                <div className="space-y-5 text-xs font-semibold">
                                    {/* Slot titles */}
                                    <div className="space-y-1 bg-muted/20 p-3 rounded-xl border">
                                        <Label className="text-[9px] uppercase font-black text-muted-foreground">Booking Title</Label>
                                        <p className="text-slate-800 font-extrabold text-sm">{selectedBooking.title}</p>
                                    </div>

                                    {/* Date and duration */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <Label className="text-[9px] uppercase font-black text-muted-foreground">Date</Label>
                                            <p className="text-slate-800 font-extrabold">{new Date(selectedBooking.startTime).toLocaleDateString()}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-[9px] uppercase font-black text-muted-foreground">Time Interval</Label>
                                            <p className="text-slate-800 font-extrabold">
                                                {new Date(selectedBooking.startTime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} - {new Date(selectedBooking.endTime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Customer profile */}
                                    {selectedBooking.status !== 'google_busy' && (
                                        <div className="space-y-3.5 border-t pt-4">
                                            <Label className="text-[9px] uppercase font-black text-muted-foreground tracking-wider block">Customer Details</Label>
                                            <div className="space-y-2 bg-muted/10 p-3 rounded-xl border">
                                                <div className="flex items-center gap-2">
                                                    <User size={13} className="text-muted-foreground" />
                                                    <span className="text-slate-700 font-bold">{selectedBooking.customerName}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-slate-500">
                                                    <Mail size={13} className="text-muted-foreground" />
                                                    <span>{selectedBooking.customerEmail}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Operations controls */}
                                    {selectedBooking.status !== 'google_busy' && (
                                        <div className="space-y-4 border-t pt-4">
                                            <div className="space-y-1.5">
                                                <Label className="text-[9px] uppercase font-black text-muted-foreground">Update Status</Label>
                                                <div className="flex flex-wrap gap-1">
                                                    {['pending', 'confirmed', 'completed', 'cancelled'].map(st => (
                                                        <button
                                                            key={st}
                                                            onClick={async () => {
                                                                await handleUpdateBooking(selectedBooking.id, { status: st });
                                                                setSelectedBooking((prev: any) => ({ ...prev, status: st }));
                                                                toast.success(`Booking status set to ${st}!`);
                                                            }}
                                                            className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase border transition-all ${
                                                                selectedBooking.status === st
                                                                    ? 'bg-indigo-600 text-white border-indigo-650 shadow-sm'
                                                                    : 'bg-muted hover:bg-slate-200 text-slate-600 border-slate-200'
                                                            }`}
                                                        >
                                                            {st}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label className="text-[9px] uppercase font-black text-muted-foreground">Assign Operator</Label>
                                                <select
                                                    value={selectedBooking.assignedToId || ''}
                                                    onChange={async (e) => {
                                                        const userVal = e.target.value || null;
                                                        await handleUpdateBooking(selectedBooking.id, { assignedToId: userVal });
                                                        setSelectedBooking((prev: any) => ({ ...prev, assignedToId: userVal }));
                                                        toast.success("Teammate assigned successfully!");
                                                    }}
                                                    className="block w-full text-[10px] font-bold border-slate-250 bg-muted/20 hover:bg-muted/40 rounded-xl h-8 px-2.5 outline-none border"
                                                >
                                                    <option value="">UNASSIGNED</option>
                                                    {orgMembers.map(m => (
                                                        <option key={m.userId} value={m.userId}>
                                                            {m.user?.name || m.user?.email}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    )}

                                    {/* Conversation redirect linkage */}
                                    {selectedBooking.conversationId && (
                                        <div className="border-t pt-4 space-y-2">
                                            <Label className="text-[9px] uppercase font-black text-muted-foreground block">Workspace Link</Label>
                                            <Button
                                                onClick={() => jumpToConversation(selectedBooking.conversationId)}
                                                className="w-full h-10 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl shadow-sm border border-indigo-100 flex items-center justify-center gap-1.5 transition-all duration-200"
                                            >
                                                <MessageSquare size={13} /> View Support Conversation Thread
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="border-t pt-4">
                                <Button 
                                    onClick={async () => {
                                        await handleDeleteBooking(selectedBooking.id);
                                        setSelectedBooking(null);
                                    }}
                                    className="w-full h-10 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 border border-rose-100 font-bold text-xs rounded-full flex items-center justify-center gap-1.5 transition-colors"
                                >
                                    <Trash2 size={13} /> Delete Booking Record
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* MANUAL CREATE OVERLAY FORM MODAL */}
            <AnimatePresence>
                {showCreateModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        {/* Background Overlay */}
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowCreateModal(false)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />

                        {/* Modal Container */}
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-card rounded-[2rem] border shadow-2xl overflow-hidden max-w-md w-full p-6 md:p-8 z-10 relative select-none text-foreground"
                        >
                            <div className="flex items-center gap-3 border-b pb-4 mb-6">
                                <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
                                    <CalendarIcon size={18} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h3 className="font-extrabold text-sm text-foreground">Schedule Manual Appointment</h3>
                                    <p className="text-[10px] text-muted-foreground">Book slots manually for customer requests</p>
                                </div>
                            </div>

                            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs font-semibold">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] font-bold text-slate-500 uppercase">Consultation Title</Label>
                                    <Input 
                                        value={createForm.title}
                                        onChange={e => setCreateForm(prev => ({ ...prev, title: e.target.value }))}
                                        className="h-10 text-xs border bg-background rounded-xl"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] font-bold text-slate-500 uppercase">Customer Name</Label>
                                        <Input 
                                            value={createForm.customerName}
                                            onChange={e => setCreateForm(prev => ({ ...prev, customerName: e.target.value }))}
                                            placeholder="e.g. Charlie"
                                            className="h-10 text-xs border bg-background rounded-xl"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] font-bold text-slate-500 uppercase">Customer Email</Label>
                                        <Input 
                                            type="email"
                                            value={createForm.customerEmail}
                                            onChange={e => setCreateForm(prev => ({ ...prev, customerEmail: e.target.value }))}
                                            placeholder="e.g. charlie@email.com"
                                            className="h-10 text-xs border bg-background rounded-xl"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] font-bold text-slate-500 uppercase">Start Date & Time</Label>
                                        <Input 
                                            type="datetime-local"
                                            value={createForm.startTime}
                                            onChange={e => setCreateForm(prev => ({ ...prev, startTime: e.target.value }))}
                                            className="h-10 text-xs border bg-background rounded-xl font-medium"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] font-bold text-slate-500 uppercase">End Date & Time</Label>
                                        <Input 
                                            type="datetime-local"
                                            value={createForm.endTime}
                                            onChange={e => setCreateForm(prev => ({ ...prev, endTime: e.target.value }))}
                                            className="h-10 text-xs border bg-background rounded-xl font-medium"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] font-bold text-slate-500 uppercase">Assign Operator</Label>
                                        <select
                                            value={createForm.assignedToId}
                                            onChange={e => setCreateForm(prev => ({ ...prev, assignedToId: e.target.value }))}
                                            className="block w-full text-[11px] font-bold border bg-background rounded-xl h-10 px-2.5 outline-none"
                                        >
                                            <option value="">Owner (Default)</option>
                                            {orgMembers.map(m => (
                                                <option key={m.userId} value={m.userId}>
                                                    {m.user?.name || m.user?.email}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] font-bold text-slate-500 uppercase">Status</Label>
                                        <select
                                            value={createForm.status}
                                            onChange={e => setCreateForm(prev => ({ ...prev, status: e.target.value }))}
                                            className="block w-full text-[11px] font-bold border bg-background rounded-xl h-10 px-2.5 outline-none"
                                        >
                                            <option value="pending">PENDING</option>
                                            <option value="confirmed">CONFIRMED</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-4">
                                    <Button 
                                        type="button" 
                                        variant="outline"
                                        onClick={() => setShowCreateModal(false)}
                                        className="h-10 border text-slate-600 rounded-full font-bold text-xs shadow-sm hover:bg-slate-50"
                                    >
                                        Cancel
                                    </Button>
                                    <Button 
                                        type="submit" 
                                        disabled={isCreating}
                                        className="h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-full shadow-sm hover:-translate-y-0.5 transition-all duration-200"
                                    >
                                        {isCreating ? <Loader2 size={12} className="animate-spin mr-1" /> : null} Save Booking
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
