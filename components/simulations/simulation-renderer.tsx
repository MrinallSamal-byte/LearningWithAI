'use client';

import { SortingSimulation } from './sorting-sim';
import { StackSimulation } from './stack-sim';
import { RecursionSimulation } from './recursion-sim';
import { BSTSimulation } from './bst-sim';
import type { SimulationConfig } from './simulation-frame';

export function SimulationRenderer({ config }: { config: SimulationConfig }) {
  switch (config.type) {
    case 'sorting':
      return <SortingSimulation config={config.config ?? {}} />;
    case 'stack':
      return <StackSimulation config={config.config ?? {}} />;
    case 'recursion':
      return <RecursionSimulation config={config.config ?? {}} />;
    case 'bst':
    case 'linkedlist':
      return <BSTSimulation config={config.config ?? {}} />;
    default:
      return (
        <div className="flex items-center justify-center h-full text-muted-foreground text-sm p-8 text-center">
          No simulation for this topic yet.
        </div>
      );
  }
}

export type { SimulationConfig };
