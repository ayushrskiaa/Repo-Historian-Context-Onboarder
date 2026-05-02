import {
  FileNode,
  FileStructure,
  FileCategory,
  EntryPoint,
  EntryPointType,
  CoreFile,
  DetectedPattern,
  PatternType
} from '../../../shared/types';

export class AnalyzerService {
  /**
   * Analyze repository structure
   */
  analyzeStructure(root: FileNode): FileStructure {
    const stats = {
      totalFiles: 0,
      totalDirectories: 0,
      filesByCategory: {} as Record<FileCategory, number>
    };

    // Initialize category counts
    const categories: FileCategory[] = [
      'CORE_LOGIC',
      'CONFIGURATION',
      'TEST',
      'DOCUMENTATION',
      'BOILERPLATE',
      'DEPENDENCY',
      'ASSET',
      'UNKNOWN'
    ];
    categories.forEach(cat => stats.filesByCategory[cat] = 0);

    // Traverse and categorize
    this.traverseAndCategorize(root, stats);

    return {
      root,
      totalFiles: stats.totalFiles,
      totalDirectories: stats.totalDirectories,
      filesByCategory: stats.filesByCategory
    };
  }

  /**
   * Traverse file tree and categorize files
   */
  private traverseAndCategorize(
    node: FileNode,
    stats: { totalFiles: number; totalDirectories: number; filesByCategory: Record<FileCategory, number> }
  ): void {
    if (node.type === 'directory') {
      stats.totalDirectories++;
      if (node.children) {
        for (const child of node.children) {
          this.traverseAndCategorize(child, stats);
        }
      }
    } else {
      stats.totalFiles++;
      const category = this.categorizeFile(node);
      node.category = category;
      stats.filesByCategory[category]++;

      // Calculate importance and complexity scores
      node.importance = this.calculateImportance(node);
      node.complexity = this.calculateComplexity(node);
    }
  }

  /**
   * Categorize a file based on its path and name
   */
  private categorizeFile(file: FileNode): FileCategory {
    const path = file.path.toLowerCase();
    const name = file.name.toLowerCase();

    // Check for dependencies
    if (path.includes('node_modules') || path.includes('vendor') || 
        path.includes('packages') || path.includes('.git')) {
      return 'DEPENDENCY';
    }

    // Check for tests
    if (path.includes('test') || path.includes('spec') || path.includes('__tests__') ||
        name.includes('.test.') || name.includes('.spec.') || name.includes('test_')) {
      return 'TEST';
    }

    // Check for documentation
    if (name.match(/\.(md|txt|pdf|doc|docx)$/i) || 
        path.includes('docs') || path.includes('documentation')) {
      return 'DOCUMENTATION';
    }

    // Check for configuration
    if (name.match(/\.(json|yaml|yml|toml|ini|env|config)$/i) ||
        name.match(/^(package|tsconfig|webpack|babel|eslint|prettier|jest|vite|rollup)/) ||
        name === '.gitignore' || name === '.dockerignore' || name === 'dockerfile') {
      return 'CONFIGURATION';
    }

    // Check for assets
    if (name.match(/\.(png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot|mp4|mp3|wav)$/i) ||
        path.includes('assets') || path.includes('images') || path.includes('fonts')) {
      return 'ASSET';
    }

    // Check for boilerplate
    if (name.match(/^(readme|license|changelog|contributing|code_of_conduct)/i) ||
        path.includes('examples') || path.includes('templates')) {
      return 'BOILERPLATE';
    }

    // Check for core logic files
    if (name.match(/\.(js|ts|jsx|tsx|py|java|go|rs|cpp|c|cs|rb|php)$/i)) {
      // Files in src, lib, app, core directories are likely core logic
      if (path.includes('src/') || path.includes('lib/') || 
          path.includes('app/') || path.includes('core/') ||
          path.includes('services/') || path.includes('controllers/') ||
          path.includes('models/') || path.includes('utils/')) {
        return 'CORE_LOGIC';
      }
      return 'BOILERPLATE';
    }

    return 'UNKNOWN';
  }

