'use client';

import { SimulationFrame, type SimulationStep } from './simulation-frame';

type BSTNode = {
  value: number;
  left: BSTNode | null;
  right: BSTNode | null;
  x: number;
  y: number;
  highlight?: 'current' | 'path' | 'found' | 'new';
};

type Op = [string, number];

function insertBST(root: BSTNode | null, value: number): BSTNode {
  if (!root) return { value, left: null, right: null, x: 0, y: 0 };
  if (value < root.value) root.left = insertBST(root.left, value);
  else if (value > root.value) root.right = insertBST(root.right, value);
  return root;
}

function searchBST(root: BSTNode | null, value: number): boolean {
  if (!root) return false;
  if (value === root.value) return true;
  if (value < root.value) return searchBST(root.left, value);
  return searchBST(root.right, value);
}

function assignPositions(node: BSTNode | null, x: number, y: number, width: number): void {
  if (!node) return;
  node.x = x;
  node.y = y;
  assignPositions(node.left, x - width / 2, y + 60, width / 2);
  assignPositions(node.right, x + width / 2, y + 60, width / 2);
}

function collectNodes(node: BSTNode | null, list: BSTNode[]): BSTNode[] {
  if (!node) return list;
  list.push(node);
  collectNodes(node.left, list);
  collectNodes(node.right, list);
  return list;
}

function generateBSTSteps(ops: Op[]): SimulationStep[] {
  const steps: SimulationStep[] = [];
  let root: BSTNode | null = null;

  steps.push({
    description: 'Empty BST. Ready for operations.',
    state: { nodes: [], edges: [], highlight: null },
  });

  for (const op of ops) {
    const [action, value] = op;
    if (action === 'insert') {
      // Simulate the path
      let current = root;
      const path: number[] = [];
      while (current) {
        path.push(current.value);
        if (value < current.value) current = current.left;
        else if (value > current.value) current = current.right;
        else break;
      }

      root = insertBST(root, value);
      assignPositions(root, 200, 30, 200);
      const nodes = collectNodes(root, []);

      steps.push({
        description: `Insert ${value}. Path: ${path.length ? path.join(' → ') : 'empty (new root)'}.`,
        state: {
          nodes: nodes.map(n => ({ ...n, highlight: n.value === value ? 'new' : undefined })),
          edges: getEdges(root),
        },
      });
    } else if (action === 'search') {
      let current = root;
      const path: BSTNode[] = [];
      while (current) {
        path.push(current);
        if (value === current.value) break;
        current = value < current.value ? current.left : current.right;
      }
      const found = path.length > 0 && path[path.length - 1].value === value;
      assignPositions(root, 200, 30, 200);
      const nodes = collectNodes(root, []);
      const pathValues = new Set(path.map(n => n.value));

      steps.push({
        description: found
          ? `Found ${value}! Traversed: ${path.map(n => n.value).join(' → ')}.`
          : `${value} not found in the BST.`,
        state: {
          nodes: nodes.map(n => ({
            ...n,
            highlight: n.value === value && found ? 'found' : pathValues.has(n.value) ? 'path' : undefined,
          })),
          edges: getEdges(root),
        },
      });
    }
  }

  steps.push({
    description: 'All operations complete. This is the final BST.',
    state: {
      nodes: collectNodes(root, []).map(n => ({ ...n, highlight: undefined })),
      edges: getEdges(root),
    },
  });

  return steps;
}

function getEdges(root: BSTNode | null): { from: BSTNode; to: BSTNode }[] {
  const edges: { from: BSTNode; to: BSTNode }[] = [];
  function traverse(node: BSTNode | null) {
    if (!node) return;
    if (node.left) {
      edges.push({ from: node, to: node.left });
      traverse(node.left);
    }
    if (node.right) {
      edges.push({ from: node, to: node.right });
      traverse(node.right);
    }
  }
  traverse(root);
  return edges;
}

export function BSTSimulation({ config }: { config: Record<string, unknown> }) {
  const ops = (config.operations as Op[]) ?? [['insert', 5], ['insert', 3], ['insert', 7], ['insert', 1], ['search', 3]];
  const steps = generateBSTSteps(ops);

  return (
    <SimulationFrame title="Binary Search Tree" steps={steps}>
      {(step) => {
        const state = step.state as {
          nodes: BSTNode[];
          edges: { from: BSTNode; to: BSTNode }[];
        };
        return (
          <div className="w-full h-full flex items-center justify-center">
            <svg width="400" height="280" className="max-w-full">
              {/* Edges */}
              {state.edges.map((edge, i) => (
                <line
                  key={i}
                  x1={edge.from.x}
                  y1={edge.from.y}
                  x2={edge.to.x}
                  y2={edge.to.y}
                  stroke="hsl(var(--border))"
                  strokeWidth="2"
                />
              ))}
              {/* Nodes */}
              {state.nodes.map((node, i) => {
                const color =
                  node.highlight === 'new' ? 'hsl(var(--success))' :
                  node.highlight === 'found' ? 'hsl(var(--success))' :
                  node.highlight === 'path' ? 'hsl(var(--warning))' :
                  node.highlight === 'current' ? 'hsl(var(--primary))' :
                  'hsl(var(--muted))';
                return (
                  <g key={i} style={{ transition: 'all 0.3s' }}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="18"
                      fill={color}
                      stroke="hsl(var(--border))"
                      strokeWidth="2"
                      className={node.highlight ? 'animate-pulse' : ''}
                    />
                    <text
                      x={node.x}
                      y={node.y + 5}
                      textAnchor="middle"
                      fill="hsl(var(--primary-foreground))"
                      fontSize="13"
                      fontWeight="bold"
                    >
                      {node.value}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        );
      }}
    </SimulationFrame>
  );
}
