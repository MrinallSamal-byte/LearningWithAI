'use client';

import { SimulationFrame, Bar, type SimulationStep, type GenerateStepsFn } from './simulation-frame';

const COLORS = {
  default: 'hsl(var(--chart-1))',
  comparing: 'hsl(var(--warning))',
  swapping: 'hsl(var(--destructive))',
  sorted: 'hsl(var(--success))',
  pivot: 'hsl(var(--accent))',
};

function bubbleSortSteps(arr: number[]): SimulationStep[] {
  const steps: SimulationStep[] = [];
  const a = [...arr];
  const n = a.length;
  const sorted: Set<number> = new Set();

  steps.push({
    description: `Starting bubble sort with array [${a.join(', ')}]. We compare adjacent pairs and swap if the left is bigger.`,
    state: { array: [...a], sorted: [], comparing: [] },
  highlight: [],
  } as unknown as SimulationStep);

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({
        description: `Compare ${a[j]} and ${a[j + 1]}.`,
        state: { array: [...a], sorted: Array.from(sorted), comparing: [j, j + 1] },
      } as unknown as SimulationStep);

      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        steps.push({
          description: `${a[j + 1]} > ${a[j]} was false before swap. Now we swap them.`,
          state: { array: [...a], sorted: Array.from(sorted), comparing: [j, j + 1], swapping: true },
        } as unknown as SimulationStep);
      }
    }
    sorted.add(n - i - 1);
    steps.push({
      description: `Element ${a[n - i - 1]} is now in its sorted position.`,
      state: { array: [...a], sorted: Array.from(sorted), comparing: [] },
    } as unknown as SimulationStep);
  }
  sorted.add(0);
  steps.push({
    description: `Bubble sort complete! The array is sorted: [${a.join(', ')}].`,
    state: { array: [...a], sorted: Array.from(sorted), comparing: [] },
  } as unknown as SimulationStep);

  return steps;
}

function selectionSortSteps(arr: number[]): SimulationStep[] {
  const steps: SimulationStep[] = [];
  const a = [...arr];
  const n = a.length;
  const sorted: Set<number> = new Set();

  steps.push({
    description: `Starting selection sort. We find the minimum element and move it to the front.`,
    state: { array: [...a], sorted: [], comparing: [] },
  } as unknown as SimulationStep);

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      steps.push({
        description: `Looking for minimum. Compare ${a[j]} with current min ${a[minIdx]}.`,
        state: { array: [...a], sorted: Array.from(sorted), comparing: [j, minIdx], pivot: i },
      } as unknown as SimulationStep);
      if (a[j] < a[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
    }
    sorted.add(i);
    steps.push({
      description: `Placed ${a[i]} at position ${i}. It's the minimum of the remaining elements.`,
      state: { array: [...a], sorted: Array.from(sorted), comparing: [], swapping: true },
    } as unknown as SimulationStep);
  }
  sorted.add(n - 1);
  steps.push({
    description: `Selection sort complete! Array: [${a.join(', ')}].`,
    state: { array: [...a], sorted: Array.from(sorted), comparing: [] },
  } as unknown as SimulationStep);
  return steps;
}

function insertionSortSteps(arr: number[]): SimulationStep[] {
  const steps: SimulationStep[] = [];
  const a = [...arr];
  const n = a.length;

  steps.push({
    description: `Starting insertion sort. We build the sorted portion one element at a time.`,
    state: { array: [...a], sorted: [0], comparing: [] },
  } as unknown as SimulationStep);

  for (let i = 1; i < n; i++) {
    const key = a[i];
    let j = i - 1;
    steps.push({
      description: `Take element ${key} and insert it into the sorted portion.`,
      state: { array: [...a], sorted: Array.from({ length: i }, (_, k) => k), comparing: [i], pivot: i },
    } as unknown as SimulationStep);

    while (j >= 0 && a[j] > key) {
      steps.push({
        description: `${a[j]} > ${key}, so shift ${a[j]} right.`,
        state: { array: [...a], sorted: Array.from({ length: i }, (_, k) => k), comparing: [j, j + 1] },
      } as unknown as SimulationStep);
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = key;
    steps.push({
      description: `Inserted ${key} at position ${j + 1}.`,
      state: { array: [...a], sorted: Array.from({ length: i + 1 }, (_, k) => k), comparing: [j + 1] },
    } as unknown as SimulationStep);
  }
  steps.push({
    description: `Insertion sort complete! Array: [${a.join(', ')}].`,
    state: { array: [...a], sorted: Array.from({ length: n }, (_, k) => k), comparing: [] },
  } as unknown as SimulationStep);
  return steps;
}

const generators: Record<string, GenerateStepsFn> = {
  bubble: (config) => bubbleSortSteps(config.array as number[] ?? [5, 2, 8, 1, 9, 3]),
  selection: (config) => selectionSortSteps(config.array as number[] ?? [5, 2, 8, 1, 9, 3]),
  insertion: (config) => insertionSortSteps(config.array as number[] ?? [5, 2, 8, 1, 9, 3]),
};

export function SortingSimulation({ config }: { config: Record<string, unknown> }) {
  const algorithm = (config.algorithm as string) ?? 'bubble';
  const arr = (config.array as number[]) ?? [5, 2, 8, 1, 9, 3];
  const generateSteps = generators[algorithm] ?? generators.bubble;
  const steps = generateSteps(config);

  return (
    <SimulationFrame title={`Sorting: ${algorithm} sort`} steps={steps}>
      {(step) => {
        const state = step.state as { array: number[]; sorted: number[]; comparing: number[]; swapping?: boolean; pivot?: number };
        return (
          <div className="flex items-end gap-2 sm:gap-3">
            {state.array.map((val, i) => {
              const isComparing = state.comparing?.includes(i);
              const isSorted = state.sorted?.includes(i);
              const isPivot = state.pivot === i;
              const color = isSorted
                ? COLORS.sorted
                : isComparing
                ? state.swapping
                  ? COLORS.swapping
                  : COLORS.comparing
                : isPivot
                ? COLORS.pivot
                : COLORS.default;
              return <Bar key={i} value={val} color={color} highlight={isComparing} />;
            })}
          </div>
        );
      }}
    </SimulationFrame>
  );
}
