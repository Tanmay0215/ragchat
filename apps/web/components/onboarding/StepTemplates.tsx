"use client";
import React from 'react';
import { Check, HelpCircle, Layers, ShieldCheck, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface StepTemplatesProps {
  setupTemplates: string[];
  toggleTemplate: (id: string) => void;
  setupLoading: boolean;
  nextStep: () => void;
  prevStep: () => void;
}

export default function StepTemplates({
  setupTemplates,
  toggleTemplate,
  setupLoading,
  nextStep,
  prevStep,
}: StepTemplatesProps) {
  return (
    <Card className="w-full max-w-3xl bg-white border border-slate-200/80 shadow-xl rounded-3xl overflow-hidden p-6 md:p-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#2A8E9E]/10 rounded-xl text-[#2A8E9E]">
              <Check size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Starter Templates</h3>
              <p className="text-xs text-slate-400">Choose optional standard guides to train the AI instantly.</p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-[#F4F7F8] text-[#2A8E9E] border border-slate-200">
            Optional
          </span>
        </div>

        <div className="space-y-4">
          {/* FAQ Template Card */}
          <div 
            onClick={() => !setupLoading && toggleTemplate('faq')}
            className={`p-4 rounded-xl border transition-all duration-250 cursor-pointer flex gap-4 ${
              setupTemplates.includes('faq') 
              ? 'border-[#2A8E9E] bg-[#2A8E9E]/5 shadow-sm shadow-[#2A8E9E]/5' 
              : 'border-slate-200 bg-slate-50/20 hover:border-[#2A8E9E]/40 hover:bg-slate-50/50'
            } ${setupLoading ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <div className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 transition-colors mt-0.5 ${
              setupTemplates.includes('faq') 
              ? 'bg-[#2A8E9E] border-[#2A8E9E] text-white' 
              : 'border-slate-300 bg-white'
            }`}>
              {setupTemplates.includes('faq') && <Check size={12} strokeWidth={4} />}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <HelpCircle size={15} className="text-[#2A8E9E]" />
                <span className="font-bold text-xs text-slate-800">Preloaded Customer FAQ</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                Covers general queries: 30-day refund policy, passwords, office hours (24/7/365), and 14-day free trials.
              </p>
            </div>
          </div>

          {/* SLA Template Card */}
          <div 
            onClick={() => !setupLoading && toggleTemplate('sla')}
            className={`p-4 rounded-xl border transition-all duration-250 cursor-pointer flex gap-4 ${
              setupTemplates.includes('sla') 
              ? 'border-[#2A8E9E] bg-[#2A8E9E]/5 shadow-sm shadow-[#2A8E9E]/5' 
              : 'border-slate-200 bg-slate-50/20 hover:border-[#2A8E9E]/40 hover:bg-slate-50/50'
            } ${setupLoading ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <div className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 transition-colors mt-0.5 ${
              setupTemplates.includes('sla') 
              ? 'bg-[#2A8E9E] border-[#2A8E9E] text-white' 
              : 'border-slate-300 bg-white'
            }`}>
              {setupTemplates.includes('sla') && <Check size={12} strokeWidth={4} />}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Layers size={15} className="text-[#2A8E9E]" />
                <span className="font-bold text-xs text-slate-800">Customer SLA Policy</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                Defines guaranteed support response windows (P1: 1hr, P2: 4hr, P3: 12hr), 99.9% uptime targets, and maintenance rules.
              </p>
            </div>
          </div>

          {/* Privacy Summary Template Card */}
          <div 
            onClick={() => !setupLoading && toggleTemplate('privacy')}
            className={`p-4 rounded-xl border transition-all duration-250 cursor-pointer flex gap-4 ${
              setupTemplates.includes('privacy') 
              ? 'border-[#2A8E9E] bg-[#2A8E9E]/5 shadow-sm shadow-[#2A8E9E]/5' 
              : 'border-slate-200 bg-slate-50/20 hover:border-[#2A8E9E]/40 hover:bg-slate-50/50'
            } ${setupLoading ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <div className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 transition-colors mt-0.5 ${
              setupTemplates.includes('privacy') 
              ? 'bg-[#2A8E9E] border-[#2A8E9E] text-white' 
              : 'border-slate-300 bg-white'
            }`}>
              {setupTemplates.includes('privacy') && <Check size={12} strokeWidth={4} />}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-[#2A8E9E]" />
                <span className="font-bold text-xs text-slate-800">Privacy & Security Summary</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                Summarizes how user account/chat transcripts are stored, AES-256 encryption, and private namespace isolation.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <Button 
            onClick={prevStep} 
            variant="ghost" 
            className="text-slate-500 hover:text-slate-800 rounded-full border border-slate-200 hover:bg-slate-50 px-5 h-11 font-bold text-xs transition-colors"
            disabled={setupLoading}
          >
            <ArrowLeft size={14} className="mr-1.5" /> Back
          </Button>
          <Button 
            onClick={nextStep} 
            className="bg-[#2A8E9E] hover:bg-[#227582] text-white rounded-full px-6 h-11 font-bold text-xs shadow-md transition-all duration-200 hover:-translate-y-0.5 group"
            disabled={setupLoading}
          >
            Next Step <ArrowRight size={14} className="ml-1.5 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
