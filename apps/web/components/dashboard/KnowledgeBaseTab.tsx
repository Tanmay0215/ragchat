"use client";
import React, { useState, useEffect } from 'react';
import { 
    Database, FileText, Trash2, Loader2, UploadCloud, Search, 
    RefreshCw, HardDrive, Cpu, AlertCircle, CheckCircle2, ShieldAlert,
    Globe, Lock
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

export default function KnowledgeBaseTab() {
    const {
        chatbot,
        files,
        setFiles,
        uploading,
        handleUpdateFile,
        handleAddLink,
        documents,
        handleDeleteDocument,
        handleUpdateDocumentPublicStatus,
        fetchDocuments
    } = useInboxStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [linkInput, setLinkInput] = useState('');

    useEffect(() => {
        if (!chatbot?.id) return;
        
        fetchDocuments(chatbot.id);

        let interval: NodeJS.Timeout | null = null;
        const hasProcessing = documents.some(doc => doc.status === 'processing');
        if (hasProcessing) {
            interval = setInterval(() => {
                fetchDocuments(chatbot.id);
            }, 3000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [chatbot?.id, documents.some(doc => doc.status === 'processing'), fetchDocuments]);

    // Calculate metrics
    const totalDocs = documents.length;
    const readyDocs = documents.filter(d => d.status === 'ready').length;
    const processingDocs = documents.filter(d => d.status === 'processing').length;
    const errorDocs = documents.filter(d => d.status === 'error').length;

    // Filter documents by search term
    const filteredDocs = documents.filter(doc => 
        doc.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Format file sizes into readable units
    const formatBytes = (bytes: number, decimals = 1) => {
        if (!bytes) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    };

    // Handle manual sync refresh
    const handleSyncRefresh = async () => {
        if (!chatbot?.id) return;
        setRefreshing(true);
        try {
            await fetchDocuments(chatbot.id);
            toast.success("Knowledge base index synchronized successfully!");
        } catch (e) {
            toast.error("Failed to sync knowledge base");
        } finally {
            setTimeout(() => setRefreshing(false), 600);
        }
    };

    // Drag-and-drop dropzone handlers
    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const droppedFiles = Array.from(e.dataTransfer.files).filter(file => {
                const extension = file.name.split('.').pop()?.toLowerCase();
                return ['pdf', 'txt', 'md'].includes(extension || '');
            });

            if (droppedFiles.length === 0) {
                toast.error("Only PDF, TXT, and MD files are supported");
                return;
            }

            setFiles([...files, ...droppedFiles]);
            toast.success(`Staged ${droppedFiles.length} file(s) for upload`);
        }
    };

    return (
        <div className="flex-1 overflow-y-auto p-6 bg-muted/10">
            <div className="max-w-6xl mx-auto space-y-6">
                
                {/* Dashboard Title Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight mb-1 flex items-center gap-2">
                            <Database className="text-violet-500 shrink-0" size={24} />
                            Knowledge Base Manager
                        </h1>
                        <p className="text-xs text-muted-foreground font-medium">
                            Manage AI reference sources, upload corpus files, and monitor chunk vector generation.
                        </p>
                    </div>
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleSyncRefresh}
                        disabled={refreshing || !chatbot?.id}
                        className="text-xs self-start md:self-auto gap-2 border-violet-100 hover:border-violet-200 hover:bg-violet-50/50 dark:hover:bg-violet-950/20"
                    >
                        <RefreshCw size={14} className={`${refreshing ? 'animate-spin' : ''}`} />
                        Sync Index
                    </Button>
                </div>

                {/* Metrics Summary Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="bg-card/50 backdrop-blur-sm shadow-sm border border-muted/80">
                        <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-xs font-semibold text-muted-foreground">Total Ingests</CardTitle>
                            <FileText size={16} className="text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <div className="text-2xl font-bold">{totalDocs}</div>
                            <p className="text-[10px] text-muted-foreground mt-1">Uploaded document files</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card/50 backdrop-blur-sm shadow-sm border border-muted/80">
                        <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-xs font-semibold text-muted-foreground">Indexing Status</CardTitle>
                            <Loader2 size={16} className={`text-amber-500 ${processingDocs > 0 ? 'animate-spin' : ''}`} />
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <div className="text-2xl font-bold flex items-baseline gap-2">
                                {processingDocs}
                                <span className="text-xs font-medium text-amber-500">Syncing</span>
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">
                                {processingDocs > 0 ? "Chunks currently embedding" : "All background queues complete"}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card/50 backdrop-blur-sm shadow-sm border border-muted/80">
                        <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-xs font-semibold text-muted-foreground">Ready Sources</CardTitle>
                            <CheckCircle2 size={16} className="text-emerald-500" />
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <div className="text-2xl font-bold flex items-baseline gap-2">
                                {readyDocs}
                                <span className="text-xs font-medium text-emerald-500">Active</span>
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">Successfully chunked & mapped</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card/50 backdrop-blur-sm shadow-sm border border-muted/80">
                        <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-xs font-semibold text-muted-foreground">Embedding Spec</CardTitle>
                            <Cpu size={16} className="text-violet-500" />
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <div className="text-sm font-extrabold truncate text-violet-600 dark:text-violet-400 mt-1">
                                Gemini Text Embedding
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1.5">768 dimensions • pgvector</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Ingestion & List Workspace Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
                    
                    {/* Left Upload Card - Col Span 2 */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="shadow-sm border border-muted/80">
                            <CardHeader>
                                <CardTitle className="text-sm font-bold flex items-center gap-2">
                                    <UploadCloud size={16} className="text-violet-500" />
                                    Add Documents
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Stage and upload reference corpus material into the vector database.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                
                                {/* Drag & Drop Dropzone */}
                                <div 
                                    onDragEnter={handleDrag}
                                    onDragOver={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDrop={handleDrop}
                                    className={`border-2 border-dashed rounded-xl p-6 transition-all duration-200 text-center relative flex flex-col items-center justify-center cursor-pointer min-h-[160px] ${
                                        dragActive 
                                            ? 'border-violet-500 bg-violet-50/10' 
                                            : 'border-muted-foreground/20 hover:border-violet-400 hover:bg-muted/10'
                                    }`}
                                >
                                    <input 
                                        id="kb-file-input" 
                                        type="file"
                                        multiple 
                                        accept=".pdf,.txt,.md"
                                        onChange={(e) => {
                                            const selected = Array.from(e.target.files || []);
                                            if (selected.length > 0) {
                                                setFiles([...files, ...selected]);
                                                toast.success(`Staged ${selected.length} file(s)`);
                                            }
                                        }}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        disabled={uploading}
                                    />
                                    
                                    <div className="space-y-2 pointer-events-none flex flex-col items-center">
                                        <div className="h-10 w-10 rounded-full bg-violet-100 dark:bg-violet-950/40 text-violet-500 flex items-center justify-center mb-1">
                                            <UploadCloud size={20} />
                                        </div>
                                        <p className="text-xs font-bold text-foreground">
                                            Drag & drop files here, or click to browse
                                        </p>
                                        <p className="text-[10px] text-muted-foreground max-w-[200px] leading-normal">
                                            PDF, TXT, or MD files supported. Max file size limit: 10MB
                                        </p>
                                    </div>
                                </div>

                                {/* Staged Files Telemetry */}
                                {files.length > 0 && (
                                    <div className="space-y-2 animate-in fade-in duration-200 pt-2">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-[11px] font-bold text-violet-500">Staged Files ({files.length})</Label>
                                            <Button 
                                                variant="ghost" 
                                                onClick={() => setFiles([])} 
                                                className="h-5 px-1.5 text-[9px] text-destructive hover:bg-destructive/10"
                                                disabled={uploading}
                                            >
                                                Clear All
                                            </Button>
                                        </div>
                                        <div className="max-h-[180px] overflow-y-auto border rounded-lg divide-y bg-muted/20">
                                            {files.map((file, idx) => (
                                                <div key={idx} className="flex items-center justify-between p-2 text-[10px]">
                                                    <div className="flex items-center gap-1.5 min-w-0">
                                                        <FileText size={12} className="text-muted-foreground shrink-0" />
                                                        <span className="truncate font-semibold text-foreground">{file.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <span className="text-[9px] text-muted-foreground font-mono">{formatBytes(file.size)}</span>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                                                            className="h-4 w-4 text-destructive hover:bg-destructive/15"
                                                            disabled={uploading}
                                                        >
                                                            <Trash2 size={10} />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Action submit */}
                                {files.length > 0 ? (
                                    <Button 
                                        onClick={handleUpdateFile} 
                                        disabled={uploading || files.length === 0} 
                                        className="w-full text-xs font-semibold mt-2"
                                    >
                                        {uploading ? (
                                            <><Loader2 size={14} className="mr-2 animate-spin" /> Ingesting Files...</>
                                        ) : (
                                            `Upload & Ingest (${files.length})`
                                        )}
                                    </Button>
                                ) : (
                                    <div className="pt-2 mt-4 border-t border-dashed border-muted">
                                        <Label className="text-xs font-semibold mb-2 block text-muted-foreground">Or add a link</Label>
                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="https://example.com/article"
                                                value={linkInput}
                                                onChange={(e) => setLinkInput(e.target.value)}
                                                className="h-9 text-xs flex-1"
                                                disabled={uploading}
                                            />
                                            <Button 
                                                onClick={() => {
                                                    handleAddLink(linkInput).then(() => setLinkInput(''));
                                                }}
                                                disabled={!linkInput || uploading}
                                                className="h-9 text-xs font-semibold px-4"
                                            >
                                                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Fetch"}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Security Warning Notification */}
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/20 p-4 dark:border-indigo-900/30 dark:bg-indigo-950/10 space-y-2">
                            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                                <HardDrive size={14} />
                                RAG Storage Compliance
                            </div>
                            <p className="text-[10px] text-muted-foreground leading-normal">
                                Uploaded document chunks are indexed using 768-dimension dot-product similarity metrics. 
                                Personal identifiable credentials should be sanitized before database ingest.
                            </p>
                        </div>
                    </div>

                    {/* Right Directory Table - Col Span 3 */}
                    <div className="lg:col-span-3">
                        <Card className="shadow-sm border border-muted/80">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-bold">Document Directory</CardTitle>
                                <CardDescription className="text-xs">
                                    Browse, filter, and purge files that are live inside the assistant&apos;s retrieval scope.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                
                                {/* Directory Filtering Hub */}
                                <div className="flex items-center gap-2">
                                    <div className="relative flex-1">
                                        <Search size={14} className="absolute left-2.5 top-2.5 text-muted-foreground" />
                                        <Input
                                            placeholder="Search directory files..."
                                            value={searchTerm}
                                            onChange={e => setSearchTerm(e.target.value)}
                                            className="pl-8 text-xs h-8"
                                        />
                                    </div>
                                </div>

                                {/* Document Table List */}
                                {filteredDocs.length > 0 ? (
                                    <div className="border rounded-lg overflow-hidden bg-card divide-y">
                                        {filteredDocs.map((doc) => (
                                            <div 
                                                key={doc.id} 
                                                className="flex items-center justify-between p-3.5 text-xs gap-3 hover:bg-muted/5 transition-colors duration-150"
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div className="h-8 w-8 rounded-lg bg-muted/40 flex items-center justify-center shrink-0 border border-muted/60">
                                                        <FileText size={16} className="text-violet-500" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold truncate text-foreground text-xs">{doc.name}</p>
                                                        <p className="text-[9px] text-muted-foreground font-medium mt-0.5">
                                                            Added {new Date(doc.createdAt).toLocaleDateString()} at {new Date(doc.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 shrink-0">
                                                    
                                                    {/* Status Badge */}
                                                    {doc.status === 'ready' && (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
                                                            Ready
                                                        </span>
                                                    )}
                                                    {doc.status === 'processing' && (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30 gap-1 animate-pulse">
                                                            <Loader2 size={8} className="animate-spin" /> Syncing
                                                        </span>
                                                    )}
                                                    {doc.status === 'error' && (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 gap-1">
                                                            <AlertCircle size={8} /> Error
                                                        </span>
                                                    )}

                                                    {/* Public/Internal Toggle */}
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleUpdateDocumentPublicStatus(doc.id, !doc.isPublicArticle)}
                                                        className={`h-8 px-2 text-[10px] font-medium transition-colors ${
                                                            doc.isPublicArticle 
                                                                ? 'text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 dark:text-blue-400 dark:bg-blue-950/30 dark:hover:bg-blue-900/50' 
                                                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                                                        }`}
                                                    >
                                                        {doc.isPublicArticle ? (
                                                            <><Globe size={12} className="sm:mr-1.5" /> <span className="hidden sm:inline">Public Article</span></>
                                                        ) : (
                                                            <><Lock size={12} className="sm:mr-1.5" /> <span className="hidden sm:inline">Internal Only</span></>
                                                        )}
                                                    </Button>

                                                    {/* Purge Alert Dialog Action */}
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors shrink-0"
                                                            >
                                                                <Trash2 size={13} />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle className="flex items-center gap-2 text-destructive text-sm font-bold">
                                                                    <ShieldAlert size={18} />
                                                                    Purge Document Reference
                                                                </AlertDialogTitle>
                                                                <AlertDialogDescription className="text-xs">
                                                                    This deletes the document file <span className="font-semibold text-foreground">&quot;{doc.name}&quot;</span> from the knowledge base permanently. 
                                                                    All vector storage embeddings related to this document will be fully purged. This action is irreversible.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel className="text-xs">Cancel</AlertDialogCancel>
                                                                <AlertDialogAction 
                                                                    onClick={() => handleDeleteDocument(doc.id)} 
                                                                    className="bg-destructive hover:bg-destructive/90 text-white text-xs"
                                                                >
                                                                    Purge Vectors
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center p-8 border border-dashed rounded-xl bg-muted/10">
                                        <Database className="h-10 w-10 text-muted-foreground/30 mb-2" />
                                        <p className="text-xs font-bold text-muted-foreground">
                                            {searchTerm ? 'No documents match your query' : 'No reference materials ingested'}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground max-w-[240px] mt-1 leading-normal">
                                            {searchTerm 
                                                ? 'Check file spelling or clear the search query input to view all items.'
                                                : 'Ingest PDF, TXT, or MD documents using the upload hub to empower your chatbot.'
                                            }
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

            </div>
        </div>
    );
}
