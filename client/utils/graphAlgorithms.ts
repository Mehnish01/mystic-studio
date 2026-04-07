export interface Node {
  id: number;
  x: number;
  y: number;
}

export interface Edge {
  from: number;
  to: number;
}

export interface GraphStep {
  nodes: Node[];
  edges: Edge[];
  visitedNodes: number[];
  currentNode: number | null;
  queueStack: number[];
  message: string;
  isComplete: boolean;
}

type GraphCallback = (step: GraphStep) => Promise<void>;

export function generateGraphNodes(count: number): Node[] {
  const nodes: Node[] = [];
  for (let i = 0; i < count; i++) {
    nodes.push({
      id: i,
      x: Math.cos((i / count) * 2 * Math.PI) * 150 + 200,
      y: Math.sin((i / count) * 2 * Math.PI) * 150 + 200,
    });
  }
  return nodes;
}

export function generateGraphEdges(nodeCount: number): Edge[] {
  const edges: Edge[] = [];
  // Create a connected graph with some random edges
  for (let i = 0; i < nodeCount; i++) {
    const nextNode = (i + 1) % nodeCount;
    edges.push({ from: i, to: nextNode });

    // Add some random edges
    if (Math.random() > 0.6 && i < nodeCount - 2) {
      const randomNode = Math.floor(Math.random() * nodeCount);
      if (randomNode !== i && randomNode !== nextNode) {
        edges.push({ from: i, to: randomNode });
      }
    }
  }
  return edges;
}

export async function bfs(
  nodes: Node[],
  edges: Edge[],
  startNode: number,
  onStep: GraphCallback
) {
  const visited: number[] = [];
  const queue: number[] = [startNode];
  const adjacencyList: Map<number, number[]> = new Map();

  // Build adjacency list
  nodes.forEach((node) => {
    adjacencyList.set(node.id, []);
  });

  edges.forEach((edge) => {
    const list = adjacencyList.get(edge.from) || [];
    list.push(edge.to);
    adjacencyList.set(edge.from, list);
  });

  while (queue.length > 0) {
    const currentNode = queue.shift()!;

    if (visited.includes(currentNode)) {
      continue;
    }

    visited.push(currentNode);

    await onStep({
      nodes,
      edges,
      visitedNodes: [...visited],
      currentNode,
      queueStack: [...queue],
      message: `Visiting node ${currentNode}. Queue: [${queue.join(", ")}]`,
      isComplete: false,
    });

    const neighbors = adjacencyList.get(currentNode) || [];
    for (const neighbor of neighbors) {
      if (!visited.includes(neighbor) && !queue.includes(neighbor)) {
        queue.push(neighbor);

        await onStep({
          nodes,
          edges,
          visitedNodes: [...visited],
          currentNode,
          queueStack: [...queue],
          message: `Added node ${neighbor} to queue. Queue: [${queue.join(", ")}]`,
          isComplete: false,
        });
      }
    }
  }

  await onStep({
    nodes,
    edges,
    visitedNodes: [...visited],
    currentNode: null,
    queueStack: [],
    message: `BFS complete! Visited ${visited.length} nodes in order: [${visited.join(", ")}]`,
    isComplete: true,
  });
}

export async function dfs(
  nodes: Node[],
  edges: Edge[],
  startNode: number,
  onStep: GraphCallback
) {
  const visited: number[] = [];
  const stack: number[] = [startNode];
  const adjacencyList: Map<number, number[]> = new Map();

  // Build adjacency list
  nodes.forEach((node) => {
    adjacencyList.set(node.id, []);
  });

  edges.forEach((edge) => {
    const list = adjacencyList.get(edge.from) || [];
    list.push(edge.to);
    adjacencyList.set(edge.from, list);
  });

  while (stack.length > 0) {
    const currentNode = stack[stack.length - 1];

    if (visited.includes(currentNode)) {
      stack.pop();
      continue;
    }

    visited.push(currentNode);

    await onStep({
      nodes,
      edges,
      visitedNodes: [...visited],
      currentNode,
      queueStack: [...stack],
      message: `Visiting node ${currentNode}. Stack: [${stack.join(", ")}]`,
      isComplete: false,
    });

    const neighbors = adjacencyList.get(currentNode) || [];
    let addedNeighbor = false;

    for (const neighbor of neighbors) {
      if (!visited.includes(neighbor) && !stack.includes(neighbor)) {
        stack.push(neighbor);
        addedNeighbor = true;

        await onStep({
          nodes,
          edges,
          visitedNodes: [...visited],
          currentNode,
          queueStack: [...stack],
          message: `Added node ${neighbor} to stack. Stack: [${stack.join(", ")}]`,
          isComplete: false,
        });
        break;
      }
    }

    if (!addedNeighbor) {
      stack.pop();

      await onStep({
        nodes,
        edges,
        visitedNodes: [...visited],
        currentNode,
        queueStack: [...stack],
        message: `Backtracking from node ${currentNode}. Stack: [${stack.join(", ")}]`,
        isComplete: false,
      });
    }
  }

  await onStep({
    nodes,
    edges,
    visitedNodes: [...visited],
    currentNode: null,
    queueStack: [],
    message: `DFS complete! Visited ${visited.length} nodes in order: [${visited.join(", ")}]`,
    isComplete: true,
  });
}
