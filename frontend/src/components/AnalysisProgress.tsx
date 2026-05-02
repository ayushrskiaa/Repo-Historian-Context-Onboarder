import { useEffect, useState } from 'react';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { apiService } from '../services/api';
import type { AnalysisResult } from '@shared/types';

interface AnalysisProgressProps {
  analysisId: string;
  onComplete: (result: AnalysisResult) => void;
  onError: (error: string) => void;
}

export default function AnalysisProgress({ analysisId, onComplete, onError }: AnalysisProgressProps) {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('Starting analysis...');
  const [status, setStatus] = useState<'processing' | 'complete' | 'failed'>('processing');

  useEffect(() => {
    const pollAnalysis = async () => {
      try {
        const result = await apiService.pollAnalysis(
          analysisId,
          (prog, msg) => {
            setProgress(prog);
            setMessage(msg);
          }
        );
        
        setStatus('complete');
        setProgress(100);
        setMessage('Analysis complete!');
        onComplete(result);
      } catch (error: any) {
        setStatus('failed');
        setMessage(error.message || 'Analysis failed');
        onError(error.message || 'Analysis failed');
      }
    };

    pollAnalysis();
  }, [analysisId, onComplete, onError]);

  const getProgressColor = () => {
    if (status === 'failed') return 'bg-red-500';
    if (status === 'complete') return 'bg-green-500';
    return 'bg-primary-500';
  };

  const getIcon = () => {
    if (status === 'failed') return <XCircle className="w-8 h-8 text-red-500" />;
    if (status === 'complete') return <CheckCircle2 className="w-8 h-8 text-green-500" />;
    return <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />;
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="card">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            {getIcon()}
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {status === 'processing' && 'Analyzing Repository'}
            {status === 'complete' && 'Analysis Complete'}
            {status === 'failed' && 'Analysis Failed'}
          </h2>
          <p className="text-gray-600">{message}</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full ${getProgressColor()} transition-all duration-500 ease-out`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Progress Steps */}
        {status === 'processing' && (
          <div className="space-y-3">
            <ProgressStep
              label="Fetching repository"
              completed={progress > 10}
              active={progress <= 30}
            />
            <ProgressStep
              label="Analyzing structure"
              completed={progress > 30}
              active={progress > 10 && progress <= 60}
            />
            <ProgressStep
              label="Generating diagrams"
              completed={progress > 60}
              active={progress > 30 && progress <= 80}
            />
            <ProgressStep
              label="Creating documentation"
              completed={progress > 80}
              active={progress > 60 && progress <= 100}
            />
          </div>
        )}

        {status === 'complete' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <p className="text-green-800 font-medium">
              ✨ Your repository analysis is ready!
            </p>
          </div>
        )}

        {status === 'failed' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="text-red-800 font-medium">
              ❌ Something went wrong. Please try again.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface ProgressStepProps {
  label: string;
  completed: boolean;
  active: boolean;
}

function ProgressStep({ label, completed, active }: ProgressStepProps) {
  return (
    <div className="flex items-center space-x-3">
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
          completed
            ? 'bg-green-500'
            : active
            ? 'bg-primary-500 animate-pulse'
            : 'bg-gray-300'
        }`}
      >
        {completed && (
          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </div>
      <span
        className={`text-sm ${
          completed ? 'text-green-700 font-medium' : active ? 'text-primary-700 font-medium' : 'text-gray-500'
        }`}
      >
        {label}
      </span>
    </div>
  );
}

// Made with Bob
