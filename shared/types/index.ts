// Shared types for Repo-Historian

export interface AnalysisRequest {
  repoUrl: string;
  options?: AnalysisOptions;
}

export interface AnalysisOptions {
  includeTests?: boolean;
  maxDepth?: number;
  generateDiagrams?: boolean;
  aiAnalysis?: boolean;
}

export interface AnalysisResponse {
  analysisId: string;
  status: AnalysisStatus;
  progress?: number;
  message?: string;
}

export type AnalysisStatus = 'queued' | 'processing' | 'complete' | 'failed';

export interface AnalysisResult {
  analysisId: string;
  repoInfo: RepositoryInfo;
  structure: FileStructure;
  entryPoints: EntryPoint[];
  coreFiles: CoreFile[];
  patterns: DetectedPattern[];
  diagrams: MermaidDiagram[];
  documentation: Documentation;
  timestamp: string;
}

export interface RepositoryInfo {
  name: string;
  owner: string;
  url: string;
  description?: string;
  language?: string;
  stars?: number;
  forks?: number;
  lastUpdated?: string;
}

export interface FileStructure {
  root: FileNode;
  totalFiles: number;
  totalDirectories: number;
  filesByCategory: Record<FileCategory, number>;
}

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  category?: FileCategory;
  size?: number;
  extension?: string;
  children?: FileNode[];
  importance?: number; // 0-100 score
  complexity?: number; // 0-100 score
}

export type FileCategory = 
  | 'CORE_LOGIC'
  | 'CONFIGURATION'
  | 'TEST'
  | 'DOCUMENTATION'
  | 'BOILERPLATE'
  | 'DEPENDENCY'
  | 'ASSET'
  | 'UNKNOWN';

export interface EntryPoint {
  file: string;
  path: string;
  type: EntryPointType;
  priority: number;
  description: string;
}

export type EntryPointType = 
  | 'main'
  | 'server'
  | 'cli'
  | 'web'
  | 'api'
  | 'worker'
  | 'test';

export interface CoreFile {
  path: string;
  name: string;
  category: FileCategory;
  importance: number;
  complexity: number;
  dependencies: string[];
  dependents: string[];
  linesOfCode?: number;
  functions?: number;
  classes?: number;
  exports?: string[];
}

export interface DetectedPattern {
  name: string;
  type: PatternType;
  confidence: number; // 0-100
  description: string;
  files: string[];
  evidence: string[];
}

export type PatternType = 
  | 'MVC'
  | 'Microservices'
  | 'Monolith'
  | 'Layered'
  | 'Event-Driven'
  | 'REST API'
  | 'GraphQL'
  | 'Serverless'
  | 'Component-Based'
  | 'Module-Based';

export interface MermaidDiagram {
  id: string;
  type: DiagramType;
  title: string;
  description: string;
  code: string;
  complexity: 'simple' | 'moderate' | 'complex';
}

export type DiagramType = 
  | 'architecture'
  | 'dataflow'
  | 'sequence'
  | 'class'
  | 'dependency'
  | 'component';

export interface Documentation {
  quickStart: QuickStartGuide;
  architecture: ArchitectureDoc;
  coreVsBoilerplate: FileClassification;
  criticalFiles: CriticalFile[];
  environment: EnvironmentDoc;
  testing: TestingDoc;
  aiInsights: AIInsight[];
}

export interface QuickStartGuide {
  setup: string[];
  run: string[];
  build?: string[];
  test?: string[];
  prerequisites: string[];
}

export interface ArchitectureDoc {
  overview: string;
  patterns: string[];
  dataFlow: string;
  keyComponents: string[];
  designDecisions: string[];
}

export interface FileClassification {
  coreLogic: string[];
  boilerplate: string[];
  configuration: string[];
  tests: string[];
  documentation: string[];
}

export interface CriticalFile {
  path: string;
  reason: string;
  warning: string;
  alternatives?: string;
}

export interface EnvironmentDoc {
  variables: EnvironmentVariable[];
  configFiles: string[];
  secrets: string[];
}

export interface EnvironmentVariable {
  name: string;
  required: boolean;
  description: string;
  defaultValue?: string;
  example?: string;
}

export interface TestingDoc {
  framework?: string;
  command: string;
  location: string;
  coverage?: string;
  guidelines: string[];
}

export interface AIInsight {
  type: InsightType;
  title: string;
  description: string;
  code?: string;
  file?: string;
  suggestion?: string;
  priority: 'low' | 'medium' | 'high';
}

export type InsightType = 
  | 'architectural-decision'
  | 'performance'
  | 'scalability'
  | 'security'
  | 'maintainability'
  | 'refactoring'
  | 'best-practice'
  | 'anti-pattern';

export interface ErrorResponse {
  error: string;
  message: string;
  details?: any;
  timestamp: string;
}

// Made with Bob
