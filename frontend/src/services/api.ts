import axios, { AxiosInstance } from 'axios';
import type {
  AnalysisRequest,
  AnalysisResponse,
  AnalysisResult,
  MermaidDiagram,
  Documentation
} from '@shared/types';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: '/api',
      timeout: 300000, // 5 minutes
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Start repository analysis
   */
  async startAnalysis(request: AnalysisRequest): Promise<AnalysisResponse> {
    const response = await this.client.post<AnalysisResponse>('/analyze', request);
    return response.data;
  }

  /**
   * Get analysis status and results
   */
  async getAnalysis(analysisId: string): Promise<{
    status: string;
    progress: number;
    message?: string;
    data?: AnalysisResult;
  }> {
    const response = await this.client.get(`/analyze/${analysisId}`);
    return response.data;
  }

  /**
   * Poll analysis status until complete
   */
  async pollAnalysis(
    analysisId: string,
    onProgress?: (progress: number, message: string) => void
  ): Promise<AnalysisResult> {
    return new Promise((resolve, reject) => {
      const pollInterval = setInterval(async () => {
        try {
          const result = await this.getAnalysis(analysisId);

          if (onProgress && result.progress !== undefined) {
            onProgress(result.progress, result.message || '');
          }

          if (result.status === 'complete' && result.data) {
            clearInterval(pollInterval);
            resolve(result.data);
          } else if (result.status === 'failed') {
            clearInterval(pollInterval);
            reject(new Error(result.message || 'Analysis failed'));
          }
        } catch (error) {
          clearInterval(pollInterval);
          reject(error);
        }
      }, 2000); // Poll every 2 seconds

      // Timeout after 5 minutes
      setTimeout(() => {
        clearInterval(pollInterval);
        reject(new Error('Analysis timeout'));
      }, 300000);
    });
  }

  /**
   * Get only diagrams from analysis
   */
  async getDiagrams(analysisId: string): Promise<{ diagrams: MermaidDiagram[] }> {
    const response = await this.client.get(`/analyze/${analysisId}/diagrams`);
    return response.data;
  }

  /**
   * Get only documentation from analysis
   */
  async getDocumentation(analysisId: string): Promise<{ documentation: Documentation }> {
    const response = await this.client.get(`/analyze/${analysisId}/documentation`);
    return response.data;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    status: string;
    timestamp: string;
    uptime: number;
  }> {
    const response = await this.client.get('/health');
    return response.data;
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;

// Made with Bob
