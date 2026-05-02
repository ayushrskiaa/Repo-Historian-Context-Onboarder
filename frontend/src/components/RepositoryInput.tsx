import { useState } from 'react';
import { Search, Github, Loader2 } from 'lucide-react';
import { apiService } from '../services/api';

interface RepositoryInputProps {
  onAnalysisStart: (analysisId: string) => void;
  onError: (error: string) => void;
}

export default function RepositoryInput({ onAnalysisStart, onError }: RepositoryInputProps) {
  const [repoUrl, setRepoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateGithubUrl = (url: string): boolean => {
    const githubPattern = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;
    return githubPattern.test(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!repoUrl.trim()) {
      onError('Please enter a GitHub repository URL');
      return;
    }

    if (!validateGithubUrl(repoUrl)) {
      onError('Please enter a valid GitHub repository URL');
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiService.startAnalysis({
        repoUrl: repoUrl.trim(),
        options: {
          generateDiagrams: true,
          aiAnalysis: true
        }
      });

      onAnalysisStart(response.analysisId);
    } catch (error: any) {
      onError(error.response?.data?.message || error.message || 'Failed to start analysis');
    } finally {
      setIsLoading(false);
    }
  };

  const exampleRepos = [
    'https://github.com/expressjs/express',
    'https://github.com/facebook/react',
    'https://github.com/microsoft/vscode'
  ];

  return (
    <div className="card">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="repo-url" className="block text-sm font-medium text-gray-700 mb-2">
            GitHub Repository URL
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Github className="h-5 w-5 text-gray-400" />
            </div>
            <input
              id="repo-url"
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/owner/repository"
              className="input pl-10"
              disabled={isLoading}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || !repoUrl.trim()}
          className="btn btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Starting...</span>
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              <span>Analyze Repository</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <p className="text-sm font-medium text-gray-700 mb-3">Try these examples:</p>
        <div className="flex flex-wrap gap-2">
          {exampleRepos.map((url) => {
            const repoName = url.split('/').slice(-2).join('/');
            return (
              <button
                key={url}
                onClick={() => setRepoUrl(url)}
                disabled={isLoading}
                className="text-sm px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
              >
                {repoName}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Made with Bob
