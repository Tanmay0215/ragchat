"use client";
import React, { useState, useEffect } from 'react';
import { Bot, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInboxStore } from './inboxStore';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

import Stepper from '../onboarding/Stepper';
import StepOrganization from '../onboarding/StepOrganization';
import StepPersona from '../onboarding/StepPersona';
import StepKnowledge from '../onboarding/StepKnowledge';
import StepTemplates from '../onboarding/StepTemplates';
import StepReview from '../onboarding/StepReview';

export default function SetupScreen() {
    const router = useRouter();
    const {
        setupName,
        setSetupName,
        setupFiles,
        setSetupFiles,
        setupLink,
        setSetupLink,
        setupTemplates,
        setSetupTemplates,
        setupLoading,
        handleSetupSubmit,
        handleSignOut,
        setupOrgType,
        setSetupOrgType,
        setupOrgName,
        setSetupOrgName,
        setupOrgCode,
        setSetupOrgCode,
    } = useInboxStore();

    const [currentStep, setCurrentStep] = useState(0);
    const [maxStepReached, setMaxStepReached] = useState(0);

    useEffect(() => {
        if (currentStep > maxStepReached) {
            setMaxStepReached(currentStep);
        }
    }, [currentStep, maxStepReached]);

    const [welcomeMessage, setWelcomeMessage] = useState('Hello! I am your AI Support Assistant. How can I help you today?');

    const onSignOut = () => {
        handleSignOut(() => router.push('/login'));
    };

    const toggleTemplate = (templateId: string) => {
        if (setupTemplates.includes(templateId)) {
            setSetupTemplates(setupTemplates.filter(id => id !== templateId));
        } else {
            setSetupTemplates([...setupTemplates, templateId]);
        }
    };

    const steps = [
        { title: 'Organization', desc: 'Set up your workspace' },
        { title: 'Assistant Persona', desc: 'Define your AI identity' },
        { title: 'Knowledge Base', desc: 'Upload materials (Optional)' },
        { title: 'Starter Templates', desc: 'Preload standard guides' },
        { title: 'Interactive Review', desc: 'Interactive live preview' },
    ];

    const nextStep = () => {
        if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
    };

    const prevStep = () => {
        if (currentStep > 0) setCurrentStep(currentStep - 1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await handleSetupSubmit();
    };

    return (
        <div className="min-h-screen bg-[#F4F7F8] text-slate-800 flex flex-col items-center justify-between p-6 md:p-12 relative overflow-hidden select-none selection:bg-[#2A8E9E] selection:text-white">
            <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] rounded-full bg-[#2A8E9E]/10 blur-[130px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-slate-200/50 blur-[120px] pointer-events-none" />

            <header className="w-full max-w-3xl flex items-center justify-between z-10 mb-8">
                <div className="flex items-center gap-3">
                    <div className="bg-[#2A8E9E] text-white p-2.5 rounded-xl shadow-md">
                        <Bot className="h-5 w-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="font-extrabold text-xl tracking-tight text-slate-900">RAGChat</h1>
                        <p className="text-[9px] text-[#2A8E9E] uppercase tracking-[0.2em] font-bold">Onboarding Setup</p>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    onClick={onSignOut}
                    size="sm"
                    className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-100 transition-all duration-200 rounded-full px-4"
                >
                    <LogOut size={13} className="mr-1.5" /> Sign Out
                </Button>
            </header>

            <main className="w-full max-w-3xl flex-1 flex flex-col items-center justify-center z-10 py-2">
                <Stepper
                    currentStep={currentStep}
                    steps={steps}
                    maxStepReached={maxStepReached}
                    setCurrentStep={setCurrentStep}
                />

                <div className="w-full flex items-center justify-center min-h-[380px] sm:min-h-[460px]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ x: 12, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -12, opacity: 0 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className="w-full flex justify-center"
                        >
                            {currentStep === 0 && (
                                <StepOrganization
                                    setupOrgType={setupOrgType}
                                    setSetupOrgType={setSetupOrgType}
                                    setupOrgName={setupOrgName}
                                    setSetupOrgName={setSetupOrgName}
                                    setupOrgCode={setupOrgCode}
                                    setSetupOrgCode={setSetupOrgCode}
                                    setupLoading={setupLoading}
                                    nextStep={nextStep}
                                />
                            )}

                            {currentStep === 1 && (
                                <StepPersona
                                    setupName={setupName}
                                    setSetupName={setSetupName}
                                    welcomeMessage={welcomeMessage}
                                    setWelcomeMessage={setWelcomeMessage}
                                    setupLoading={setupLoading}
                                    nextStep={nextStep}
                                />
                            )}

                            {currentStep === 2 && (
                                <StepKnowledge
                                    setupFiles={setupFiles}
                                    setSetupFiles={setSetupFiles}
                                    setupLink={setupLink}
                                    setSetupLink={setSetupLink}
                                    setupLoading={setupLoading}
                                    nextStep={nextStep}
                                    prevStep={prevStep}
                                />
                            )}

                            {currentStep === 3 && (
                                <StepTemplates
                                    setupTemplates={setupTemplates}
                                    toggleTemplate={toggleTemplate}
                                    setupLoading={setupLoading}
                                    nextStep={nextStep}
                                    prevStep={prevStep}
                                />
                            )}

                            {currentStep === 4 && (
                                <StepReview
                                    setupName={setupName}
                                    welcomeMessage={welcomeMessage}
                                    setupLink={setupLink}
                                    setupFiles={setupFiles}
                                    setupTemplates={setupTemplates}
                                    setupLoading={setupLoading}
                                    prevStep={prevStep}
                                    handleSubmit={handleSubmit}
                                />
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>

            <footer className='text-sm mt-8'>
                <span>© {new Date().getFullYear()} RAGChat Inc. All rights reserved.</span>
            </footer>
        </div>
    );
}
