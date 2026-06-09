"use client";
import React, { useEffect, useState } from 'react';
import { 
    Users, UserPlus, Crown, 
    CreditCard, Copy, Check, Loader2,
    CheckCircle2, AlertCircle, Share2, Plus, Trash2,
    Pencil, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { PricingModal } from '@/components/common/PricingModal';
import { useInboxStore } from './inboxStore';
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
} from "@/components/ui/alert-dialog";

export default function OrganizationTab() {
    const {
        chatbot,
        orgMembers,
        loadingOrgs,
        createOrgName,
        setCreateOrgName,
        joinOrgCode,
        setJoinOrgCode,
        creatingOrg,
        joiningOrg,
        orgError,
        handleCreateOrganization,
        handleJoinOrganization,
        handleDeleteOrganization,
        fetchOrgsData,
        handleUpdateOrganizationName,
        handleMockInviteMember,
        session
    } = useInboxStore();

    const [copied, setCopied] = useState(false);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [isEditingName, setIsEditingName] = useState(false);
    const [editNameValue, setEditNameValue] = useState('');
    const [savingName, setSavingName] = useState(false);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviting, setInviting] = useState(false);

    useEffect(() => {
        if (chatbot?.id) {
            fetchOrgsData();
        }
    }, [chatbot?.id, chatbot?.organizationId, fetchOrgsData]);

    const handleCopyCode = () => {
        if (chatbot?.organization?.inviteCode) {
            navigator.clipboard.writeText(window.location.origin + "/org/join/" + chatbot.organization.inviteCode);
            setCopied(true);
            toast.success("Invite code copied to clipboard!");
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const currentMember = orgMembers.find(m => m.user?.id === session?.user?.id);
    const isOwnerOrAdmin = currentMember ? (currentMember.role === 'owner' || currentMember.role === 'admin') : (chatbot?.userId === session?.user?.id);

    const handleSaveName = async () => {
        if (!editNameValue.trim() || !chatbot?.organizationId) return;
        setSavingName(true);
        try {
            await handleUpdateOrganizationName(chatbot.organizationId, editNameValue.trim());
            setIsEditingName(false);
        } catch (e) {
            console.error(e);
        } finally {
            setSavingName(false);
        }
    };

    const handleSendInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inviteEmail.trim() || !chatbot?.organizationId) return;
        setInviting(true);
        try {
            await handleMockInviteMember(chatbot.organizationId, inviteEmail.trim());
            setShowInviteModal(false);
            setInviteEmail('');
        } catch (e) {
            console.error(e);
        } finally {
            setInviting(false);
        }
    };

    return (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-muted/10 text-foreground selection:bg-indigo-500 selection:text-white">
            <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight mb-1 flex items-center gap-2">
                            <Users className="text-emerald-500 shrink-0" strokeWidth={2} /> Manage Organization
                        </h1>
                        <p className="text-xs text-muted-foreground">Manage registered agents, fetch team invite codes, and review your subscription billing.</p>
                    </div>
                </div>

                {orgError && (
                    <div className="p-3 bg-red-50 border border-red-200 dark:bg-red-950/20 dark:border-red-900 rounded-lg flex items-center gap-2 text-xs text-red-700 dark:text-red-400 font-semibold shadow-sm">
                        <AlertCircle size={16} className="text-red-500" />
                        <span>{orgError}</span>
                    </div>
                )}

                {/* NO ORGANIZATION SCENARIO: Setup Workspace Card */}
                {!chatbot?.organizationId ? (
                    <div className="space-y-6">
                        <Card className="bg-card border shadow-sm rounded-xl p-6 text-center max-w-2xl mx-auto">
                            <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center mx-auto mb-4 border border-indigo-100">
                                <Users size={22} className="text-indigo-600" />
                            </div>
                            <h2 className="text-base font-bold text-foreground mb-1">Unlock Multi-Agent Team Collaboration</h2>
                            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                                Share conversation inboxes, invite team members, assign chats to specific agents, and centralize customer operations.
                            </p>
                        </Card>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                            {/* Create Organization */}
                            <Card className="bg-card border shadow-sm rounded-xl overflow-hidden p-6">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 border-b pb-3">
                                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                                            <Plus size={16} strokeWidth={2.5} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-sm text-foreground">Create Support Team</h3>
                                            <p className="text-[10px] text-muted-foreground">Initialize a new team tenant workspace</p>
                                        </div>
                                    </div>
                                    <form onSubmit={handleCreateOrganization} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="create-org-name" className="text-xs">
                                                Team / Company Name
                                            </Label>
                                            <Input 
                                                id="create-org-name"
                                                value={createOrgName}
                                                onChange={e => setCreateOrgName(e.target.value)}
                                                placeholder="e.g. Acme Corp Success"
                                                className="text-xs h-10 border-indigo-100 bg-background focus-visible:ring-indigo-500 rounded-xl"
                                                disabled={creatingOrg}
                                            />
                                        </div>
                                        <Button type="submit" disabled={creatingOrg || !createOrgName.trim()} className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold text-xs shadow-sm transition-all duration-200">
                                            {creatingOrg ? <Loader2 size={14} className="mr-1 animate-spin" /> : null} Create & Link Team
                                        </Button>
                                    </form>
                                </div>
                            </Card>

                            {/* Join Organization */}
                            <Card className="bg-card border shadow-sm rounded-xl overflow-hidden p-6">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 border-b pb-3">
                                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                                            <UserPlus size={16} strokeWidth={2.5} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-sm text-foreground">Join Existing Workspace</h3>
                                            <p className="text-[10px] text-muted-foreground">Collaborate with an active teammate</p>
                                        </div>
                                    </div>
                                    <form onSubmit={handleJoinOrganization} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="join-org-code" className="text-xs">
                                                Invite Code
                                            </Label>
                                            <Input 
                                                id="join-org-code"
                                                value={joinOrgCode}
                                                onChange={e => setJoinOrgCode(e.target.value)}
                                                placeholder="e.g. XYZA12"
                                                className="text-xs font-mono uppercase tracking-wider text-center h-10 border-indigo-100 bg-background focus-visible:ring-indigo-500 rounded-xl"
                                                maxLength={6}
                                                disabled={joiningOrg}
                                            />
                                        </div>
                                        <Button type="submit" disabled={joiningOrg || !joinOrgCode.trim()} className="w-full h-10 bg-slate-800 hover:bg-slate-900 text-white rounded-full font-bold text-xs shadow-sm transition-all duration-200">
                                            {joiningOrg ? <Loader2 size={14} className="mr-1 animate-spin" /> : null} Join & Link Workspace
                                        </Button>
                                    </form>
                                </div>
                            </Card>
                        </div>
                    </div>
                ) : (
                    /* ORGANIZATION CONFIGURED: Directory and Billing View */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        
                        {/* LEFT COLUMN: Team Roster Directory (7 cols) */}
                        <div className="lg:col-span-7 space-y-6">
                            <Card className="bg-card border shadow-sm rounded-xl overflow-hidden p-6">
                                <div className="space-y-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                                                <Users size={18} strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                {isEditingName ? (
                                                    <div className="flex items-center gap-1.5 mt-0.5">
                                                        <Input
                                                            value={editNameValue}
                                                            onChange={(e) => setEditNameValue(e.target.value)}
                                                            className="h-8 text-xs font-bold w-48 border-indigo-100 bg-background focus-visible:ring-indigo-500 rounded-lg"
                                                            disabled={savingName}
                                                            autoFocus
                                                        />
                                                        <Button
                                                            size="sm"
                                                            onClick={handleSaveName}
                                                            disabled={savingName || !editNameValue.trim()}
                                                            className="h-8 w-8 p-0 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                                                        >
                                                            {savingName ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() => setIsEditingName(false)}
                                                            disabled={savingName}
                                                            className="h-8 w-8 p-0 rounded-lg hover:bg-muted text-muted-foreground"
                                                        >
                                                            <X size={12} />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1.5 group">
                                                        <h3 className="font-extrabold text-sm text-foreground">{chatbot.organization?.name || 'Workspace Team'}</h3>
                                                        {isOwnerOrAdmin && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setEditNameValue(chatbot.organization?.name || '');
                                                                    setIsEditingName(true);
                                                                }}
                                                                className="h-6 w-6 p-0 rounded-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                                                            >
                                                                <Pencil size={11} className="text-muted-foreground hover:text-indigo-600 animate-fade-in" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                )}
                                                <p className="text-[10px] text-muted-foreground">Agent Roster Directory</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            {/* Invite Teammate Button */}
                                            <Button
                                                onClick={() => {
                                                    setInviteEmail('');
                                                    setShowInviteModal(true);
                                                }}
                                                className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm px-4"
                                            >
                                                <UserPlus size={14} className="mr-1.5" /> Invite Teammate
                                            </Button>

                                            {/* Secret invite code box */}
                                            <div className="flex items-center bg-muted/30 border rounded-xl px-3 py-1.5 justify-between gap-3 shrink-0">
                                                <div className="min-w-0">
                                                    <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-0.5">Invite Code</p>
                                                    <p className="font-mono text-xs font-bold text-indigo-600 tracking-wider leading-none">
                                                        {chatbot.organization?.inviteCode || 'N/A'}
                                                    </p>
                                                </div>
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    onClick={handleCopyCode}
                                                    className="h-7 w-7 rounded-lg p-0 hover:bg-muted text-muted-foreground hover:text-indigo-600"
                                                >
                                                    {copied ? <Check size={12} className="text-indigo-600" /> : <Copy size={12} />}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Members roster */}
                                    <div className="space-y-4">
                                        {loadingOrgs ? (
                                            <div className="flex justify-center py-8">
                                                <Loader2 className="animate-spin text-indigo-600 h-5 w-5" />
                                            </div>
                                        ) : orgMembers.length === 0 ? (
                                            <p className="text-xs text-muted-foreground italic">No teammates found.</p>
                                        ) : (
                                            <div className="divide-y divide-border">
                                                {orgMembers.map(member => (
                                                    <div key={member.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0 text-xs">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center font-black text-indigo-600 border border-indigo-100">
                                                                {(member.user?.name || member.user?.email || 'A')[0].toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <h4 className="font-extrabold text-foreground">
                                                                    {member.user?.name || 'Active Support Agent'}
                                                                </h4>
                                                                <p className="text-[10px] text-muted-foreground">{member.user?.email}</p>
                                                            </div>
                                                        </div>
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide uppercase ${
                                                            member.role === 'owner' 
                                                                ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                                                                : member.role === 'admin' 
                                                                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' 
                                                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        }`}>
                                                            {member.role}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Invite member action bar */}
                                    <div className="p-3 bg-muted/20 rounded-xl border flex items-center justify-between gap-4 text-xs font-semibold">
                                        <span className="text-muted-foreground text-[10px] leading-relaxed">
                                            Invite support agents by sharing your unique organization invitation code.
                                        </span>
                                        <Button onClick={handleCopyCode} className="h-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3.5 rounded-full shadow-sm flex items-center gap-1">
                                            <Share2 size={10} /> Copy Invite
                                        </Button>
                                    </div>
                                </div>
                            </Card>

                            {/* DANGER ZONE */}
                            <Card className="bg-card border-rose-200 shadow-sm rounded-xl overflow-hidden p-6 mt-6">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 border-b border-rose-100 pb-4">
                                        <div className="p-2 bg-rose-50 rounded-lg text-rose-600 border border-rose-100">
                                            <AlertCircle size={18} strokeWidth={2.5} />
                                        </div>
                                        <div>
                                            <h3 className="font-extrabold text-sm text-rose-700">Danger Zone</h3>
                                            <p className="text-[10px] text-rose-600/70">Irreversible organization actions</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <h4 className="text-xs font-bold text-foreground">Delete Organization</h4>
                                            <p className="text-[10px] text-muted-foreground max-w-sm">
                                                Permanently delete this organization, remove all members, and unlink all associated chatbots. This action cannot be undone.
                                            </p>
                                        </div>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button 
                                                    variant="destructive" 
                                                    className="h-9 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm px-4"
                                                >
                                                    <Trash2 size={14} className="mr-1.5" /> Delete
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent className="rounded-[2rem] border shadow-2xl p-6 sm:max-w-md gap-6">
                                                <AlertDialogHeader>
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <div className="p-2 bg-rose-50 rounded-xl text-rose-600 border border-rose-100">
                                                            <AlertCircle size={18} strokeWidth={2.5} />
                                                        </div>
                                                        <AlertDialogTitle className="text-sm font-extrabold text-foreground">
                                                            Delete Organization
                                                        </AlertDialogTitle>
                                                    </div>
                                                    <AlertDialogDescription className="text-xs font-medium text-muted-foreground leading-relaxed">
                                                        Are you absolutely sure you want to delete this organization? This action cannot be undone. 
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter className="sm:justify-end gap-2">
                                                    <AlertDialogCancel className="h-9 rounded-xl text-xs font-bold border-slate-200 hover:bg-slate-50">
                                                        Cancel
                                                    </AlertDialogCancel>
                                                    <AlertDialogAction 
                                                        onClick={async () => {
                                                            await handleDeleteOrganization(chatbot.organizationId);
                                                        }}
                                                        className="h-9 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm"
                                                    >
                                                        Yes, delete organization
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* RIGHT COLUMN: Team Billing & Subscription Card (5 cols) */}
                        <div className="lg:col-span-5 space-y-6">
                            <Card className="bg-card border shadow-sm rounded-xl overflow-hidden p-6">
                                <div className="space-y-6">
                                    <div className="flex items-center gap-3 border-b pb-4 justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                                                <CreditCard size={18} strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <h3 className="font-extrabold text-sm text-foreground">Billing & Pricing</h3>
                                                <p className="text-[10px] text-muted-foreground">Usage & Subscriptions</p>
                                            </div>
                                        </div>

                                        <span className="text-[9px] font-extrabold tracking-wide uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 shrink-0">
                                            <Crown size={9} strokeWidth={3} className="text-emerald-500 animate-pulse" /> Pro
                                        </span>
                                    </div>

                                    {/* Usage meter matching payments.md */}
                                    <div className="space-y-2.5 bg-muted/20 p-4 rounded-xl border">
                                        <div className="flex justify-between items-baseline text-xs font-bold text-muted-foreground">
                                            <span>Allowance Usage</span>
                                            <span className="text-indigo-600 font-extrabold">{(chatbot?.messageUsage || 0).toLocaleString()} / 3,000 <span className="text-[10px] text-muted-foreground font-bold">Msg</span></span>
                                        </div>
                                        <div className="w-full bg-slate-200 rounded-full h-2">
                                            <div 
                                                className="bg-indigo-600 h-2 rounded-full transition-all duration-500" 
                                                style={{ width: `${Math.min(100, ((chatbot?.messageUsage || 0) / 3000) * 100)}%` }}
                                            />
                                        </div>
                                        <p className="text-[9px] text-muted-foreground font-medium leading-normal pt-1">
                                            AI message count resets in 12 days. Only model answers from RAG layers count toward the limit; human support handoffs are free.
                                        </p>
                                    </div>

                                    {/* Pricing plan summary details */}
                                    <div className="space-y-3 font-medium">
                                        <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest pl-1">Plan Features</p>
                                        <div className="space-y-2.5 text-xs text-muted-foreground">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>3,000 AI messages / month</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>Up to 20 documents</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>Full conversational handoff inbox</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>Ticket Management System</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>Interactive Booking Calendar</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>White-labeled (branding removed)</span>
                                            </div>
                                        </div>
                                    </div>
                                        <Button 
                                            onClick={() => setShowUpgradeModal(true)}
                                            className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-full shadow-sm hover:-translate-y-0.5 transition-all duration-200"
                                        >
                                            Upgrade Plan
                                        </Button>
                                </div>
                            </Card>
                        </div>
                    </div>
                )}
            </div>

            <PricingModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />

            {showInviteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                    <Card className="w-full max-w-md bg-card border shadow-2xl rounded-2xl p-6 relative animate-scale-in">
                        <button 
                            onClick={() => setShowInviteModal(false)}
                            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <X size={16} />
                        </button>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                                <UserPlus size={18} strokeWidth={2.5} />
                            </div>
                            <div>
                                <h3 className="font-extrabold text-sm text-foreground">Invite Teammate</h3>
                                <p className="text-[10px] text-muted-foreground">Simulate sending an invitation email to a support agent</p>
                            </div>
                        </div>
                        
                        <form onSubmit={handleSendInvite} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="invite-email" className="text-xs">
                                    Email Address
                                </Label>
                                <Input 
                                    id="invite-email"
                                    type="email"
                                    value={inviteEmail}
                                    onChange={e => setInviteEmail(e.target.value)}
                                    placeholder="agent@company.com"
                                    className="text-xs h-10 border-indigo-100 bg-background focus-visible:ring-indigo-500 rounded-xl"
                                    required
                                    disabled={inviting}
                                />
                            </div>
                            <div className="flex items-center justify-end gap-2 pt-2">
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    onClick={() => setShowInviteModal(false)}
                                    disabled={inviting}
                                    className="h-10 text-xs font-bold rounded-xl"
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    disabled={inviting || !inviteEmail.trim()}
                                    className="h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold text-xs shadow-sm transition-all duration-200 px-6"
                                >
                                    {inviting ? <Loader2 size={14} className="mr-1.5 animate-spin" /> : null} Send Mock Invite
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
