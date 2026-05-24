import React from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';

// Inline Close Icon helper
function X({ size }: { size: number }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    );
}

interface PricingModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function PricingModal({ isOpen, onClose }: PricingModalProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Background Overlay */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                    />

                    {/* Modal Container */}
                    <motion.div 
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="bg-card rounded-[2rem] border shadow-2xl overflow-hidden max-w-3xl w-full p-6 md:p-8 z-10 relative text-foreground"
                    >
                        <button 
                            onClick={onClose}
                            className="absolute right-5 top-5 w-8 h-8 rounded-full bg-background border flex items-center justify-center text-muted-foreground hover:text-foreground shadow-sm"
                        >
                            <X size={14} />
                        </button>

                        <div className="text-center mb-8">
                            <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-indigo-600 mb-1">PRICING TIERS</div>
                            <h3 className="text-xl font-black text-foreground">Scale RAGChat with your Support Volume</h3>
                            <p className="text-xs text-muted-foreground mt-1">Upgrade your company allowance. Select a tier tailored to your inbox.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                            {/* Free plan card */}
                            <Card className="bg-card border rounded-2xl flex flex-col justify-between p-5 relative">
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-extrabold text-xs text-muted-foreground uppercase tracking-wider">Free</h4>
                                        <div className="flex items-baseline mt-1.5">
                                            <span className="text-2xl font-black text-foreground">$0</span>
                                            <span className="text-[10px] text-muted-foreground font-bold ml-1">/ month</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2 border-t pt-3 text-[10px] text-muted-foreground font-medium">
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 1 Chatbot</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 200 Msg allowance / mo</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 2 documents limit</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 1 seat member</div>
                                    </div>
                                </div>
                                <Button disabled className="w-full mt-6 h-8 text-[10px] font-bold rounded-full bg-muted border text-muted-foreground">
                                    Current Plan
                                </Button>
                            </Card>

                            {/* Pro plan card */}
                            <Card className="bg-card border-2 border-indigo-650 rounded-2xl flex flex-col justify-between p-5 relative shadow-md shadow-indigo-500/5">
                                <div className="absolute top-2.5 right-2.5 bg-indigo-50 text-indigo-600 text-[8px] font-extrabold tracking-wider px-2 py-0.5 rounded-full uppercase border border-indigo-100">
                                    Popular
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-extrabold text-xs text-indigo-600 uppercase tracking-wider">Pro</h4>
                                        <div className="flex items-baseline mt-1.5">
                                            <span className="text-2xl font-black text-foreground">$19</span>
                                            <span className="text-[10px] text-muted-foreground font-bold ml-1">/ month</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2 border-t pt-3 text-[10px] text-muted-foreground font-medium">
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 3,000 Msg allowance / mo</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 20 documents limit</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 5 team members</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Ticket & Booking system</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Remove branding</div>
                                    </div>
                                </div>
                                <Button onClick={onClose} className="w-full mt-6 h-8 text-[10px] font-bold rounded-full bg-indigo-600 hover:bg-indigo-700 text-white">
                                    Upgrade
                                </Button>
                            </Card>

                            {/* Scale plan card */}
                            <Card className="bg-card border rounded-2xl flex flex-col justify-between p-5 relative">
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-extrabold text-xs text-muted-foreground uppercase tracking-wider">Scale</h4>
                                        <div className="flex items-baseline mt-1.5">
                                            <span className="text-2xl font-black text-foreground">$49</span>
                                            <span className="text-[10px] text-muted-foreground font-bold ml-1">/ month</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2 border-t pt-3 text-[10px] text-muted-foreground font-medium">
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> 15,000 Msg allowance / mo</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Unlimited documents</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Unlimited seat members</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Ticket & Booking system</div>
                                        <div className="flex items-center gap-1.5"><Check size={12} className="text-indigo-600" /> Priority support</div>
                                    </div>
                                </div>
                                <Button onClick={onClose} className="w-full mt-6 h-8 text-[10px] font-bold rounded-full bg-slate-800 hover:bg-slate-900 text-white">
                                    Upgrade
                                </Button>
                            </Card>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
