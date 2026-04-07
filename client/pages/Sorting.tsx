import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import Header from "@/components/Header";
import {
  ArrayElement,
  Step,
  bubbleSort,
  selectionSort,
  insertionSort,
  mergeSort,
  quickSort,
} from "@/utils/sortingAlgorithms";

type AlgorithmType = "bubble" | "selection" | "insertion" | "merge" | "quick";

export default function Sorting() {
  const [algorithm, setAlgorithm] = useState<AlgorithmType>("bubble");
  const [arraySize, setArraySize] = useState(30);
  const [speed, setSpeed] = useState(50);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [array, setArray] = useState<ArrayElement[]>([]);
  const [currentStep, setCurrentStep] = useState<Step | null>(null);
  const [stats, setStats] = useState({ comparisons: 0, swaps: 0 });
  const [completedSteps, setCompletedSteps] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const isPausedRef = useRef(false);

  // Initialize array
  useEffect(() => {
    generateNewArray();
  }, [arraySize]);

  const generateNewArray = () => {
    const newArray = Array.from({ length: arraySize }, (_, i) => ({
      value: Math.floor(Math.random() * 100) + 1,
      originalIndex: i,
    }));
    setArray(newArray);
    setCurrentStep(null);
    setStats({ comparisons: 0, swaps: 0 });
    setCompletedSteps(0);
  };

  const getSortingFunction = () => {
    switch (algorithm) {
      case "bubble":
        return bubbleSort;
      case "selection":
        return selectionSort;
      case "insertion":
        return insertionSort;
      case "merge":
        return mergeSort;
      case "quick":
        return quickSort;
      default:
        return bubbleSort;
    }
  };

  const handleSort = useCallback(async () => {
    if (isRunning) return;

    setIsRunning(true);
    setIsPaused(false);
    isPausedRef.current = false;
    abortRef.current = new AbortController();

    let comparisons = 0;
    let swaps = 0;
    let lastStep: Step | null = null;

    const sortingFunction = getSortingFunction();

    try {
      await sortingFunction([...array], async (step) => {
        if (abortRef.current?.signal.aborted) return;

        if (step.comparingIndices.length > 0) {
          comparisons++;
        }
        if (step.swappingIndices.length > 0) {
          swaps++;
        }

        lastStep = step;
        setStats({ comparisons, swaps });
        setCurrentStep(step);
        setCompletedSteps((prev) => prev + 1);

        // Wait based on speed and pause state
        const delayMs = Math.max(10, 101 - speed);
        let elapsed = 0;
        while (elapsed < delayMs) {
          if (isPausedRef.current) {
            await new Promise((resolve) => setTimeout(resolve, 50));
          } else {
            const remaining = delayMs - elapsed;
            await new Promise((resolve) => setTimeout(resolve, Math.min(50, remaining)));
            elapsed += 50;
          }
        }
      });

      if (lastStep) {
        setArray(lastStep.array);
      }
    } catch (error) {
      console.error("Sort error:", error);
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, array, speed, getSortingFunction]);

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
      bubble: "Bubble Sort",
      selection: "Selection Sort",
      insertion: "Insertion Sort",
      merge: "Merge Sort",
      quick: "Quick Sort",
    };
    return names[algorithm];
  };

  const getAlgorithmDescription = () => {
    const descriptions: Record<AlgorithmType, string> = {
      bubble: "Compares adjacent elements and swaps them if in wrong order",
      selection: "Finds minimum element and moves it to sorted portion",
      insertion: "Inserts each element into its correct position",
      merge: "Divides array and merges sorted subarrays",
      quick: "Uses pivot to partition array recursively",
    };
    return descriptions[algorithm];
  };

  const maxValue = Math.max(...array.map((el) => el.value));

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50">
      <Header title="Sorting Algorithms" />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Algorithm Selection */}
              <div className="bg-white rounded-lg border border-purple-100 p-6 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-4">Algorithm</h3>
                <div className="space-y-2">
                  {(
                    [
                      { id: "bubble", name: "Bubble Sort" },
                      { id: "selection", name: "Selection Sort" },
                      { id: "insertion", name: "Insertion Sort" },
                      { id: "merge", name: "Merge Sort" },
                      { id: "quick", name: "Quick Sort" },
                    ] as const
                  ).map((algo) => (
                    <label
                      key={algo.id}
                      className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-purple-50 transition-colors"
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

              {/* Controls */}
              <div className="bg-white rounded-lg border border-purple-100 p-6 shadow-sm space-y-4">
                <div className="flex gap-2">
                  <button
                    onClick={handleSort}
                    disabled={isRunning}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Sort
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
              <div className="bg-white rounded-lg border border-purple-100 p-6 shadow-sm">
                <label className="block font-semibold text-gray-900 mb-3">
                  Array Size: <span className="text-purple-600">{arraySize}</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={arraySize}
                  onChange={(e) => setArraySize(parseInt(e.target.value))}
                  disabled={isRunning}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Speed */}
              <div className="bg-white rounded-lg border border-purple-100 p-6 shadow-sm">
                <label className="block font-semibold text-gray-900 mb-3">
                  Speed: <span className="text-blue-600">{speed}%</span>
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
              <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border border-purple-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Statistics</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Comparisons</p>
                    <p className="text-2xl font-bold text-purple-600">{stats.comparisons}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Swaps</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.swaps}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Steps</p>
                    <p className="text-2xl font-bold text-cyan-600">{completedSteps}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Visualization */}
          <div className="lg:col-span-3 space-y-8">
            {/* Info Card */}
            <div className="bg-white rounded-lg border border-purple-100 p-8 shadow-sm">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-gray-900">{getAlgorithmName()}</h2>
                <p className="text-gray-600">{getAlgorithmDescription()}</p>
              </div>
              {currentStep && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-900 font-medium">{currentStep.message}</p>
                </div>
              )}
            </div>

            {/* Visualization Area */}
            <div className="bg-white rounded-lg border border-purple-100 p-12 shadow-sm">
              <div className="flex items-end justify-center gap-1 h-96">
                {array.length > 0 ? (
                  array.map((element, index) => {
                    const height = (element.value / maxValue) * 100;
                    let barColor = "bg-gradient-to-t from-purple-500 to-purple-400";

                    if (currentStep) {
                      if (currentStep.sortedIndices.includes(index)) {
                        barColor = "bg-gradient-to-t from-green-500 to-green-400";
                      } else if (currentStep.comparingIndices.includes(index)) {
                        barColor = "bg-gradient-to-t from-orange-500 to-orange-400 animate-pulse-bar";
                      } else if (currentStep.swappingIndices.includes(index)) {
                        barColor = "bg-gradient-to-t from-red-500 to-red-400 animate-pulse-bar";
                      }
                    }

                    return (
                      <div
                        key={index}
                        className={`${barColor} rounded-t-lg transition-all duration-100 flex-1`}
                        style={{ height: `${height}%`, minHeight: "4px" }}
                        title={`Value: ${element.value}`}
                      />
                    );
                  })
                ) : (
                  <div className="text-gray-400">Loading visualization...</div>
                )}
              </div>
              <div className="text-center text-sm text-gray-500 mt-4">
                {array.length} elements
              </div>
            </div>

            {/* Algorithm Complexity */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border border-purple-200 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Complexity Analysis</h3>
              <div className="grid md:grid-cols-3 gap-6">
                {algorithm === "bubble" && (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Best Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n²)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Worst Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n²)</p>
                    </div>
                  </>
                )}
                {algorithm === "selection" && (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Best Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n²)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n²)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Worst Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n²)</p>
                    </div>
                  </>
                )}
                {algorithm === "insertion" && (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Best Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n²)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Worst Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n²)</p>
                    </div>
                  </>
                )}
                {algorithm === "merge" && (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Best Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n log n)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n log n)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Worst Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n log n)</p>
                    </div>
                  </>
                )}
                {algorithm === "quick" && (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Best Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n log n)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n log n)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Worst Case</p>
                      <p className="text-lg font-bold text-gray-900">O(n²)</p>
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
