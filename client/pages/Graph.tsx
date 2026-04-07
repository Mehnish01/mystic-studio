import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import Header from "@/components/Header";
import {
  GraphStep,
  Node,
  Edge,
  generateGraphNodes,
  generateGraphEdges,
  bfs,
  dfs,
} from "@/utils/graphAlgorithms";

type AlgorithmType = "bfs" | "dfs";

export default function Graph() {
  const [algorithm, setAlgorithm] = useState<AlgorithmType>("bfs");
  const [nodeCount, setNodeCount] = useState(8);
  const [speed, setSpeed] = useState(50);
  const [startNode, setStartNode] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [currentStep, setCurrentStep] = useState<GraphStep | null>(null);
  const [stats, setStats] = useState({ visitedCount: 0, visitOrder: "" });
  const abortRef = useRef<AbortController | null>(null);
  const isPausedRef = useRef(false);

  // Initialize graph
  useEffect(() => {
    generateNewGraph();
  }, [nodeCount]);

  const generateNewGraph = () => {
    const newNodes = generateGraphNodes(nodeCount);
    const newEdges = generateGraphEdges(nodeCount);
    setNodes(newNodes);
    setEdges(newEdges);
    setCurrentStep(null);
    setStats({ visitedCount: 0, visitOrder: "" });
    setStartNode(0);
  };

  const getTraversalFunction = () => {
    switch (algorithm) {
      case "bfs":
        return bfs;
      case "dfs":
        return dfs;
      default:
        return bfs;
    }
  };

  const handleTraverse = useCallback(async () => {
    if (isRunning) return;

    setIsRunning(true);
    setIsPaused(false);
    isPausedRef.current = false;
    abortRef.current = new AbortController();

    let lastStep: GraphStep | null = null;

    const traversalFunction = getTraversalFunction();

    try {
      await traversalFunction(nodes, edges, startNode, async (step) => {
        if (abortRef.current?.signal.aborted) return;

        lastStep = step;
        setStats({
          visitedCount: step.visitedNodes.length,
          visitOrder: step.visitedNodes.join(" → "),
        });
        setCurrentStep(step);

        // Wait based on speed and pause state
        const delayMs = Math.max(10, 101 - speed);
        let elapsed = 0;
        while (elapsed < delayMs) {
          if (isPausedRef.current) {
            await new Promise((resolve) => setTimeout(resolve, 50));
          } else {
            const remaining = delayMs - elapsed;
            await new Promise((resolve) =>
              setTimeout(resolve, Math.min(50, remaining))
            );
            elapsed += 50;
          }
        }
      });
    } catch (error) {
      console.error("Traversal error:", error);
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, nodes, edges, startNode, speed, getTraversalFunction]);

  const handlePauseResume = () => {
    isPausedRef.current = !isPausedRef.current;
    setIsPaused(isPausedRef.current);
  };

  const handleReset = () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    setIsRunning(false);
    setIsPaused(false);
    generateNewGraph();
  };

  const getAlgorithmName = () => {
    const names: Record<AlgorithmType, string> = {
      bfs: "Breadth-First Search (BFS)",
      dfs: "Depth-First Search (DFS)",
    };
    return names[algorithm];
  };

  const getAlgorithmDescription = () => {
    const descriptions: Record<AlgorithmType, string> = {
      bfs: "Explores graph level by level using a queue (FIFO)",
      dfs: "Explores graph depth-first using a stack (LIFO)",
    };
    return descriptions[algorithm];
  };

  const getNodeColor = (nodeId: number) => {
    if (!currentStep) return "fill-blue-400";
    if (currentStep.visitedNodes.includes(nodeId)) {
      return "fill-green-500";
    }
    if (currentStep.currentNode === nodeId) {
      return "fill-orange-500 animate-pulse-bar";
    }
    return "fill-blue-400";
  };

  const getEdgeOpacity = (edge: Edge) => {
    if (!currentStep) return "0.2";
    if (
      currentStep.visitedNodes.includes(edge.from) &&
      currentStep.visitedNodes.includes(edge.to)
    ) {
      return "0.6";
    }
    return "0.2";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-teal-50 to-emerald-50">
      <Header title="Graph Traversal" />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Algorithm Selection */}
              <div className="bg-white rounded-lg border border-cyan-100 p-6 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-4">Algorithm</h3>
                <div className="space-y-2">
                  {(
                    [
                      { id: "bfs", name: "BFS (Queue)" },
                      { id: "dfs", name: "DFS (Stack)" },
                    ] as const
                  ).map((algo) => (
                    <label
                      key={algo.id}
                      className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-cyan-50 transition-colors"
                    >
                      <input
                        type="radio"
                        name="algorithm"
                        value={algo.id}
                        checked={algorithm === algo.id}
                        onChange={(e) => {
                          setAlgorithm(e.target.value as AlgorithmType);
                          handleReset();
                        }}
                        disabled={isRunning}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">{algo.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Start Node */}
              <div className="bg-white rounded-lg border border-cyan-100 p-6 shadow-sm">
                <label className="block font-semibold text-gray-900 mb-3">
                  Start Node: <span className="text-cyan-600">{startNode}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max={nodeCount - 1}
                  value={startNode}
                  onChange={(e) => setStartNode(parseInt(e.target.value))}
                  disabled={isRunning}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Controls */}
              <div className="bg-white rounded-lg border border-cyan-100 p-6 shadow-sm space-y-4">
                <div className="flex gap-2">
                  <button
                    onClick={handleTraverse}
                    disabled={isRunning}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-white rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Traverse
                  </button>
                  <button
                    onClick={handlePauseResume}
                    disabled={!isRunning}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    <Pause className="w-4 h-4" />
                    {isPaused ? "Resume" : "Pause"}
                  </button>
                  <button
                    onClick={handleReset}
                    disabled={!isRunning && !currentStep}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </button>
                </div>
              </div>

              {/* Node Count */}
              <div className="bg-white rounded-lg border border-cyan-100 p-6 shadow-sm">
                <label className="block font-semibold text-gray-900 mb-3">
                  Nodes: <span className="text-cyan-600">{nodeCount}</span>
                </label>
                <input
                  type="range"
                  min="4"
                  max="12"
                  value={nodeCount}
                  onChange={(e) => setNodeCount(parseInt(e.target.value))}
                  disabled={isRunning}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Speed */}
              <div className="bg-white rounded-lg border border-cyan-100 p-6 shadow-sm">
                <label className="block font-semibold text-gray-900 mb-3">
                  Speed: <span className="text-teal-600">{speed}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={speed}
                  onChange={(e) => setSpeed(parseInt(e.target.value))}
                  disabled={isRunning}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Statistics */}
              <div className="bg-gradient-to-br from-cyan-50 to-teal-50 rounded-lg border border-cyan-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Statistics</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Visited Nodes</p>
                    <p className="text-2xl font-bold text-cyan-600">
                      {stats.visitedCount}
                    </p>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="bg-white rounded-lg border border-cyan-100 p-6 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-3">Legend</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                    <span className="text-xs text-gray-600">Unvisited</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                    <span className="text-xs text-gray-600">Current</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-xs text-gray-600">Visited</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Visualization */}
          <div className="lg:col-span-3 space-y-8">
            {/* Info Card */}
            <div className="bg-white rounded-lg border border-cyan-100 p-8 shadow-sm">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-gray-900">
                  {getAlgorithmName()}
                </h2>
                <p className="text-gray-600">{getAlgorithmDescription()}</p>
              </div>
              {currentStep && (
                <div className="mt-4 p-4 bg-teal-50 border border-teal-200 rounded-lg">
                  <p className="text-sm text-teal-900 font-medium">
                    {currentStep.message}
                  </p>
                </div>
              )}
            </div>

            {/* Graph Visualization */}
            <div className="bg-white rounded-lg border border-cyan-100 p-12 shadow-sm">
              <svg className="w-full h-96" viewBox="0 0 400 400">
                {/* Draw edges */}
                {edges.map((edge, idx) => {
                  const fromNode = nodes.find((n) => n.id === edge.from);
                  const toNode = nodes.find((n) => n.id === edge.to);
                  if (!fromNode || !toNode) return null;

                  return (
                    <g key={`edge-${idx}`}>
                      <line
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke="currentColor"
                        strokeWidth="2"
                        className={`text-gray-300 transition-opacity opacity-${getEdgeOpacity(
                          edge
                        )}`}
                        opacity={parseFloat(getEdgeOpacity(edge))}
                      />
                      {/* Arrow */}
                      <defs>
                        <marker
                          id={`arrowhead-${idx}`}
                          markerWidth="10"
                          markerHeight="10"
                          refX="9"
                          refY="3"
                          orient="auto"
                        >
                          <polygon
                            points="0 0, 10 3, 0 6"
                            fill="currentColor"
                            className="text-gray-300"
                          />
                        </marker>
                      </defs>
                    </g>
                  );
                })}

                {/* Draw nodes */}
                {nodes.map((node) => (
                  <g key={`node-${node.id}`}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="20"
                      className={`${getNodeColor(node.id)} transition-all`}
                    />
                    <text
                      x={node.x}
                      y={node.y}
                      textAnchor="middle"
                      dy="0.3em"
                      className="text-white font-bold text-sm"
                    >
                      {node.id}
                    </text>
                  </g>
                ))}
              </svg>
              <div className="text-center text-sm text-gray-500 mt-4">
                Graph with {nodeCount} nodes
              </div>
            </div>

            {/* Traversal Order */}
            <div className="bg-white rounded-lg border border-cyan-100 p-8 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Traversal Order
              </h3>
              <div className="p-4 bg-cyan-50 rounded-lg border border-cyan-200 min-h-12 flex items-center">
                {stats.visitOrder ? (
                  <p className="font-mono text-sm text-cyan-900 break-all">
                    {stats.visitOrder}
                  </p>
                ) : (
                  <p className="text-gray-400">Click "Traverse" to see the order</p>
                )}
              </div>
            </div>

            {/* Algorithm Details */}
            <div className="bg-gradient-to-br from-cyan-50 to-teal-50 rounded-lg border border-cyan-200 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Time Complexity
              </h3>
              <div className="grid md:grid-cols-3 gap-6">
                {algorithm === "bfs" && (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Time</p>
                      <p className="text-lg font-bold text-gray-900">O(V + E)</p>
                      <p className="text-xs text-gray-500 mt-1">V=vertices, E=edges</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Space</p>
                      <p className="text-lg font-bold text-gray-900">O(V)</p>
                      <p className="text-xs text-gray-500 mt-1">Queue storage</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Uses</p>
                      <p className="text-lg font-bold text-gray-900">Queue (FIFO)</p>
                      <p className="text-xs text-gray-500 mt-1">Level order</p>
                    </div>
                  </>
                )}
                {algorithm === "dfs" && (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Time</p>
                      <p className="text-lg font-bold text-gray-900">O(V + E)</p>
                      <p className="text-xs text-gray-500 mt-1">V=vertices, E=edges</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Space</p>
                      <p className="text-lg font-bold text-gray-900">O(V)</p>
                      <p className="text-xs text-gray-500 mt-1">Stack storage</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Uses</p>
                      <p className="text-lg font-bold text-gray-900">Stack (LIFO)</p>
                      <p className="text-xs text-gray-500 mt-1">Deep traversal</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
