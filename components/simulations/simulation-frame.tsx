'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, RotateCcw, Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

export type SimulationStep = {
  description: string;
  state: Record<string, unknown>;
  highlight?: string[];
};

export type SimulationConfig = {
  type: string;
  title?: string;
  config?: Record<string, unknown>;
};

export type SimulationData = {
  steps: SimulationStep[];
  title: string;
};

export type GenerateStepsFn = (config: Record<string, unknown>) => SimulationStep[];

export function SimulationFrame({
  title,
  steps,
  children,
  onStepChange,
}: {
  title: string;
  steps: SimulationStep[];
  children: (step: SimulationStep, stepIndex: number) => React.ReactNode;
  onStepChange?: (index: number) => void;
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxStep = steps.length - 1;

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const play = useCallback(() => {
    if (currentStep >= maxStep) {
      setCurrentStep(0);
    }
    setIsPlaying(true);
  }, [currentStep, maxStep]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const stepForward = useCallback(() => {
    setCurrentStep((s) => Math.min(s + 1, maxStep));
  }, [maxStep]);

  const stepBackward = useCallback(() => {
    setCurrentStep((s) => Math.max(s - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setCurrentStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (isPlaying) {
      clearTimer();
      intervalRef.current = setInterval(() => {
        setCurrentStep((s) => {
          if (s >= maxStep) {
            setIsPlaying(false);
            return s;
          }
          return s + 1;
        });
      }, 800 / speed);
    } else {
      clearTimer();
    }
    return clearTimer;
  }, [isPlaying, speed, maxStep, clearTimer]);

  useEffect(() => {
    onStepChange?.(currentStep);
  }, [currentStep, onStepChange]);

  const step = steps[currentStep];

  return (
    <div className="flex flex-col h-full bg-card/30 rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card/50">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-sm font-medium">{title}</span>
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          {currentStep + 1} / {steps.length}
        </span>
      </div>

      {/* Visualization area */}
      <div className="flex-1 p-4 overflow-auto min-h-[200px] flex items-center justify-center">
        {step && children(step, currentStep)}
      </div>

      {/* Step description */}
      {step?.description && (
        <div className="px-4 py-2 border-t border-border bg-background/50">
          <p className="text-sm text-muted-foreground">{step.description}</p>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-border bg-card/50">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={reset} title="Reset">
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={stepBackward} disabled={currentStep === 0} title="Step back">
          <SkipBack className="w-4 h-4" />
        </Button>
        <Button
          variant="default"
          size="icon"
          className="h-9 w-9 glow-primary"
          onClick={isPlaying ? pause : play}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={stepForward} disabled={currentStep >= maxStep} title="Step forward">
          <SkipForward className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-2 ml-2">
          <Gauge className="w-3.5 h-3.5 text-muted-foreground" />
          <Slider
            value={[speed]}
            min={0.25}
            max={4}
            step={0.25}
            onValueChange={(v) => setSpeed(v[0])}
            className="w-20"
          />
          <span className="text-xs text-muted-foreground tabular-nums w-8">{speed}x</span>
        </div>
      </div>
    </div>
  );
}

export function Bar({
  value,
  label,
  color,
  highlight,
  className,
  style,
}: {
  value: number | string;
  label?: string;
  color?: string;
  highlight?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={cn('flex flex-col items-center gap-1 transition-all duration-300', className)} style={style}>
      <div
        className={cn(
          'w-10 sm:w-12 rounded-t-md flex items-center justify-center text-sm font-bold transition-all duration-300',
          highlight ? 'ring-2 ring-primary scale-110' : ''
        )}
        style={{
          height: typeof value === 'number' ? `${Math.max(30, value * 28)}px` : '40px',
          backgroundColor: color ?? 'hsl(var(--primary))',
          color: 'hsl(var(--primary-foreground))',
        }}
      >
        {value}
      </div>
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
    </div>
  );
}
