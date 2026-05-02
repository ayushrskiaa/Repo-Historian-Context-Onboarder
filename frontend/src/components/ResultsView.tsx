import { useState } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import type { AnalysisResult } from '@shared/types';

interface ResultsViewProps {
  result: AnalysisResult;
  onReset: () => void;
}

export default function ResultsView({ result, onReset }: ResultsViewProps) {
  const [activeTab] = useState<'overview'>('overview');

  const handleExport = () => {
    let markdown = `# ${result.repoInfo.name} - Analysis Report\n\n`;
    markdown += `**Repository**: ${result.repoInfo.url}\n`;
    markdown += `**Language**: ${result.repoInfo.language || 'Unknown'}\n\n`;
    
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.repoInfo.name}-analysis.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in">
      <div className="bg-white border-b border-gray-200 mb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button onClick={onReset} className="btn btn-secondary flex items-center space-x-2">
                <ArrowLeft className="w-4 h-4" />
                <span>New Analysis</span>
              </button>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{result.repoInfo.name}</h2>
                <p className="text-sm text-gray-600">{result.repoInfo.description}</p>
              </div>
            </div>
            <button onClick={handleExport} className="btn btn-primary flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Repository Statistics</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Files</span>
                  <span className="font-semibold">{result.structure.totalFiles}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Core Logic</span>
                  <span className="font-semibold">{result.structure.filesByCategory.CORE_LOGIC || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tests</span>
                  <span className="font-semibold">{result.structure.filesByCategory.TEST || 0}</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Detected Patterns</h3>
              {result.patterns.length > 0 ? (
                <div className="space-y-3">
                  {result.patterns.map((pattern, idx) => (
                    <div key={idx} className="border-l-4 border-primary-500 pl-4">
                      <h4 className="font-medium">{pattern.name}</h4>
                      <p className="text-sm text-gray-600">{pattern.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No patterns detected</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Made with Bob
