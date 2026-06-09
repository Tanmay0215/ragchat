"use client";
import React from 'react';
import { 
    Settings, FileText, Power, Trash2, Loader2, Copy, Check, Plus, Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
    AlertDialog, AlertDialogAction, AlertDialogCancel, 
    AlertDialogContent, AlertDialogDescription, AlertDialogFooter, 
    AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger 
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

import { useInboxStore } from './inboxStore';

export default function SettingsTab() {
    const {
        chatbot,
        setChatbot,
        name,
        setName,
        suggestedQuestions,
        setSuggestedQuestions,
        saving,
        embedCodeCopied,
        handleUpdateSettings,
        handleCopyEmbedCode,
        handleDelete
    } = useInboxStore();
    return (
        <div className="flex-1 overflow-y-auto p-6 bg-muted/10">
            <div className="max-w-6xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight mb-1">Chatbot Settings</h1>
                    <p className="text-xs text-muted-foreground font-medium">Configure AI profiles, update files, and retrieve widget script tags.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Left Column: Configurations and Files */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Profile Configuration Card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <Settings size={20} className="text-muted-foreground" />
                                    <CardTitle className="text-sm font-bold">Assistant Profile</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="bot-name" className="text-xs font-semibold">Chatbot Name</Label>
                                    <Input
                                        id="bot-name"
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        placeholder="Support Assistant"
                                        className="text-xs"
                                        disabled={saving}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="welcome-msg" className="text-xs font-semibold">Welcome Script Message</Label>
                                    <Input
                                        id="welcome-msg"
                                        value={chatbot?.welcomeMessage || ''}
                                        onChange={e => setChatbot({ ...chatbot, welcomeMessage: e.target.value })}
                                        placeholder="Hello! How can I help you today?"
                                        className="text-xs"
                                        disabled={saving}
                                    />
                                </div>

                                {/* Welcome Callout Teaser Section */}
                                <div className="space-y-4 pt-4 border-t">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="teaser-enabled" className="text-xs font-semibold">Welcome Bubble Teaser</Label>
                                            <p className="text-[10px] text-muted-foreground">
                                                Display a floating welcome bubble above the chat button when closed to attract user engagement.
                                            </p>
                                        </div>
                                        <div className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                id="teaser-enabled"
                                                type="checkbox"
                                                checked={chatbot?.teaserEnabled ?? true}
                                                onChange={e => setChatbot({ ...chatbot, teaserEnabled: e.target.checked })}
                                                className="sr-only peer"
                                                disabled={saving}
                                            />
                                            <div className="relative w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                                        </div>
                                    </div>

                                    {(chatbot?.teaserEnabled ?? true) && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-200">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="teaser-title" className="text-xs font-semibold">Teaser Title</Label>
                                                <Input
                                                    id="teaser-title"
                                                    value={chatbot?.teaserTitle || ''}
                                                    onChange={e => setChatbot({ ...chatbot, teaserTitle: e.target.value })}
                                                    placeholder="e.g., Ask me anything about the GRE"
                                                    className="text-xs"
                                                    disabled={saving}
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="teaser-subtitle" className="text-xs font-semibold">Teaser Subtitle</Label>
                                                <Input
                                                    id="teaser-subtitle"
                                                    value={chatbot?.teaserSubtitle || ''}
                                                    onChange={e => setChatbot({ ...chatbot, teaserSubtitle: e.target.value })}
                                                    placeholder="e.g., Score plateau? Vocab? Tutoring? I reply instantly."
                                                    className="text-xs"
                                                    disabled={saving}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Suggested Questions Section */}
                                <div className="space-y-3 pt-4 border-t">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-xs font-semibold">Commonly Asked Questions</Label>
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            size="sm" 
                                            onClick={() => {
                                                if (suggestedQuestions.length >= 6) {
                                                    toast.error("You can add up to 6 suggested questions.");
                                                    return;
                                                }
                                                setSuggestedQuestions([...suggestedQuestions, ""]);
                                            }}
                                            className="h-7 px-2 text-[10px] gap-1"
                                            disabled={saving}
                                        >
                                            <Plus size={12} /> Add Question
                                        </Button>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground">
                                        These will be shown as quick-clickable question pills in the widget before starting a conversation.
                                    </p>
                                    
                                    <div className="space-y-2">
                                        {suggestedQuestions.map((q, idx) => (
                                            <div key={idx} className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
                                                <Input
                                                    value={q}
                                                    onChange={e => {
                                                        const updated = [...suggestedQuestions];
                                                        updated[idx] = e.target.value;
                                                        setSuggestedQuestions(updated);
                                                    }}
                                                    placeholder={`e.g., "What pricing plans do you offer?"`}
                                                    className="text-xs flex-1"
                                                    disabled={saving}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        const updated = suggestedQuestions.filter((_, i) => i !== idx);
                                                        setSuggestedQuestions(updated);
                                                    }}
                                                    className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10 shrink-0"
                                                    disabled={saving}
                                                >
                                                    <Trash2 size={14} />
                                                </Button>
                                            </div>
                                        ))}
                                        {suggestedQuestions.length === 0 && (
                                            <div className="text-[11px] text-muted-foreground italic py-3 text-center bg-muted/20 border border-dashed rounded-lg">
                                                No commonly asked questions configured. Click &quot;Add Question&quot; above.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <Button size="sm" onClick={handleUpdateSettings} disabled={saving || !name.trim()} className="text-xs mt-2">
                                    {saving ? <Loader2 size={16} className="mr-2 animate-spin" /> : null} Save Profiles
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Integration and Danger Zone */}
                    <div className="space-y-6">
                        {/* HTML widget copy card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <Power size={20} className="text-indigo-500" />
                                    <CardTitle className="text-sm font-bold">Integrate Snippet Embed</CardTitle>
                                </div>
                                <CardDescription className="text-xs">
                                    Copy and insert this snippet tag inside your target HTML web source to float this chat widget live!
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="relative">
                                    <pre className="p-4 bg-muted border rounded-lg text-[10px] font-mono select-all overflow-x-auto whitespace-pre">
                                        <code>{`<script>
  window.ragchatConfig = {
    chatbotId: "${chatbot?.id}",
    apiHost: "${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}"
  };
</script>
<script src="${process.env.NEXT_PUBLIC_WIDGET_URL || 'http://localhost:5173/widget.js'}" async></script>`}</code>
                                    </pre>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleCopyEmbedCode}
                                        className="absolute top-2 right-2 border-indigo-200"
                                    >
                                        {embedCodeCopied ? (
                                            <><Check size={14} className="mr-1 text-emerald-500" /> Copied</>
                                        ) : (
                                            <><Copy size={14} className="mr-1" /> Copy</>
                                        )}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Live Demo Preview Card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <Sparkles size={20} className="text-amber-500" />
                                    <CardTitle className="text-sm font-bold">Live Demo Preview</CardTitle>
                                </div>
                                <CardDescription className="text-xs">
                                    Launch a mockup landing page for your company floating this configured chatbot.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full text-xs font-bold gap-1.5 border-amber-200 hover:bg-amber-50/20"
                                    onClick={() => {
                                        const companySlug = chatbot?.organization?.name
                                            ? chatbot.organization.name.toLowerCase().replace(/\s+/g, '-')
                                            : chatbot?.name?.toLowerCase().replace(/\s+/g, '-') || 'demo';
                                        window.open(`/demos/${encodeURIComponent(companySlug)}`, '_blank');
                                    }}
                                >
                                    Launch Live Demo Page ↗
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Danger Zone */}
                        <Card className="border-destructive">
                            <CardHeader>
                                <CardTitle className="text-destructive text-sm font-bold">Danger Zone</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" size="sm" className="text-xs w-full">
                                            <Trash2 size={14} className="mr-1" /> Decommission Chatbot
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                            <AlertDialogDescription className="text-xs">
                                                This deletes this chatbot permanently including all analytics, telemetry events, active user conversations and files. This cannot be undone.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel className="text-xs">Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-white text-xs">
                                                Decommission
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
