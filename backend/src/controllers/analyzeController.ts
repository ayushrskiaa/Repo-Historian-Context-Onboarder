import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AnalysisRequest, AnalysisResponse, AnalysisResult } from '../../../shared/types';
import { GithubService } from '../services/githubService';
import { AnalyzerService } from '../services/analyzerService';
import { DiagramService } from '../services/diagramService';
import { DocumentationService } from '../services/documentationService';

const router = Router();

// In-memory storage for analysis results (in production, use a database)
const analysisStore = new Map<string, AnalysisResult>();
const analysisStatus = new Map<string, { status: string; progress: number; message: string }>();

/**
 * POST /api/analyze
 * Start a new repository analysis
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { repoUrl, options }: AnalysisRequest = req.body;

    // Validate request
    if (!repoUrl) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Repository URL is required',
        timestamp: new Date().toISOString()
      });
    }

    // Validate GitHub URL format
    const githubUrlPattern = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;
    if (!githubUrlPattern.test(repoUrl)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Invalid GitHub repository URL format',
        timestamp: new Date().toISOString()
      });
    }

    // Generate analysis ID
    const analysisId = uuidv4();

    // Initialize status
    analysisStatus.set(analysisId, {
      status: 'queued',
      progress: 0,
      message: 'Analysis queued'
    });

    // Return immediate response
    const response: AnalysisResponse = {
      analysisId,
      status: 'queued',
      progress: 0,
      message: 'Analysis started. Use the analysis ID to check progress.'
    };

    res.status(202).json(response);

    // Start analysis asynchronously
    performAnalysis(analysisId, repoUrl, options).catch(error => {
      console.error(`Analysis ${analysisId} failed:`, error);
      analysisStatus.set(analysisId, {
        status: 'failed',
        progress: 0,
        message: error.message || 'Analysis failed'
      });
    });

  } catch (error: any) {
    console.error('Error starting analysis:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'Failed to start analysis',
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/analyze/:analysisId
 * Get analysis status and results
 */
router.get('/:analysisId', (req: Request, res: Response) => {
  try {
    const { analysisId } = req.params;

    const status = analysisStatus.get(analysisId);
    if (!status) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Analysis not found',
        timestamp: new Date().toISOString()
      });
    }

    if (status.status === 'complete') {
      const result = analysisStore.get(analysisId);
      return res.json({
        status: 'complete',
        progress: 100,
        data: result
      });
    }

    res.json({
      status: status.status,
      progress: status.progress,
      message: status.message
    });

  } catch (error: any) {
    console.error('Error fetching analysis:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'Failed to fetch analysis',
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/analyze/:analysisId/diagrams
 * Get only the diagrams from an analysis
 */
router.get('/:analysisId/diagrams', (req: Request, res: Response) => {
  try {
    const { analysisId } = req.params;

    const result = analysisStore.get(analysisId);
    if (!result) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Analysis not found or not complete',
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      diagrams: result.diagrams
    });

  } catch (error: any) {
    console.error('Error fetching diagrams:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'Failed to fetch diagrams',
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/analyze/:analysisId/documentation
 * Get only the documentation from an analysis
 */
router.get('/:analysisId/documentation', (req: Request, res: Response) => {
  try {
    const { analysisId } = req.params;

    const result = analysisStore.get(analysisId);
    if (!result) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Analysis not found or not complete',
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      documentation: result.documentation
    });

  } catch (error: any) {
    console.error('Error fetching documentation:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'Failed to fetch documentation',
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Perform the actual analysis asynchronously
 */
async function performAnalysis(
  analysisId: string,
  repoUrl: string,
  options: any = {}
): Promise<void> {
  try {
    // Update status: Fetching repository
    analysisStatus.set(analysisId, {
      status: 'processing',
      progress: 10,
      message: 'Fetching repository information...'
    });

    const githubService = new GithubService();
    const repoInfo = await githubService.getRepositoryInfo(repoUrl);
    const repoContent = await githubService.fetchRepositoryContent(repoUrl);

    // Update status: Analyzing structure
    analysisStatus.set(analysisId, {
      status: 'processing',
      progress: 30,
      message: 'Analyzing repository structure...'
    });

    const analyzerService = new AnalyzerService();
    const structure = analyzerService.analyzeStructure(repoContent);
    const entryPoints = analyzerService.detectEntryPoints(repoContent);
    const coreFiles = analyzerService.identifyCoreFiles(repoContent);
    const patterns = analyzerService.detectPatterns(repoContent);

    // Update status: Generating diagrams
    analysisStatus.set(analysisId, {
      status: 'processing',
      progress: 60,
      message: 'Generating architecture diagrams...'
    });

    const diagramService = new DiagramService();
    const diagrams = diagramService.generateDiagrams(
      structure,
      entryPoints,
      coreFiles,
      patterns
    );

    // Update status: Generating documentation
    analysisStatus.set(analysisId, {
      status: 'processing',
      progress: 80,
      message: 'Generating onboarding documentation...'
    });

    const documentationService = new DocumentationService();
    const documentation = await documentationService.generateDocumentation(
      repoInfo,
      structure,
      entryPoints,
      coreFiles,
      patterns,
      options.aiAnalysis !== false
    );

    // Create final result
    const result: AnalysisResult = {
      analysisId,
      repoInfo,
      structure,
      entryPoints,
      coreFiles,
      patterns,
      diagrams,
      documentation,
      timestamp: new Date().toISOString()
    };

    // Store result
    analysisStore.set(analysisId, result);

    // Update status: Complete
    analysisStatus.set(analysisId, {
      status: 'complete',
      progress: 100,
      message: 'Analysis complete'
    });

    console.log(`✅ Analysis ${analysisId} completed successfully`);

  } catch (error: any) {
    console.error(`❌ Analysis ${analysisId} failed:`, error);
    analysisStatus.set(analysisId, {
      status: 'failed',
      progress: 0,
      message: error.message || 'Analysis failed'
    });
    throw error;
  }
}

export const analyzeController = router;

// Made with Bob
