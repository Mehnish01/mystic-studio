import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CarouselItem {
  id: number;
  title: string;
  description: string;
  values: number[];
  color: string;
}

const carouselItems: CarouselItem[] = [
  {
    id: 1,
    title: "Bubble Sort",
    description: "Compares adjacent elements and swaps",
    values: [3, 1, 4, 1, 5, 9, 2, 6],
    color: "from-purple-500 to-purple-400",
  },
  {
    id: 2,
    title: "Quick Sort",
    description: "Partitions array around pivot",
    values: [7, 2, 8, 1, 6, 3, 5, 4],
    color: "from-blue-500 to-blue-400",
  },
  {
    id: 3,
    title: "Merge Sort",
    description: "Divides and merges sorted subarrays",
    values: [5, 3, 7, 2, 8, 1, 4, 6],
    color: "from-cyan-500 to-cyan-400",
  },
  {
    id: 4,
    title: "Binary Search",
    description: "Finds element in sorted array",
    values: [1, 2, 3, 4, 5, 6, 7, 8],
    color: "from-teal-500 to-teal-400",
  },
];

export default function AlgorithmCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);

  useEffect(() => {
    if (!isAutoPlay) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % carouselItems.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlay]);

  const goToPrevious = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? carouselItems.length - 1 : prev - 1
    );
    setIsAutoPlay(false);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % carouselItems.length);
    setIsAutoPlay(false);
  };

  const currentItem = carouselItems[currentIndex];
  const maxValue = Math.max(...currentItem.values);

  return (
    <div className="relative h-96">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-200 to-blue-200 rounded-2xl blur-3xl opacity-30"></div>
      
      {/* Main carousel content */}
      <div className="relative bg-white rounded-2xl shadow-2xl p-8 h-full flex flex-col justify-between border border-purple-100">
        {/* Header */}
        <div className="text-center mb-4">
          <h3 className="text-lg font-bold text-gray-900">{currentItem.title}</h3>
          <p className="text-sm text-gray-600">{currentItem.description}</p>
        </div>

        {/* Visualization */}
        <div className="flex-1 flex items-end justify-center gap-1 pb-8">
          {currentItem.values.map((height, i) => (
            <div
              key={i}
              className={`bg-gradient-to-t ${currentItem.color} rounded-t-lg transition-all animate-slide-in`}
              style={{ 
                height: `${(height / maxValue) * 100}%`,
                width: "12%",
                animationDelay: `${i * 50}ms`
              }}
            />
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Steps: <span className="font-bold text-gray-900">{Math.floor(Math.random() * 30) + 10}</span></span>
          <span className="text-gray-600">Comparisons: <span className="font-bold text-gray-900">{Math.floor(Math.random() * 50) + 20}</span></span>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goToPrevious}
        onMouseEnter={() => setIsAutoPlay(false)}
        onMouseLeave={() => setIsAutoPlay(true)}
        className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-16 bg-gradient-to-r from-purple-500 to-blue-500 text-white p-3 rounded-full hover:shadow-lg transition-all hover:scale-110 z-10"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        onClick={goToNext}
        onMouseEnter={() => setIsAutoPlay(false)}
        onMouseLeave={() => setIsAutoPlay(true)}
        className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-16 bg-gradient-to-r from-purple-500 to-blue-500 text-white p-3 rounded-full hover:shadow-lg transition-all hover:scale-110 z-10"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-16 flex gap-2">
        {carouselItems.map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setCurrentIndex(index);
              setIsAutoPlay(false);
            }}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentIndex
                ? "bg-purple-600 w-8"
                : "bg-gray-300 hover:bg-gray-400"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