  /**
   * Calculate file importance (0-100)
   */
  private calculateImportance(file: FileNode): number {
    let score = 50; // Base score

    const path = file.path.toLowerCase();
    const name = file.name.toLowerCase();

    // Boost for core directories
    if (path.includes('src/') || path.includes('lib/')) score += 20;
    if (path.includes('core/') || path.includes('main/')) score += 15;

    // Boost for entry point patterns
    if (name.match(/^(index|main|app|server)\./)) score += 25;

    // Boost for service/controller patterns
    if (path.includes('service') || path.includes('controller')) score += 10;

    // Reduce for test/config files
    if (file.category === 'TEST') score -= 30;
    if (file.category === 'CONFIGURATION') score -= 20;
    if (file.category === 'DOCUMENTATION') score -= 25;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate file complexity (0-100)
   */
  private calculateComplexity(file: FileNode): number {
    let score = 30; // Base score

    // Estimate based on file size
    if (file.size) {
      if (file.size > 10000) score += 30;
      else if (file.size > 5000) score += 20;
      else if (file.size > 1000) score += 10;
    }

    // Boost for certain file types
    const ext = file.extension?.toLowerCase();
    if (ext === 'ts' || ext === 'tsx') score += 10;
    if (ext === 'js' || ext === 'jsx') score += 5;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Detect entry points in the repository
   */
  detectEntryPoints(root: FileNode): EntryPoint[] {
    const entryPoints: EntryPoint[] = [];
    const patterns = [
      { regex: /^(index|main)\.(js|ts|jsx|tsx|py|java|go)$/i, type: 'main' as EntryPointType, priority: 1 },
      { regex: /^(server|app)\.(js|ts|py|java|go)$/i, type: 'server' as EntryPointType, priority: 2 },
      { regex: /^index\.html$/i, type: 'web' as EntryPointType, priority: 3 },
      { regex: /^cli\.(js|ts|py)$/i, type: 'cli' as EntryPointType, priority: 4 },
      { regex: /^(api|routes)\.(js|ts)$/i, type: 'api' as EntryPointType, priority: 5 }
    ];

    this.findEntryPoints(root, patterns, entryPoints);

    // Sort by priority
    return entryPoints.sort((a, b) => a.priority - b.priority);
  }

  /**
   * Recursively find entry points
   */
  private findEntryPoints(
    node: FileNode,
    patterns: Array<{ regex: RegExp; type: EntryPointType; priority: number }>,
    results: EntryPoint[]
  ): void {
    if (node.type === 'file') {
      for (const pattern of patterns) {
        if (pattern.regex.test(node.name)) {
          results.push({
            file: node.name,
            path: node.path,
            type: pattern.type,
            priority: pattern.priority,
            description: this.getEntryPointDescription(pattern.type, node.name)
          });
        }
      }
    } else if (node.children) {
      for (const child of node.children) {
        this.findEntryPoints(child, patterns, results);
      }
    }
  }

  /**
   * Get description for entry point type
   */
  private getEntryPointDescription(type: EntryPointType, filename: string): string {
    const descriptions: Record<EntryPointType, string> = {
      main: `Main application entry point (${filename})`,
      server: `Server initialization file (${filename})`,
      cli: `Command-line interface entry point (${filename})`,
      web: `Web application entry point (${filename})`,
      api: `API routes definition (${filename})`,
      worker: `Background worker entry point (${filename})`,
      test: `Test suite entry point (${filename})`
    };
    return descriptions[type] || `Entry point: ${filename}`;
  }

  /**
   * Identify core files in the repository
   */
  identifyCoreFiles(root: FileNode): CoreFile[] {
    const coreFiles: CoreFile[] = [];
    this.collectCoreFiles(root, coreFiles);

    // Sort by importance
    return coreFiles.sort((a, b) => b.importance - a.importance).slice(0, 20);
  }

  /**
   * Recursively collect core files
   */
  private collectCoreFiles(node: FileNode, results: CoreFile[]): void {
    if (node.type === 'file' && node.category === 'CORE_LOGIC' && node.importance && node.importance > 60) {
      results.push({
        path: node.path,
        name: node.name,
        category: node.category,
        importance: node.importance,
        complexity: node.complexity || 0,
        dependencies: [],
        dependents: [],
        linesOfCode: this.estimateLinesOfCode(node.size),
        exports: []
      });
    } else if (node.children) {
      for (const child of node.children) {
        this.collectCoreFiles(child, results);
      }
    }
  }

  /**
   * Estimate lines of code from file size
   */
  private estimateLinesOfCode(size?: number): number {
    if (!size) return 0;
    // Rough estimate: average 40 characters per line
    return Math.round(size / 40);
  }

  /**
   * Detect architectural patterns in the repository
   */
  detectPatterns(root: FileNode): DetectedPattern[] {
    const patterns: DetectedPattern[] = [];

    // Collect all file paths
    const allPaths: string[] = [];
    this.collectPaths(root, allPaths);

    // Detect MVC pattern
    const mvcPattern = this.detectMVCPattern(allPaths);
    if (mvcPattern) patterns.push(mvcPattern);

    // Detect Microservices pattern
    const microservicesPattern = this.detectMicroservicesPattern(allPaths);
    if (microservicesPattern) patterns.push(microservicesPattern);

    // Detect REST API pattern
    const restPattern = this.detectRESTPattern(allPaths);
    if (restPattern) patterns.push(restPattern);

    // Detect Component-Based pattern
    const componentPattern = this.detectComponentPattern(allPaths);
    if (componentPattern) patterns.push(componentPattern);

    // Detect Layered Architecture
    const layeredPattern = this.detectLayeredPattern(allPaths);
    if (layeredPattern) patterns.push(layeredPattern);

    return patterns;
  }

  /**
   * Collect all file paths
   */
  private collectPaths(node: FileNode, results: string[]): void {
    results.push(node.path);
    if (node.children) {
      for (const child of node.children) {
        this.collectPaths(child, results);
      }
    }
  }

  /**
   * Detect MVC pattern
   */
  private detectMVCPattern(paths: string[]): DetectedPattern | null {
    const hasModels = paths.some(p => p.toLowerCase().includes('model'));
    const hasViews = paths.some(p => p.toLowerCase().includes('view'));
    const hasControllers = paths.some(p => p.toLowerCase().includes('controller'));

    if (hasModels && hasViews && hasControllers) {
      return {
        name: 'Model-View-Controller (MVC)',
        type: 'MVC',
        confidence: 90,
        description: 'Classic MVC architecture with separate models, views, and controllers',
        files: paths.filter(p => 
          p.toLowerCase().includes('model') || 
          p.toLowerCase().includes('view') || 
          p.toLowerCase().includes('controller')
        ).slice(0, 10),
        evidence: ['Models directory found', 'Views directory found', 'Controllers directory found']
      };
    }
    return null;
  }

  /**
   * Detect Microservices pattern
   */
  private detectMicroservicesPattern(paths: string[]): DetectedPattern | null {
    const hasServices = paths.filter(p => p.toLowerCase().includes('service')).length > 3;
    const hasDocker = paths.some(p => p.toLowerCase().includes('dockerfile'));

    if (hasServices) {
      return {
        name: 'Microservices Architecture',
        type: 'Microservices',
        confidence: hasDocker ? 80 : 60,
        description: 'Service-oriented architecture with multiple independent services',
        files: paths.filter(p => p.toLowerCase().includes('service')).slice(0, 10),
        evidence: hasDocker ? 
          ['Multiple service directories', 'Docker configuration found'] :
          ['Multiple service directories']
      };
    }
    return null;
  }

  /**
   * Detect REST API pattern
   */
  private detectRESTPattern(paths: string[]): DetectedPattern | null {
    const hasRoutes = paths.some(p => p.toLowerCase().includes('route'));
    const hasAPI = paths.some(p => p.toLowerCase().includes('api'));
    const hasControllers = paths.some(p => p.toLowerCase().includes('controller'));

    if (hasRoutes || (hasAPI && hasControllers)) {
      return {
        name: 'REST API',
        type: 'REST API',
        confidence: 85,
        description: 'RESTful API architecture with route handlers and controllers',
        files: paths.filter(p => 
          p.toLowerCase().includes('route') || 
          p.toLowerCase().includes('api') ||
          p.toLowerCase().includes('controller')
        ).slice(0, 10),
        evidence: ['API routes defined', 'Controller pattern detected']
      };
    }
    return null;
  }

  /**
   * Detect Component-Based pattern
   */
  private detectComponentPattern(paths: string[]): DetectedPattern | null {
    const hasComponents = paths.filter(p => p.toLowerCase().includes('component')).length > 5;
    const hasReactFiles = paths.some(p => p.match(/\.(jsx|tsx)$/));

    if (hasComponents || hasReactFiles) {
      return {
        name: 'Component-Based Architecture',
        type: 'Component-Based',
        confidence: 85,
        description: 'UI built with reusable components (likely React, Vue, or Angular)',
        files: paths.filter(p => 
          p.toLowerCase().includes('component') || 
          p.match(/\.(jsx|tsx)$/)
        ).slice(0, 10),
        evidence: hasReactFiles ? 
          ['Component directory found', 'React/JSX files detected'] :
          ['Component directory found']
      };
    }
    return null;
  }

  /**
   * Detect Layered Architecture pattern
   */
  private detectLayeredPattern(paths: string[]): DetectedPattern | null {
    const layers = ['controller', 'service', 'repository', 'model', 'dao'];
    const foundLayers = layers.filter(layer => 
      paths.some(p => p.toLowerCase().includes(layer))
    );

    if (foundLayers.length >= 3) {
      return {
        name: 'Layered Architecture',
        type: 'Layered',
        confidence: 80,
        description: 'Multi-tier architecture with clear separation of concerns',
        files: paths.filter(p => 
          foundLayers.some(layer => p.toLowerCase().includes(layer))
        ).slice(0, 10),
        evidence: foundLayers.map(layer => `${layer.charAt(0).toUpperCase() + layer.slice(1)} layer found`)
      };
    }
    return null;
  }
}

// Made with Bob
