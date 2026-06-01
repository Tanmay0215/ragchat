"use client";
import React from 'react';
import { Building2, Users, ArrowRight, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

interface StepOrganizationProps {
  setupOrgType: 'create' | 'join';
  setSetupOrgType: (type: 'create' | 'join') => void;
  setupOrgName: string;
  setSetupOrgName: (name: string) => void;
  setupOrgCode: string;
  setSetupOrgCode: (code: string) => void;
  setupLoading: boolean;
  nextStep: () => void;
}

export default function StepOrganization({
  setupOrgType,
  setSetupOrgType,
  setupOrgName,
  setSetupOrgName,
  setupOrgCode,
  setSetupOrgCode,
  setupLoading,
  nextStep,
}: StepOrganizationProps) {
  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (setupOrgType === 'create' && !setupOrgName.trim()) return;
    if (setupOrgType === 'join' && !setupOrgCode.trim()) return;
    nextStep();
  };

  const isValid = setupOrgType === 'create' ? setupOrgName.trim().length > 0 : setupOrgCode.trim().length > 0;

  return (
    <Card className="w-full max-w-3xl bg-white border border-slate-200/80 shadow-xl rounded-3xl overflow-hidden p-6 md:p-8">
      <form onSubmit={handleNext} className="space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2 bg-[#2A8E9E]/10 rounded-xl text-[#2A8E9E]">
            <Building2 size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Organization Setup</h3>
            <p className="text-xs text-slate-400">Create a new workspace or join an existing one.</p>
          </div>
        </div>

        {/* Toggle tabs */}
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setSetupOrgType('create')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold transition-all duration-200 ${
              setupOrgType === 'create'
                ? 'bg-white text-[#2A8E9E] shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Building2 size={13} />
            Create Organization
          </button>
          <button
            type="button"
            onClick={() => setSetupOrgType('join')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold transition-all duration-200 ${
              setupOrgType === 'join'
                ? 'bg-white text-[#2A8E9E] shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users size={13} />
            Join Organization
          </button>
        </div>

        <div className="space-y-4 min-h-[100px]">
          {setupOrgType === 'create' ? (
            <div className="space-y-2">
              <Label htmlFor="org-name" className="text-xs font-bold text-[#2A8E9E] uppercase tracking-wider flex items-center gap-1.5">
                Organization Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="org-name"
                type="text"
                value={setupOrgName}
                onChange={e => setSetupOrgName(e.target.value)}
                placeholder="e.g. Acme Inc, My Company"
                required
                className="bg-slate-50/60 border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E] text-sm h-11 text-slate-800 placeholder-slate-400 rounded-xl"
                disabled={setupLoading}
                autoFocus
              />
              <p className="text-[10px] text-slate-400">
                You will be the owner of this organization. An invite code will be generated so teammates can join.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="org-code" className="text-xs font-bold text-[#2A8E9E] uppercase tracking-wider flex items-center gap-1.5">
                <Key size={11} /> Invite Code <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="org-code"
                type="text"
                value={setupOrgCode}
                onChange={e => setSetupOrgCode(e.target.value.toUpperCase())}
                placeholder="e.g. A1B2C3"
                maxLength={6}
                required
                className="bg-slate-50/60 border-slate-200 focus:border-[#2A8E9E] focus:ring-1 focus:ring-[#2A8E9E] text-sm h-11 text-slate-800 placeholder-slate-400 rounded-xl font-mono tracking-widest uppercase"
                disabled={setupLoading}
                autoFocus
              />
              <p className="text-[10px] text-slate-400">
                Enter the 6-character invite code provided by your organization owner.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4">
          <Button
            type="submit"
            disabled={!isValid || setupLoading}
            className="bg-[#2A8E9E] hover:bg-[#227582] text-white rounded-full px-6 h-11 font-bold text-xs shadow-md transition-all duration-200 hover:-translate-y-0.5 group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            Next Step <ArrowRight size={14} className="ml-1.5 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </form>
    </Card>
  );
}
