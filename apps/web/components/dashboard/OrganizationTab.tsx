"use client";
import React, { useEffect, useState } from 'react';
import { 
    Users, 
    AlertCircle, 
    Plus, 
    UserPlus, 
    Loader2, 
    CheckCircle2, 
    CreditCard, 
    Share2, 
    Crown, 
    Copy,
    Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

import { useInboxStore } from './inboxStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function OrganizationTab() {
    const {
        chatbot,
        organizations,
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
        fetchOrgsData
    } = useInboxStore();

    const [copied, setCopied] = useState(false);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);

    useEffect(() => {
        if (chatbot?.id) {
            fetchOrgsData();
        }
    }, [chatbot?.id, chatbot?.organizationId, fetchOrgsData]);

    const handleCopyCode = () => {
        if (chatbot?.organization?.inviteCode) {
            navigator.clipboard.writeText(chatbot.organization.inviteCode);
            setCopied(true);
            toast.success("Invite code copied to clipboard!");
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-muted/10 text-foreground selection:bg-indigo-500 selection:text-white">
            <div className="max-w-7xl space-y-6 animate-fade-in">
                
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
                                                <h3 className="font-extrabold text-sm text-foreground">{chatbot.organization?.name || 'Workspace Team'}</h3>
                                                <p className="text-[10px] text-muted-foreground">Agent Roster Directory</p>
                                            </div>
                                        </div>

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
                                            <span className="text-indigo-600 font-extrabold">1,248 / 3,000 <span className="text-[10px] text-muted-foreground font-bold">Msg</span></span>
                                        </div>
                                        <div className="w-full bg-slate-200 rounded-full h-2">
                                            <div 
                                                className="bg-indigo-600 h-2 rounded-full transition-all duration-500" 
                                                style={{ width: '41.6%' }}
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
                                                <span>Up to 5 active chatbots (1 linked)</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>3,000 AI messages / month</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>Up to 20 documents per chatbot</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>Full conversational handoff inbox</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                                                <span>White-labeled (branding removed)</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 border-t pt-4">
                                        <Button 
                                            onClick={() => setShowUpgradeModal(true)}
                                            className="h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-full shadow-sm hover:-translate-y-0.5 transition-all duration-200"
                                        >
                                            Upgrade Plan
                                        </Button>
                                        <Button 
                                            variant="outline" 
                                            className="h-10 border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs rounded-full transition-colors"
                                        >
                                            Portal Setup
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                )}
            </div>

            {/* UPGRADE TIERS PRICING MODAL */}
            <AnimatePresence>
                {showUpgradeModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        {/* Background Overlay */}
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowUpgradeModal(false)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />

                        {/* Modal Container */}
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-card rounded-[2rem] border shadow-2xl overflow-hidden max-w-3xl w-full p-6 md:p-8 z-10 relative text-foreground"
                        >
                            <button 
                                onClick={() => setShowUpgradeModal(false)}
                                className="absolute right-5 top-5 w-8 h-8 rounded-full bg-background border flex items-center justify-center text-muted-foreground hover:text-foreground shadow-sm"
                            >
                                <X size={14} />
                            </button>

                            <div className="text-center mb-8">
                                <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-indigo-600 mb-1">PRICING TIERS</div>
                                <h3 className="text-xl font-black text-foreground">Scale RAGChat with your Support Volume</h3>
                                <p className="text-xs text-muted-foreground mt-1">Upgrade your company allowance. Select a tier tailored to your inbox.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                                {/* Free plan card */}
                                <Card className="bg-card border rounded-2xl flex flex-col justify-between p-5 relative">
                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="font-extrabold text-xs text-muted-foreground uppercase tracking-wider">Free</h4>
                                            <div className="flex items-baseline mt-1.5">
                                                <span className="text-2xl font-black text-foreground">$0</span>
                                                <span className="text-[10px] text-muted-foreground font-bold ml-1">/ month</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2 border-t pt-3 text-[10px] text-muted-foreground font-medium">
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 1 Chatbot</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 200 Msg allowance / mo</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 2 documents limit</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 1 seat member</div>
                                        </div>
                                    </div>
                                    <Button disabled className="w-full mt-6 h-8 text-[10px] font-bold rounded-full bg-muted border text-muted-foreground">
                                        Current Plan
                                    </Button>
                                </Card>

                                {/* Pro plan card */}
                                <Card className="bg-card border-2 border-indigo-650 rounded-2xl flex flex-col justify-between p-5 relative shadow-md shadow-indigo-500/5">
                                    <div className="absolute top-2.5 right-2.5 bg-indigo-50 text-indigo-600 text-[8px] font-extrabold tracking-wider px-2 py-0.5 rounded-full uppercase border border-indigo-100">
                                        Popular
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="font-extrabold text-xs text-indigo-600 uppercase tracking-wider">Pro</h4>
                                            <div className="flex items-baseline mt-1.5">
                                                <span className="text-2xl font-black text-foreground">$19</span>
                                                <span className="text-[10px] text-muted-foreground font-bold ml-1">/ month</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2 border-t pt-3 text-[10px] text-muted-foreground font-medium">
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 5 Chatbots</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 3,000 Msg allowance / mo</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 20 documents limit</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 5 team members</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Remove branding</div>
                                        </div>
                                    </div>
                                    <Button onClick={() => setShowUpgradeModal(false)} className="w-full mt-6 h-8 text-[10px] font-bold rounded-full bg-indigo-600 hover:bg-indigo-700 text-white">
                                        Upgrade
                                    </Button>
                                </Card>

                                {/* Scale plan card */}
                                <Card className="bg-card border rounded-2xl flex flex-col justify-between p-5 relative">
                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="font-extrabold text-xs text-muted-foreground uppercase tracking-wider">Scale</h4>
                                            <div className="flex items-baseline mt-1.5">
                                                <span className="text-2xl font-black text-foreground">$49</span>
                                                <span className="text-[10px] text-muted-foreground font-bold ml-1">/ month</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2 border-t pt-3 text-[10px] text-muted-foreground font-medium">
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Unlimited Chatbots</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 15,000 Msg allowance / mo</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Unlimited documents</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Unlimited seat members</div>
                                            <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Priority support</div>
                                        </div>
                                    </div>
                                    <Button onClick={() => setShowUpgradeModal(false)} className="w-full mt-6 h-8 text-[10px] font-bold rounded-full bg-slate-800 hover:bg-slate-900 text-white">
                                        Upgrade
                                    </Button>
                                </Card>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

// Inline Close Icon helper
function X({ size }: { size: number }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    );
}
