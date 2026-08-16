'use client';

import { SimulationFrame, type SimulationStep } from './simulation-frame';
import { ArrowUp, ArrowDown } from 'lucide-react';

type Op = [string, string | number];

function generateStackSteps(ops: Op[]): SimulationStep[] {
  const steps: SimulationStep[] = [];
  const stack: (string | number)[] = [];

  steps.push({
    description: 'Empty stack. Ready for operations.',
    state: { stack: [], highlight: -1, op: null },
  });

  for (const op of ops) {
    const [action, value] = op;
    if (action === 'push') {
      stack.push(value);
      steps.push({
        description: `Push ${value} onto the stack. It's now on top.`,
        state: { stack: [...stack], highlight: stack.length - 1, op: 'push' },
      });
    } else if (action === 'pop') {
      const popped = stack.pop();
      steps.push({
        description: `Pop ${popped} from the top of the stack.`,
        state: { stack: [...stack], highlight: stack.length, op: 'pop', popped },
      });
    }
  }

  steps.push({
    description: 'All operations complete. This is the final state of the stack.',
    state: { stack: [...stack], highlight: -1, op: null },
  });

  return steps;
}

export function StackSimulation({ config }: { config: Record<string, unknown> }) {
  const ops = (config.operations as Op[]) ?? [['push', 5], ['push', 3], ['pop'], ['push', 7]];
  const steps = generateStackSteps(ops);

  return (
    <SimulationFrame title="Stack Visualization" steps={steps}>
      {(step) => {
        const state = step.state as { stack: (string | number)[]; highlight: number; op: string | null; popped?: string | number };
        return (
          <div className="flex flex-col items-center gap-3">
            {/* Stack container */}
            <div className="relative flex flex-col-reverse gap-1.5 p-3 border-2 border-dashed border-border rounded-lg min-h-[200px] min-w-[140px]">
              {state.stack.length === 0 && (
                <div className="text-muted-foreground text-sm h-20 flex items-center">Empty stack</div>
              )}
              {state.stack.map((val, i) => {
                const isTop = i === state.highlight;
                const isPopped = state.op === 'pop' && i === state.stack.length;
                return (
                  <div
                    key={i}
                    className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-mono text-sm transition-all duration-300 ${
                      isTop
                        ? 'bg-primary text-primary-foreground scale-105 shadow-lg'
                        : 'bg-muted text-foreground'
                    } ${isPopped ? 'opacity-0 -translate-y-4' : ''}`}
                    style={{ animation: isTop && state.op === 'push' ? 'fade-in-up 0.3s ease-out' : undefined }}
                  >
                    {val}
                    {isTop && state.op === 'push' && <ArrowUp className="w-3 h-3" />}
                  </div>
                );
              })}
              {/* Popped element animation */}
              {state.op === 'pop' && state.popped !== undefined && (
                <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-mono text-sm bg-destructive/20 text-destructive -translate-y-4 opacity-50">
                  {state.popped} <ArrowDown className="w-3 h-3" />
                </div>
              )}
            </div>
            <div className="text-xs text-muted-foreground">Top of stack is highlighted</div>
          </div>
        );
      }}
    </SimulationFrame>
  );
}
