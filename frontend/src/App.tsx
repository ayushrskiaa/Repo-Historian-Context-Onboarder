import { useState } from 'react';
import { Search, Github, Sparkles, FileCode, BarChart3 } from 'lucide-react';
import RepositoryInput from './components/RepositoryInput.tsx';
import AnalysisProgress from './components/AnalysisProgress.tsx';
import ResultsView from './components/ResultsView.tsx';
import type { AnalysisResult } from '@shared/types';

function App() {
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysisStart = (id: string) => {
    setAnalysisId(id);
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
  };

  const handleAnalysisComplete = (data: AnalysisResult) => {
    setResult(data);
    setIsAnalyzing(false);
  };

  const handleAnalysisError = (errorMessage: string) => {
    setError(errorMessage);
    setIsAnalyzing(false);
  };

  const handleReset = () => {
    setAnalysisId(null);
    setIsAnalyzing(false);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Repo-Historian
                </h1>
                <p className="text-sm text-gray-600">
                  AI-Powered Repository Analysis
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                <Github className="w-6 h-6" />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!result && !isAnalyzing && (
          <div className="animate-fade-in">
            {/* Hero Section */}
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Understand Any Codebase in Minutes
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Transform hours of manual code exploration into automated insights with
                AI-powered analysis, visual diagrams, and comprehensive onboarding guides.
              </p>
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="card text-center">
                <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <FileCode className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Smart Analysis</h3>
                <p className="text-gray-600 text-sm">
                  Automatically categorizes files, detects patterns, and identifies critical components
                </p>
              </div>

              <div className="card text-center">
                <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Visual Diagrams</h3>
                <p className="text-gray-600 text-sm">
                  Generates architecture, data flow, and dependency diagrams automatically
                </p>
              </div>

              <div className="card text-center">
                <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">AI Insights</h3>
                <p className="text-gray-600 text-sm">
                  Explains architectural decisions and provides refactoring suggestions
                </p>
              </div>
            </div>

            {/* Input Section */}
            <div className="max-w-3xl mx-auto">
              <RepositoryInput
                onAnalysisStart={handleAnalysisStart}
                onError={handleAnalysisError}
              />
            </div>

            {/* Error Display */}
            {error && (
              <div className="max-w-3xl mx-auto mt-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-red-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        Analysis Failed
                      </h3>
                      <p className="mt-1 text-sm text-red-700">{error}</p>
                      <button
                        onClick={handleReset}
                        className="mt-2 text-sm font-medium text-red-800 hover:text-red-900"
                      >
                        Try again
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analysis Progress */}
        {isAnalyzing && analysisId && (
          <AnalysisProgress
            analysisId={analysisId}
            onComplete={handleAnalysisComplete}
            onError={handleAnalysisError}
          />
        )}

        {/* Results */}
        {result && !isAnalyzing && (
          <ResultsView result={result} onReset={handleReset} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p className="text-sm">
              Built with ❤️ for the IBM Bob Hackathon 2026
            </p>
            <p className="text-xs mt-2">
              Powered by IBM watsonx AI • GitHub API • Mermaid.js
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

// Made with Bob
