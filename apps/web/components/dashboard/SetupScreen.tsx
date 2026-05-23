"use client";
import React from 'react';
import { Bot, FileText, Upload, Loader2, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { useInboxStore } from './inboxStore';
import { useRouter } from 'next/navigation';

export default function SetupScreen() {
    const router = useRouter();
    const {
        setupName,
        setSetupName,
        setupFiles,
        setSetupFiles,
        setupLink,
        setSetupLink,
        setupLoading,
        handleSetupSubmit,
        handleSignOut
    } = useInboxStore();

    const onSignOut = () => {
        handleSignOut(() => router.push('/login'));
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6 select-none">
            <div className="w-full max-w-lg">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <Bot className="text-primary h-6 w-6 animate-bounce" />
                        <span className="font-extrabold text-lg tracking-tight">Acme RAGChat</span>
                    </div>
                    <Button variant="ghost" onClick={onSignOut} size="sm" className="text-red-500 hover:text-red-600 hover:bg-destructive/10">
                        <LogOut size={16} className="mr-1" /> Sign Out
                    </Button>
                </div>

                <Card className="shadow-xl border-t-4 border-indigo-500 bg-card">
                    <CardHeader>
                        <CardTitle className="text-2xl font-black">Configure Support AI</CardTitle>
                        <CardDescription className="text-xs">
                            Upload your knowledge base documentation to instantly train your single support assistant.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSetupSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="setup-name" className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                                    Chatbot Operator Name
                                </Label>
                                <Input 
                                    id="setup-name"
                                    type="text" 
                                    value={setupName} 
                                    onChange={e => setSetupName(e.target.value)} 
                                    placeholder="e.g. Acme Customer Support Bot"
                                    required
                                    className="text-xs"
                                    disabled={setupLoading}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                                    Upload Knowledge Base (PDF / TXT / MD)
                                </Label>
                                <div className="relative">
                                    <input 
                                        type="file" 
                                        accept=".pdf,.txt,.md"
                                        multiple
                                        onChange={e => setSetupFiles(Array.from(e.target.files || []))} 
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        disabled={setupLoading}
                                    />
                                    <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                                        setupFiles.length > 0 ? 'border-indigo-500 bg-indigo-50/20' : 'border-muted-foreground/25 hover:border-indigo-500/50'
                                    }`}>
                                        {setupFiles.length > 0 ? (
                                            <div className="flex flex-col items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400">
                                                <div className="flex items-center gap-2">
                                                    <FileText size={28} />
                                                    <span className="font-semibold text-xs">
                                                        {setupFiles.length} file{setupFiles.length > 1 ? 's' : ''} selected
                                                    </span>
                                                </div>
                                                <div className="text-[10px] text-muted-foreground truncate max-w-[300px]">
                                                    {setupFiles.map(f => f.name).join(', ')}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-muted-foreground">
                                                <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center mx-auto mb-3 text-indigo-500">
                                                    <Upload size={18} />
                                                </div>
                                                <p className="font-bold text-foreground text-xs mb-1">Click to browse or drag and drop</p>
                                                <p className="text-[10px]">PDF, TXT, or Markdown documents (max 10MB)</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="setup-link" className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                                    Or Add a Website Link
                                </Label>
                                <Input 
                                    id="setup-link"
                                    type="url" 
                                    value={setupLink} 
                                    onChange={e => setSetupLink(e.target.value)} 
                                    placeholder="https://example.com/about"
                                    className="text-xs"
                                    disabled={setupLoading}
                                />
                            </div>

                            <Button 
                                type="submit" 
                                disabled={setupLoading}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs"
                            >
                                {setupLoading ? (
                                    <>
                                        <Loader2 size={16} className="mr-2 animate-spin" />
                                        Assembling AI Brain...
                                    </>
                                ) : (
                                    'Activate Support Bot'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
