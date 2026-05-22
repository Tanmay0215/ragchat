"use client";
import React from 'react';
import { 
    Users, AlertCircle, Plus, UserPlus, Ban, Loader2 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface OrganizationTabProps {
    chatbot: any;
    organizations: any[];
    orgMembers: any[];
    loadingOrgs: boolean;
    createOrgName: string;
    setCreateOrgName: (val: string) => void;
    joinOrgCode: string;
    setJoinOrgCode: (val: string) => void;
    creatingOrg: boolean;
    joiningOrg: boolean;
    orgError: string | null;
    handleLinkOrganization: (orgId: string | null) => void;
    handleCreateOrganization: (e: React.FormEvent) => void;
    handleJoinOrganization: (e: React.FormEvent) => void;
}

export default function OrganizationTab({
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
    handleLinkOrganization,
    handleCreateOrganization,
    handleJoinOrganization
}: OrganizationTabProps) {
    return (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-muted/10">
            <div className="max-w-4xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight mb-1 flex items-center gap-2">
                        <Users className="text-emerald-500 shrink-0" /> Multi-Tenant Team Workspace
                    </h1>
                    <p className="text-xs text-muted-foreground">Link chatbots to organizations, invite support agents, and collaborate on customer inbox operations.</p>
                </div>

                {orgError && (
                    <div className="p-3 bg-red-50 border border-red-200 dark:bg-red-950/20 dark:border-red-900 rounded-lg flex items-center gap-2 text-xs text-red-700 dark:text-red-400">
                        <AlertCircle size={16} />
                        <span>{orgError}</span>
                    </div>
                )}

                {/* Section 1: Linked Organization Status */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-bold">Chatbot Assignment Scope</CardTitle>
                        <CardDescription className="text-xs">
                            Define which workspace teammates can access this chatbot's customer service inbox and modify settings.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {chatbot?.organizationId ? (
                            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg flex items-center justify-between">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                                        <h3 className="font-bold text-sm text-emerald-800 dark:text-emerald-400">
                                            Linked to Organization: {chatbot.organization?.name}
                                        </h3>
                                    </div>
                                    <p className="text-xs text-emerald-700 dark:text-emerald-400">
                                         Teammates in this organization have full permission to assign, review and reply to conversations!
                                    </p>
                                </div>
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleLinkOrganization(null)}
                                    className="border-emerald-300 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-xs"
                                >
                                    Unlink Organization
                                </Button>
                            </div>
                        ) : (
                            <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-lg space-y-3">
                                <div>
                                    <h3 className="font-bold text-sm text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                                        <Ban size={16} /> Individual Scoping Mode
                                    </h3>
                                    <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                                        This chatbot is currently operating in isolated personal mode. Only you can view conversations and handle live chats. Link this chatbot to a multi-tenant organization to collaborate with your team!
                                    </p>
                                </div>

                                {organizations.length > 0 && (
                                    <div className="space-y-2 pt-2 border-t border-amber-200">
                                        <Label className="text-[11px] font-bold">Select Existing Organization to Link:</Label>
                                        <div className="flex flex-wrap gap-2">
                                            {organizations.map(org => (
                                                <Button 
                                                    key={org.id}
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleLinkOrganization(org.id)}
                                                    className="text-xs border-amber-300 text-amber-800 dark:text-amber-300 hover:bg-amber-100"
                                                >
                                                    Link: {org.name}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Section 2: Create or Join Organization Workspaces */}
                {!chatbot?.organizationId && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Create Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-bold flex items-center gap-1">
                                    <Plus size={16} className="text-primary" /> Create Support Team
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Create a brand new tenant workspace for your company.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleCreateOrganization} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="create-org-name" className="text-xs">Team/Company Name</Label>
                                        <Input 
                                            id="create-org-name"
                                            value={createOrgName}
                                            onChange={e => setCreateOrgName(e.target.value)}
                                            placeholder="e.g. Acme Corp Support"
                                            className="text-xs"
                                            disabled={creatingOrg}
                                        />
                                    </div>
                                    <Button type="submit" disabled={creatingOrg || !createOrgName.trim()} className="w-full text-xs">
                                        {creatingOrg ? <Loader2 size={14} className="mr-1 animate-spin" /> : null} Create & Link Team
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        {/* Join Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-bold flex items-center gap-1">
                                    <UserPlus size={16} className="text-emerald-500" /> Join Teammate Workspace
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Enter an organization's secret invite code to join.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleJoinOrganization} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="join-org-code" className="text-xs">Invite Code</Label>
                                        <Input 
                                            id="join-org-code"
                                            value={joinOrgCode}
                                            onChange={e => setJoinOrgCode(e.target.value)}
                                            placeholder="e.g. XYZA12"
                                            className="text-xs font-mono uppercase tracking-wider text-center"
                                            maxLength={6}
                                            disabled={joiningOrg}
                                        />
                                    </div>
                                    <Button type="submit" disabled={joiningOrg || !joinOrgCode.trim()} variant="secondary" className="w-full text-xs">
                                        {joiningOrg ? <Loader2 size={14} className="mr-1 animate-spin" /> : null} Join & Link Workspace
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Section 3: Organization Details & Members Teammate Roster */}
                {chatbot?.organizationId && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-sm font-bold">Team Directory Roster</CardTitle>
                                    <CardDescription className="text-xs">
                                        Manage registered agents and retrieve team invitation codes.
                                    </CardDescription>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-muted-foreground uppercase">Invite Code</p>
                                    <p className="font-mono text-sm font-bold text-indigo-600 select-all p-1 bg-indigo-50 rounded mt-0.5 border border-indigo-100">
                                        🔑 {chatbot.organization?.inviteCode || 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {loadingOrgs ? (
                                <div className="flex justify-center py-6">
                                    <Loader2 className="animate-spin text-muted-foreground h-5 w-5" />
                                </div>
                            ) : orgMembers.length === 0 ? (
                                <p className="text-xs text-muted-foreground">No teammates found.</p>
                            ) : (
                                <div className="divide-y divide-muted">
                                    {orgMembers.map(member => (
                                        <div key={member.id} className="py-3 flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-indigo-700">
                                                    {(member.user?.name || member.user?.email || 'A')[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-foreground">
                                                        {member.user?.name || 'Active Agent'}
                                                    </h4>
                                                    <p className="text-[10px] text-muted-foreground">{member.user?.email}</p>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                                member.role === 'owner' 
                                                    ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                                                    : member.role === 'admin' 
                                                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' 
                                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                            }`}>
                                                {member.role.toUpperCase()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
