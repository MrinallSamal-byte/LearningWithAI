'use client';

import { SimulationFrame, type SimulationStep } from './simulation-frame';

type Frame = {
  label: string;
  depth: number;
  status: 'calling' | 'returning' | 'returned';
  returnValue?: string;
};

function generateRecursionSteps(func: string, input: number): SimulationStep[] {
  const steps: SimulationStep[] = [];
  const frames: Frame[] = [];

  function factorial(n: number, depth: number): number {
    frames.push({ label: `factorial(${n})`, depth, status: 'calling' });
    steps.push({
      description: `Call factorial(${n}). Push this frame onto the call stack.`,
      state: { frames: frames.map(f => ({ ...f })), phase: 'calling' },
    });

    if (n <= 1) {
      frames[frames.length - 1].status = 'returning';
      frames[frames.length - 1].returnValue = '1';
      steps.push({
        description: `Base case: factorial(${n}) = 1. Return 1.`,
        state: { frames: frames.map(f => ({ ...f })), phase: 'returning' },
      });
      return 1;
    }

    const result = n * factorial(n - 1, depth + 1);
    frames[frames.length - 1].status = 'returning';
    frames[frames.length - 1].returnValue = String(result);
    steps.push({
      description: `factorial(${n}) returns ${n} * factorial(${n - 1}) = ${result}. Pop this frame.`,
      state: { frames: frames.map(f => ({ ...f })), phase: 'returning' },
    });
    return result;
  }

  function fibonacci(n: number, depth: number): number {
    frames.push({ label: `fib(${n})`, depth, status: 'calling' });
    steps.push({
      description: `Call fib(${n}). Push frame onto call stack.`,
      state: { frames: frames.map(f => ({ ...f })), phase: 'calling' },
    });

    if (n <= 1) {
      frames[frames.length - 1].status = 'returning';
      frames[frames.length - 1].returnValue = String(n);
      steps.push({
        description: `Base case: fib(${n}) = ${n}. Return ${n}.`,
        state: { frames: frames.map(f => ({ ...f })), phase: 'returning' },
      });
      return n;
    }

    const left = fibonacci(n - 1, depth + 1);
    const right = fibonacci(n - 2, depth + 1);
    const result = left + right;
    frames[frames.length - 1].status = 'returning';
    frames[frames.length - 1].returnValue = String(result);
    steps.push({
      description: `fib(${n}) = fib(${n - 1}) + fib(${n - 2}) = ${left} + ${right} = ${result}. Pop frame.`,
      state: { frames: frames.map(f => ({ ...f })), phase: 'returning' },
    });
    return result;
  }

  steps.push({
    description: `Starting ${func}(${input}). Watch how recursion builds up the call stack.`,
    state: { frames: [], phase: 'start' },
  });

  if (func === 'factorial') factorial(input, 0);
  else if (func === 'fibonacci') fibonacci(input, 0);
  else factorial(input, 0);

  steps.push({
    description: `Recursion complete! All frames have returned. The call stack is empty.`,
    state: { frames: [], phase: 'done' },
  });

  return steps;
}

export function RecursionSimulation({ config }: { config: Record<string, unknown> }) {
  const func = (config.function as string) ?? 'factorial';
  const input = (config.input as number) ?? 5;
  const steps = generateRecursionSteps(func, input);

  return (
    <SimulationFrame title={`Recursion: ${func}(${input})`} steps={steps}>
      {(step) => {
        const state = step.state as { frames: Frame[]; phase: string };
        return (
          <div className="flex flex-col items-center gap-3 w-full">
            <div className="flex flex-col-reverse gap-1.5 w-full max-w-sm">
              {state.frames.length === 0 && (
                <div className="text-muted-foreground text-sm h-20 flex items-center justify-center border-2 border-dashed border-border rounded-lg">
                  Call stack is empty
                </div>
              )}
              {state.frames.map((frame, i) => {
                const isTop = i === state.frames.length - 1;
                const isReturning = frame.status === 'returning';
                return (
                  <div
                    key={i}
                    className={`px-3 py-2 rounded-lg font-mono text-sm transition-all duration-300 ${
                      isReturning
                        ? 'bg-success/20 text-success border border-success/30'
                        : isTop
                        ? 'bg-primary/15 text-primary border border-primary/30'
                        : 'bg-muted text-muted-foreground'
                    }`}
                    style={{ marginLeft: `${frame.depth * 12}px` }}
                  >
                    <div className="flex items-center justify-between">
                      <span>{frame.label}</span>
                      {isReturning && frame.returnValue && (
                        <span className="text-xs">→ {frame.returnValue}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="text-xs text-muted-foreground">
              {state.phase === 'calling' ? 'Building up the call stack...' : 
               state.phase === 'returning' ? 'Returning values and unwinding...' :
               'Complete!'}
            </div>
          </div>
        );
      }}
    </SimulationFrame>
  );
}
