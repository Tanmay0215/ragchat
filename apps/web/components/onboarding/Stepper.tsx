"use client";
import React from 'react';
import { Check } from 'lucide-react';

interface Step {
  title: string;
  desc: string;
}

interface StepperProps {
  currentStep: number;
  steps: Step[];
  maxStepReached: number;
  setCurrentStep: (step: number) => void;
}

export default function Stepper({ currentStep, steps, maxStepReached, setCurrentStep }: StepperProps) {
  const stepWidth = 100 / steps.length;
  const offset = stepWidth / 2;

  return (
    <div className="w-full max-w-3xl mb-12">
      <div className="flex items-center relative">
        {/* Connecting line constrained between first and last circle centers */}
        <div
          className="absolute top-[18px] -translate-y-1/2 h-[3px] z-0"
          style={{ left: `${offset}%`, right: `${offset}%` }}
        >
          <div className="w-full h-full bg-slate-200 rounded-full relative">
            <div
              className="absolute left-0 top-0 h-full bg-[#2A8E9E] rounded-full transition-all duration-500"
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        {steps.map((s, idx) => {
          const isActive = idx === currentStep;
          const isCompleted = idx < currentStep;
          const isNavigable = idx <= maxStepReached;

          return (
            <div
              key={idx}
              style={{ width: `${stepWidth}%` }}
              className={`flex flex-col items-center z-10 group ${isNavigable ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              onClick={() => isNavigable && setCurrentStep(idx)}
            >
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 border ${
                isActive
                ? 'bg-[#2A8E9E] text-white border-[#2A8E9E] ring-4 ring-[#2A8E9E]/20 scale-110 shadow-md'
                : isCompleted
                ? 'bg-white text-[#2A8E9E] border-[#2A8E9E] hover:border-[#227582] hover:text-[#227582]'
                : 'bg-white text-slate-400 border-slate-200'
              }`}>
                {isCompleted ? <Check size={14} strokeWidth={3} /> : idx + 1}
              </div>
              <span className={`text-[10px] font-bold mt-2.5 transition-colors duration-200 hidden sm:block text-center leading-tight ${
                isActive ? 'text-[#2A8E9E]' : isCompleted ? 'text-slate-600' : 'text-slate-400'
              }`}>
                {s.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
