import { Link } from "react-router-dom";
import { useState, useRef } from "react";
import {
  ArrowRight,
  BarChart3,
  Search,
  Network,
  Zap,
  Eye,
  Pause,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import AlgorithmCarousel from "@/components/AlgorithmCarousel";
import { useAuth } from "@/context/AuthContext";

export default function Index() {
  const { user, logout, isAuthenticated } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const featuresRef = useRef<HTMLElement>(null);

  const scrollToFeatures = () => {
    featuresRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-purple-50 to-blue-50">
      {/* Header/Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Algorithm Visualizer
            </h1>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-600 hover:text-gray-900 font-medium">
              Features
            </a>
            <a href="#algorithms" className="text-gray-600 hover:text-gray-900 font-medium">
              Algorithms
            </a>
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
                <button
                  onClick={logout}
                  className="px-4 py-2 bg-red-100 text-red-600 rounded-lg font-medium hover:bg-red-200 transition-colors flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/login"
                  className="px-4 py-2 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-purple-100 bg-white">
            <div className="max-w-7xl mx-auto px-6 py-4 space-y-4">
              <a href="#features" className="block text-gray-600 hover:text-gray-900 font-medium">
                Features
              </a>
              <a href="#algorithms" className="block text-gray-600 hover:text-gray-900 font-medium">
                Algorithms
              </a>
              {isAuthenticated ? (
                <>
                  <div className="text-sm text-gray-600">Welcome, {user?.name}</div>
                  <button
                    onClick={() => {
                      logout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 bg-red-100 text-red-600 rounded-lg font-medium hover:bg-red-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block px-4 py-2 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition-colors text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="block px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-medium hover:shadow-lg transition-shadow text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                  Watch Algorithms
                  <span className="block bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    Come to Life
                  </span>
                </h2>
                <p className="text-xl text-gray-600 leading-relaxed">
                  See exactly how algorithms work. Step through sorting, searching, and graph
                  traversal with real-time visual feedback. Adjust speed, pause, and reset
                  whenever you want.
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link
                  to={isAuthenticated ? "/sorting" : "/signup"}
                  className="px-8 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold hover:shadow-xl transition-all active:scale-95 flex items-center gap-2"
                >
                  {isAuthenticated ? "Explore Now" : "Get Started"}
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <button
                  onClick={scrollToFeatures}
                  className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:border-gray-400 transition-colors"
                >
                  Learn More
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-purple-600">5+</div>
                  <p className="text-sm text-gray-600">Sorting Algorithms</p>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-blue-600">2+</div>
                  <p className="text-sm text-gray-600">Search Methods</p>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-cyan-600">2+</div>
                  <p className="text-sm text-gray-600">Graph Traversals</p>
                </div>
              </div>
            </div>

            {/* Hero Visual - Carousel */}
            <AlgorithmCarousel />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} id="features" className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">Why Use This Visualizer?</h3>
            <p className="text-xl text-gray-600">
              Interactive learning tools for understanding algorithm behavior
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Eye,
                title: "Visual Learning",
                description: "See every step of the algorithm execution in real-time with color-coded elements",
              },
              {
                icon: Pause,
                title: "Interactive Control",
                description: "Pause, resume, and reset visualizations to examine specific moments",
              },
              {
                icon: Zap,
                title: "Adjustable Speed",
                description: "Speed up or slow down animations to match your learning pace",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="p-8 rounded-xl border border-purple-100 bg-gradient-to-br from-purple-50 to-blue-50 hover:shadow-lg transition-shadow"
              >
                <feature.icon className="w-12 h-12 text-purple-600 mb-4" />
                <h4 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h4>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Algorithms Section */}
      <section id="algorithms" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Algorithm Category</h3>
            <p className="text-xl text-gray-600">
              Start exploring different types of algorithms
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Sorting Algorithms */}
            <Link
              to={isAuthenticated ? "/sorting" : "/signup"}
              className="group cursor-pointer"
            >
              <div className="h-full p-8 rounded-xl border-2 border-transparent bg-gradient-to-br from-white to-purple-50 hover:border-purple-300 hover:shadow-xl transition-all">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BarChart3 className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-2xl font-bold text-gray-900 mb-3">Sorting Algorithms</h4>
                <p className="text-gray-600 mb-6">
                  Visualize how different sorting algorithms rearrange elements
                </p>
                <div className="space-y-2 mb-6">
                  {["Bubble Sort", "Selection Sort", "Insertion Sort", "Merge Sort", "Quick Sort"].map(
                    (algo, i) => (
                      <div key={i} className="text-sm text-gray-600 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                        {algo}
                      </div>
                    )
                  )}
                </div>
                <div className="flex items-center gap-2 text-purple-600 font-semibold group-hover:gap-3 transition-all">
                  Start Visualizing
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </Link>

            {/* Searching Algorithms */}
            <Link
              to={isAuthenticated ? "/searching" : "/signup"}
              className="group cursor-pointer"
            >
              <div className="h-full p-8 rounded-xl border-2 border-transparent bg-gradient-to-br from-white to-blue-50 hover:border-blue-300 hover:shadow-xl transition-all">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Search className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-2xl font-bold text-gray-900 mb-3">Searching Algorithms</h4>
                <p className="text-gray-600 mb-6">
                  Understand how search algorithms find elements efficiently
                </p>
                <div className="space-y-2 mb-6">
                  {["Linear Search", "Binary Search"].map(
                    (algo, i) => (
                      <div key={i} className="text-sm text-gray-600 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                        {algo}
                      </div>
                    )
                  )}
                </div>
                <div className="flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition-all">
                  Start Visualizing
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </Link>

            {/* Graph Algorithms */}
            <Link
              to={isAuthenticated ? "/graph" : "/signup"}
              className="group cursor-pointer"
            >
              <div className="h-full p-8 rounded-xl border-2 border-transparent bg-gradient-to-br from-white to-cyan-50 hover:border-cyan-300 hover:shadow-xl transition-all">
                <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Network className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-2xl font-bold text-gray-900 mb-3">Graph Traversal</h4>
                <p className="text-gray-600 mb-6">
                  Visualize how algorithms traverse and explore graph structures
                </p>
                <div className="space-y-2 mb-6">
                  {["Breadth-First Search", "Depth-First Search"].map(
                    (algo, i) => (
                      <div key={i} className="text-sm text-gray-600 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full"></div>
                        {algo}
                      </div>
                    )
                  )}
                </div>
                <div className="flex items-center gap-2 text-cyan-600 font-semibold group-hover:gap-3 transition-all">
                  Start Visualizing
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-r from-purple-600 to-blue-600">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-4xl font-bold text-white mb-6">Ready to Learn?</h3>
          <p className="text-xl text-purple-100 mb-8">
            Pick an algorithm category and start visualizing how they work
          </p>
          <Link
            to={isAuthenticated ? "/sorting" : "/signup"}
            className="inline-block px-8 py-4 bg-white text-purple-600 rounded-lg font-bold text-lg hover:shadow-xl transition-shadow"
          >
            {isAuthenticated ? "Start Exploring" : "Get Started Now"}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-gray-900 text-gray-400 border-t border-gray-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p>&copy; 2024 Algorithm Visualizer. Built for learners.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
            <a href="#" className="hover:text-white transition-colors">Docs</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
