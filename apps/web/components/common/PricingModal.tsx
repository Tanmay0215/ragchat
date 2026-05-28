"use client";

import React, { useState } from 'react';
import { Check, X, ArrowRight, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

interface PricingModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function PricingModal({ isOpen, onClose }: PricingModalProps) {
    const [annual, setAnnual] = useState(false);

    const plans = [
        {
            key: 'free',
            name: 'Free',
            monthly: 0,
            annualMonthly: 0,
            annualTotal: 0,
            highlight: false,
            badge: null,
            cta: 'Current Plan',
            ctaDisabled: true,
            features: [
                '1 chatbot',
                '200 messages / mo',
                '2 documents per bot',
                '5 MB max file size',
                '1 team member',
            ],
            missing: ['Analytics', 'Human handoff', 'Remove branding', 'Webhooks', 'Priority support'],
        },
        {
            key: 'pro',
            name: 'Pro',
            monthly: 19,
            annualMonthly: 15,
            annualTotal: 180,
            highlight: true,
            badge: 'Popular',
            cta: 'Upgrade to Pro',
            ctaDisabled: false,
            features: [
                '5 chatbots',
                '3,000 messages / mo',
                '20 documents per bot',
                '20 MB max file size',
                '5 team members',
                'Full analytics',
                'Human handoff inbox',
                'Tickets & bookings',
                'Remove branding',
            ],
            missing: ['Webhooks', 'Priority support'],
        },
        {
            key: 'scale',
            name: 'Scale',
            monthly: 49,
            annualMonthly: 39,
            annualTotal: 468,
            highlight: false,
            badge: null,
            cta: 'Upgrade to Scale',
            ctaDisabled: false,
            features: [
                'Unlimited chatbots',
                '15,000 messages / mo',
                'Unlimited documents',
                '50 MB max file size',
                'Unlimited team members',
                'Full analytics',
                'Human handoff inbox',
                'Tickets & bookings',
                'Remove branding',
                'Webhook notifications',
                'Priority support',
            ],
            missing: [],
        },
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 8 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 8 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden max-w-3xl w-full z-10 relative text-slate-900 max-h-[90vh] overflow-y-auto"
                    >
                        {/* Close */}
                        <button
                            onClick={onClose}
                            className="absolute right-5 top-5 w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors z-10"
                        >
                            <X size={14} />
                        </button>

                        <div className="p-6 sm:p-8">
                            {/* Header */}
                            <div className="text-center mb-6">
                                <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#2A8E9E] mb-2">
                                    <Zap size={11} /> Pricing Tiers
                                </div>
                                <h3 className="text-xl sm:text-2xl font-black text-slate-900">Scale with your support volume</h3>
                                <p className="text-xs text-slate-500 mt-1.5 font-medium">Predictable pricing. No hidden fees. Cancel anytime.</p>
                            </div>

                            {/* Billing toggle */}
                            <div className="flex justify-center mb-6">
                                <div className="inline-flex items-center gap-1 bg-slate-100 rounded-full p-1 text-xs font-semibold">
                                    <button
                                        onClick={() => setAnnual(false)}
                                        className={`px-4 py-1.5 rounded-full transition-all ${!annual ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                                    >
                                        Monthly
                                    </button>
                                    <button
                                        onClick={() => setAnnual(true)}
                                        className={`px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${annual ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                                    >
                                        Annual
                                        <span className="bg-[#2A8E9E] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">Save 20%</span>
                                    </button>
                                </div>
                            </div>

                            {/* Plan cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {plans.map((plan) => (
                                    <div
                                        key={plan.key}
                                        className={`relative rounded-2xl border flex flex-col p-5 ${
                                            plan.highlight
                                                ? 'border-[#2A8E9E] ring-1 ring-[#2A8E9E] bg-[#f7fbfc]'
                                                : 'border-slate-200 bg-white'
                                        }`}
                                    >
                                        {plan.badge && (
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#2A8E9E] text-white text-[9px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full whitespace-nowrap">
                                                {plan.badge}
                                            </div>
                                        )}

                                        <div className="mb-4 mt-1">
                                            <h4 className={`text-[10px] font-extrabold uppercase tracking-widest mb-2 ${plan.highlight ? 'text-[#2A8E9E]' : 'text-slate-400'}`}>
                                                {plan.name}
                                            </h4>
                                            <div className="flex items-baseline gap-1">
                                                <span className="text-2xl font-black text-slate-900">
                                                    ${annual && plan.annualMonthly > 0 ? plan.annualMonthly : plan.monthly}
                                                </span>
                                                <span className="text-[10px] text-slate-400 font-bold">/ mo</span>
                                            </div>
                                            {annual && plan.annualTotal > 0 && (
                                                <p className="text-[10px] text-slate-400 mt-0.5">Billed ${plan.annualTotal}/year</p>
                                            )}
                                        </div>

                                        <div className="flex-1 space-y-1.5 mb-4">
                                            {plan.features.map((f) => (
                                                <div key={f} className="flex items-start gap-1.5 text-[11px] text-slate-600 font-medium">
                                                    <Check size={11} className="text-[#2A8E9E] mt-0.5 shrink-0" />
                                                    <span>{f}</span>
                                                </div>
                                            ))}
                                            {plan.missing.map((f) => (
                                                <div key={f} className="flex items-start gap-1.5 text-[11px] text-slate-300 font-medium">
                                                    <X size={11} className="mt-0.5 shrink-0" />
                                                    <span>{f}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {plan.ctaDisabled ? (
                                            <Button
                                                disabled
                                                className="w-full h-8 text-[10px] font-bold rounded-full bg-slate-100 border text-slate-400 cursor-not-allowed"
                                            >
                                                {plan.cta}
                                            </Button>
                                        ) : (
                                            <Link href="/signup" onClick={onClose}>
                                                <Button
                                                    className={`w-full h-8 text-[10px] font-bold rounded-full flex items-center justify-center gap-1 ${
                                                        plan.highlight
                                                            ? 'bg-[#2A8E9E] hover:bg-[#227582] text-white'
                                                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                                                    }`}
                                                >
                                                    {plan.cta} <ArrowRight size={11} />
                                                </Button>
                                            </Link>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <p className="text-center text-[10px] text-slate-400 font-medium mt-5">
                                All paid plans include a 14-day free trial. No credit card required.{' '}
                                <Link href="/pricing" onClick={onClose} className="text-[#2A8E9E] hover:underline">
                                    Full comparison →
                                </Link>
                            </p>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
