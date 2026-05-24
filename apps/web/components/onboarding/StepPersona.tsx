"use client";
import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

interface StepPersonaProps {
  setupName: string;
  setSetupName: (val: string) => void;
  welcomeMessage: string;
  setWelcomeMessage: (val: string) => void;
  setupLoading: boolean;
  nextStep: () => void;
}

export default function StepPersona({
  setupName,
  setSetupName,
  welcomeMessage,
  setWelcomeMessage,
  setupLoading,
  nextStep,
}: StepPersonaProps) {
  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupName.trim()) return;
    nextStep();
  };

  return (
    <Card className="w-full max-w-3xl bg-white border border-slate-200/80 shadow-xl rounded-3xl overflow-hidden p-6 md:p-8">
      <form onSubmit={handleNext} className="space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2 bg-[#2A8E9E]/10 rounded-xl text-[#2A8E9E]">
            <Sparkles size={20} className="animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Assistant Persona</h3>
            <p className="text-xs text-slate-400">Personalize how your AI speaks to your visitors.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="setup-name" className="text-xs font-bold text-[#2A8E9E] uppercase tracking-wider flex items-center gap-1.5">
              Chatbot Operator Name <span className="text-rose-500">*</span>
            </Label>
            <Input 
              id="setup-name"
              type="text" 
              value={setupName} 
              onChange={e => setSetupName(e.target.value)} 
              placeholder="e.g. Acme Customer Support Bot"
              required
              className="bg-slate-50/60 border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E] text-sm h-11 text-slate-800 placeholder-slate-400 rounded-xl"
              disabled={setupLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="welcome-msg" className="text-xs font-bold text-[#2A8E9E] uppercase tracking-wider">
              Welcome Greeting Message
            </Label>
            <textarea 
              id="welcome-msg"
              rows={3}
              value={welcomeMessage} 
              onChange={e => setWelcomeMessage(e.target.value)} 
              placeholder="e.g. Hello! Welcome to Acme Support. How can I help you today?"
              className="w-full bg-slate-50/60 border border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E] text-sm p-3 text-slate-800 placeholder-slate-400 rounded-xl outline-none resize-none"
              disabled={setupLoading}
            />
            <p className="text-[10px] text-slate-400">This is the greeting visitors see when they open your chat widget.</p>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button 
            type="submit"
            className="bg-[#2A8E9E] hover:bg-[#227582] text-white rounded-full px-6 h-11 font-bold text-xs shadow-md transition-all duration-200 hover:-translate-y-0.5 group"
          >
            Next Step <ArrowRight size={14} className="ml-1.5 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </form>
    </Card>
  );
}
