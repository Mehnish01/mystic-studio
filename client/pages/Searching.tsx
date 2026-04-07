import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import Header from "@/components/Header";
import {
  SearchStep,
  linearSearch,
  binarySearch,
} from "@/utils/searchingAlgorithms";

type AlgorithmType = "linear" | "binary";

export default function Searching() {
  const [algorithm, setAlgorithm] = useState<AlgorithmType>("linear");
  const [arraySize, setArraySize] = useState(20);
  const [speed, setSpeed] = useState(50);
  const [target, setTarget] = useState(45);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [array, setArray] = useState<number[]>([]);
  const [currentStep, setCurrentStep] = useState<SearchStep | null>(null);
  const [stats, setStats] = useState({ checks: 0, found: false });
  const abortRef = useRef<AbortController | null>(null);
  const isPausedRef = useRef(false);

  // Initialize array
  useEffect(() => {
    generateNewArray();
  }, [arraySize]);

  const generateNewArray = () => {
    const newArray = Array.from({ length: arraySize }, () =>
      Math.floor(Math.random() * 100) + 1
    );
    setArray(newArray);
    setCurrentStep(null);
    setStats({ checks: 0, found: false });
  };

  const getSearchFunction = () => {
    switch (algorithm) {
      case "linear":
        return linearSearch;
      case "binary":
        return binarySearch;
      default:
        return linearSearch;
    }
  };

  const handleSearch = useCallback(async () => {
    if (isRunning) return;

    setIsRunning(true);
    setIsPaused(false);
    isPausedRef.current = false;
    abortRef.current = new AbortController();

    let checks = 0;
    let lastStep: SearchStep | null = null;

    const searchFunction = getSearchFunction();

    try {
      await searchFunction(
        [...array],
        target,
        async (step) => {
          if (abortRef.current?.signal.aborted) return;

          checks++;
          lastStep = step;
          setStats({ checks, found: step.foundIndex !== null });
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
        }
      );

      if (lastStep) {
        setArray(lastStep.array);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, array, target, speed, getSearchFunction]);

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
    generateNewArray();
  };

  const getAlgorithmName = () => {
    const names: Record<AlgorithmType, string> = {
      linear: "Linear Search",
      binary: "Binary Search",
    };
    return names[algorithm];
  };

  const getAlgorithmDescription = () => {
    const descriptions: Record<AlgorithmType, string> = {
      linear: "Scans the array sequentially from start to end",
      binary: "Divides the sorted array in half to eliminate half of remaining elements",
    };
    return descriptions[algorithm];
  };

  const maxValue = Math.max(...array, 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50">
      <Header title="Searching Algorithms" />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Algorithm Selection */}
              <div className="bg-white rounded-lg border border-blue-100 p-6 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-4">Algorithm</h3>
                <div className="space-y-2">
                  {(
                    [
                      { id: "linear", name: "Linear Search" },
                      { id: "binary", name: "Binary Search" },
                    ] as const
                  ).map((algo) => (
                    <label
                      key={algo.id}
                      className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-blue-50 transition-colors"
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

              {/* Search Target */}
              <div className="bg-white rounded-lg border border-blue-100 p-6 shadow-sm">
                <label className="block font-semibold text-gray-900 mb-3">
                  Search Target: <span className="text-blue-600">{target}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={target}
                  onChange={(e) => setTarget(parseInt(e.target.value))}
                  disabled={isRunning}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Controls */}
              <div className="bg-white rounded-lg border border-blue-100 p-6 shadow-sm space-y-4">
                <div className="flex gap-2">
                  <button
                    onClick={handleSearch}
                    disabled={isRunning}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Search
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

              {/* Array Size */}
              <div className="bg-white rounded-lg border border-blue-100 p-6 shadow-sm">
                <label className="block font-semibold text-gray-900 mb-3">
                  Array Size: <span className="text-blue-600">{arraySize}</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={arraySize}
                  onChange={(e) => setArraySize(parseInt(e.target.value))}
                  disabled={isRunning}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Speed */}
              <div className="bg-white rounded-lg border border-blue-100 p-6 shadow-sm">
                <label className="block font-semibold text-gray-900 mb-3">
                  Speed: <span className="text-cyan-600">{speed}%</span>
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
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Statistics</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Checks</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.checks}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Status</p>
                    <p className="text-lg font-bold">
                      {stats.found ? (
                        <span className="text-green-600">Found!</span>
                      ) : currentStep?.isComplete ? (
                        <span className="text-orange-600">Not Found</span>
                      ) : (
                        <span className="text-gray-400">Searching...</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Visualization */}
          <div className="lg:col-span-3 space-y-8">
            {/* Info Card */}
            <div className="bg-white rounded-lg border border-blue-100 p-8 shadow-sm">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-gray-900">{getAlgorithmName()}</h2>
                <p className="text-gray-600">{getAlgorithmDescription()}</p>
              </div>
              {currentStep && (
                <div className="mt-4 p-4 bg-cyan-50 border border-cyan-200 rounded-lg">
                  <p className="text-sm text-cyan-900 font-medium">{currentStep.message}</p>
                </div>
              )}
            </div>

            {/* Visualization Area */}
            <div className="bg-white rounded-lg border border-blue-100 p-12 shadow-sm">
              <div className="flex items-end justify-center gap-1 h-96">
                {array.length > 0 ? (
                  array.map((value, index) => {
                    const height = (value / maxValue) * 100;
                    let barColor = "bg-gradient-to-t from-blue-500 to-blue-400";
                    let isHighlighted = false;

                    if (currentStep) {
                      if (currentStep.foundIndex === index) {
                        barColor = "bg-gradient-to-t from-green-500 to-green-400";
                        isHighlighted = true;
                      } else if (currentStep.checkedIndices.includes(index)) {
                        barColor = "bg-gradient-to-t from-orange-500 to-orange-400 animate-pulse-bar";
                        isHighlighted = true;
                      } else if (currentStep.eliminatedIndices.includes(index)) {
                        barColor = "bg-gradient-to-t from-gray-300 to-gray-200";
                      } else if (currentStep.currentIndex === index) {
                        barColor =
                          "bg-gradient-to-t from-cyan-500 to-cyan-400 animate-pulse-bar";
                        isHighlighted = true;
                      }
                    }

                    return (
                      <div
                        key={index}
                        className={`${barColor} rounded-t-lg transition-all flex-1 relative group`}
                        style={{ height: `${height}%`, minHeight: "4px" }}
                        title={`Value: ${value}`}
                      >
                        {isHighlighted && (
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                            {value}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-gray-400">Loading visualization...</div>
                )}
              </div>
              <div className="text-center text-sm text-gray-500 mt-4">
                {array.length} elements (searching for {target})
              </div>
            </div>

            {/* Algorithm Details */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-200 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Time Complexity
              </h3>
              <div className="grid md:grid-cols-3 gap-6">
                {algorithm === "linear" && (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Best Case</p>
                      <p className="text-lg font-bold text-gray-900">O(1)</p>
                      <p className="text-xs text-gray-500 mt-1">Found at start</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n)</p>
                      <p className="text-xs text-gray-500 mt-1">Found in middle</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Worst Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n)</p>
                      <p className="text-xs text-gray-500 mt-1">Not found</p>
                    </div>
                  </>
                )}
                {algorithm === "binary" && (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Best Case</p>
                      <p className="text-lg font-bold text-gray-900">O(1)</p>
                      <p className="text-xs text-gray-500 mt-1">Found at middle</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average Case</p>
                      <p className="text-lg font-bold text-gray-900">O(log n)</p>
                      <p className="text-xs text-gray-500 mt-1">Requires sorted array</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Worst Case</p>
                      <p className="text-lg font-bold text-gray-900">O(log n)</p>
                      <p className="text-xs text-gray-500 mt-1">Not found</p>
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
