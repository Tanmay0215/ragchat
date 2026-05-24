"use client";
import React from 'react';
import { Check, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import ChatMockup from './ChatMockup';

interface StepReviewProps {
  setupName: string;
  welcomeMessage: string;
  setupLink: string;
  setupFiles: File[];
  setupTemplates: string[];
  setupLoading: boolean;
  prevStep: () => void;
  handleSubmit: (e: React.FormEvent) => void;
}

export default function StepReview({
  setupName,
  welcomeMessage,
  setupLink,
  setupFiles,
  setupTemplates,
  setupLoading,
  prevStep,
  handleSubmit,
}: StepReviewProps) {
  return (
    <div className="w-full max-w-3xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start justify-center">
        {/* Left Review Panel */}
        <div className="w-full space-y-6 animate-fade-in">
          <Card className="bg-white border border-slate-200/80 shadow-xl rounded-3xl overflow-hidden p-6 md:p-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="p-2 bg-[#2A8E9E]/10 rounded-xl text-[#2A8E9E]">
                  <Check size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Interactive Review</h3>
                  <p className="text-xs text-slate-400">Confirm settings and test your AI on the right simulator.</p>
                </div>
              </div>

              {/* Summaries of configurations */}
              <div className="space-y-4 text-xs font-medium">
                <div className="flex justify-between py-2.5 border-b border-slate-100">
                  <span className="text-slate-400">Chatbot Name</span>
                  <span className="font-bold text-slate-800 truncate max-w-[150px]">{setupName || 'My Support Assistant'}</span>
                </div>
                <div className="flex justify-between py-2.5 border-b border-slate-100 items-start">
                  <span className="text-slate-400 shrink-0 mr-4">Welcome Greeting</span>
                  <span className="font-bold text-slate-700 text-right line-clamp-2 max-w-[180px]">{welcomeMessage}</span>
                </div>
                <div className="flex justify-between py-2.5 border-b border-slate-100">
                  <span className="text-slate-400">Website URL Crawler</span>
                  <span className="font-bold text-slate-700 truncate max-w-[150px]">{setupLink || 'None provided (Optional)'}</span>
                </div>
                <div className="flex justify-between py-2.5 border-b border-slate-100">
                  <span className="text-slate-400">Files Uploaded</span>
                  <span className="font-bold text-slate-700">
                    {setupFiles.length > 0 ? `${setupFiles.length} documents` : 'None (Optional)'}
                  </span>
                </div>
                <div className="flex justify-between py-2.5 items-start">
                  <span className="text-slate-400 shrink-0 mr-4">Selected Starter Guides</span>
                  <div className="flex flex-wrap gap-1 justify-end max-w-[180px]">
                    {setupTemplates.length === 0 ? (
                      <span className="text-slate-400">None (Optional)</span>
                    ) : (
                      setupTemplates.map(id => (
                        <span key={id} className="px-2 py-0.5 rounded-full bg-[#2A8E9E]/10 text-[#2A8E9E] border border-[#2A8E9E]/20 text-[8px] font-extrabold tracking-wide uppercase">
                          {id === 'faq' ? 'FAQ' : id === 'sla' ? 'SLA' : 'PRIVACY'}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                <Button 
                  onClick={prevStep} 
                  variant="ghost" 
                  className="text-slate-500 hover:text-slate-800 rounded-full border border-slate-200 hover:bg-slate-50 px-5 h-11 font-bold text-xs transition-colors" 
                  disabled={setupLoading}
                >
                  <ArrowLeft size={14} className="mr-1.5" /> Back
                </Button>
                
                <Button 
                  onClick={handleSubmit} 
                  disabled={setupLoading}
                  className="bg-[#2A8E9E] hover:bg-[#227582] text-white rounded-full px-6 h-11 font-bold text-xs shadow-md shadow-[#2A8E9E]/10 hover:shadow-[#2A8E9E]/20 flex items-center gap-1.5 transition-all duration-200 hover:-translate-y-0.5 group"
                >
                  {setupLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin mr-1" />
                      Activating AI Agent...
                    </>
                  ) : (
                    <>
                      Activate Support Bot
                      <Sparkles size={14} className="text-[#2A8E9E]/20 group-hover:scale-110 transition-transform" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Chat Mockup Simulator Device */}
        <div className="w-full flex justify-center">
          <ChatMockup 
            setupName={setupName} 
            welcomeMessage={welcomeMessage} 
          />
        </div>
      </div>
    </div>
  );
}
