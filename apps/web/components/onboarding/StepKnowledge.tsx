"use client";
import React, { useState } from 'react';
import { FileText, Upload, Globe, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

interface StepKnowledgeProps {
  setupFiles: File[];
  setSetupFiles: (files: File[]) => void;
  setupLink: string;
  setSetupLink: (val: string) => void;
  setupLoading: boolean;
  nextStep: () => void;
  prevStep: () => void;
}

export default function StepKnowledge({
  setupFiles,
  setSetupFiles,
  setupLink,
  setSetupLink,
  setupLoading,
  nextStep,
  prevStep,
}: StepKnowledgeProps) {
  const [dragActive, setDragActive] = useState(false);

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
      setSetupFiles(Array.from(e.dataTransfer.files));
    }
  };

  return (
    <Card className="w-full max-w-3xl bg-white border border-slate-200/80 shadow-xl rounded-3xl overflow-hidden p-6 md:p-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#2A8E9E]/10 rounded-xl text-[#2A8E9E]">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Knowledge Base Source</h3>
              <p className="text-xs text-slate-400">Add documents or links to train your AI.</p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-[#F4F7F8] text-[#2A8E9E] border border-slate-200">
            Optional
          </span>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label className="text-xs font-bold text-[#2A8E9E] uppercase tracking-wider">
              Upload Knowledge Base (PDF / TXT / MD)
            </Label>
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 relative ${
                dragActive 
                ? 'border-[#2A8E9E] bg-[#2A8E9E]/5 scale-[1.01]' 
                : setupFiles.length > 0 
                ? 'border-[#2A8E9E]/50 bg-[#2A8E9E]/5' 
                : 'border-slate-200 hover:border-[#2A8E9E]/40 bg-slate-50/30'
              }`}
            >
              <input 
                type="file" 
                accept=".pdf,.txt,.md"
                multiple
                onChange={e => setSetupFiles(Array.from(e.target.files || []))} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                disabled={setupLoading}
              />
              
              {setupFiles.length > 0 ? (
                <div className="flex flex-col items-center justify-center gap-2">
                  <div className="bg-[#2A8E9E]/10 p-2.5 rounded-full text-[#2A8E9E]">
                    <FileText size={24} />
                  </div>
                  <span className="font-bold text-xs text-slate-800">
                    {setupFiles.length} file{setupFiles.length > 1 ? 's' : ''} selected
                  </span>
                  <div className="text-[10px] text-slate-500 truncate max-w-[340px] px-4 py-1.5 bg-slate-50 rounded-lg border border-slate-100">
                    {setupFiles.map(f => f.name).join(', ')}
                  </div>
                  <button 
                    type="button" 
                    onClick={(e) => { e.stopPropagation(); setSetupFiles([]); }}
                    className="mt-2 text-[10px] font-bold text-rose-500 hover:text-rose-600 underline"
                  >
                    Clear files
                  </button>
                </div>
              ) : (
                <div className="text-slate-500 flex flex-col items-center">
                  <div className="w-11 h-11 bg-slate-50 rounded-xl flex items-center justify-center mb-3 text-[#2A8E9E] border border-slate-100">
                    <Upload size={18} />
                  </div>
                  <p className="font-bold text-slate-800 text-xs mb-1">Click to browse or drag & drop files</p>
                  <p className="text-[10px] text-slate-400">PDF, TXT, or Markdown up to 10MB each</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="setup-link" className="text-xs font-bold text-[#2A8E9E] uppercase tracking-wider flex items-center justify-between">
              <span>Or Website Link</span>
            </Label>
            <div className="relative">
              <Input 
                id="setup-link"
                type="url" 
                value={setupLink} 
                onChange={e => setSetupLink(e.target.value)} 
                placeholder="https://example.com/docs"
                className="bg-slate-50/60 border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E] text-sm h-11 text-slate-800 placeholder-slate-400 rounded-xl pl-9"
                disabled={setupLoading}
              />
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            </div>
            <p className="text-[10px] text-slate-400">Add an online reference sheet, FAQ page, or documentation link.</p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <Button 
            onClick={prevStep} 
            variant="ghost" 
            className="text-slate-500 hover:text-slate-800 rounded-full border border-slate-200 hover:bg-slate-50 px-5 h-11 font-bold text-xs transition-colors"
          >
            <ArrowLeft size={14} className="mr-1.5" /> Back
          </Button>
          <Button 
            onClick={nextStep} 
            className="bg-[#2A8E9E] hover:bg-[#227582] text-white rounded-full px-6 h-11 font-bold text-xs shadow-md transition-all duration-200 hover:-translate-y-0.5 group"
          >
            Next Step <ArrowRight size={14} className="ml-1.5 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
