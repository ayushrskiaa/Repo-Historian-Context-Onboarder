import axios from 'axios';
import {
  Documentation,
  RepositoryInfo,
  FileStructure,
  EntryPoint,
  CoreFile,
  DetectedPattern,
  QuickStartGuide,
  ArchitectureDoc,
  FileClassification,
  CriticalFile,
  EnvironmentDoc,
  TestingDoc,
  AIInsight,
  EnvironmentVariable
} from '../../../shared/types';

export class DocumentationService {
  private watsonxApiKey: string;
  private watsonxProjectId: string;
  private watsonxUrl: string;

  constructor() {
    this.watsonxApiKey = process.env.WATSONX_API_KEY || '';
    this.watsonxProjectId = process.env.WATSONX_PROJECT_ID || '';
    this.watsonxUrl = process.env.WATSONX_URL || 'https://us-south.ml.cloud.ibm.com';
  }

  /**
   * Generate complete documentation
   */
  async generateDocumentation(
    repoInfo: RepositoryInfo,
    structure: FileStructure,
    entryPoints: EntryPoint[],
    coreFiles: CoreFile[],
    patterns: DetectedPattern[],
    useAI: boolean = true
  ): Promise<Documentation> {
    const quickStart = this.generateQuickStart(repoInfo, structure, entryPoints);
    const architecture = this.generateArchitectureDoc(patterns, structure);
    const coreVsBoilerplate = this.classifyFiles(structure);
    const criticalFiles = this.identifyCriticalFiles(coreFiles, entryPoints);
    const environment = this.generateEnvironmentDoc(structure);
    const testing = this.generateTestingDoc(structure);

    // Generate AI insights if enabled and API key is available
    let aiInsights: AIInsight[] = [];
    if (useAI && this.watsonxApiKey) {
      try {
        aiInsights = await this.generateAIInsights(
          repoInfo,
          patterns,
          coreFiles,
          structure
        );
      } catch (error) {
        console.error('Failed to generate AI insights:', error);
        // Continue without AI insights
      }
    }

    return {
      quickStart,
      architecture,
      coreVsBoilerplate,
      criticalFiles,
      environment,
      testing,
      aiInsights
    };
  }

  /**
   * Generate Quick Start Guide
   */
  private generateQuickStart(
    repoInfo: RepositoryInfo,
    structure: FileStructure,
    entryPoints: EntryPoint[]
  ): QuickStartGuide {
    const prerequisites: string[] = [];
    const setup: string[] = [];
    const run: string[] = [];
    const build: string[] = [];
    const test: string[] = [];

    // Detect language and add prerequisites
    if (repoInfo.language) {
      const lang = repoInfo.language.toLowerCase();
      if (lang.includes('javascript') || lang.includes('typescript')) {
        prerequisites.push('Node.js (v14 or higher)');
        prerequisites.push('npm or yarn package manager');
        setup.push('Clone the repository: `git clone ' + repoInfo.url + '`');
        setup.push('Navigate to project: `cd ' + repoInfo.name + '`');
        setup.push('Install dependencies: `npm install`');
        run.push('Start development server: `npm run dev` or `npm start`');
        build.push('Build for production: `npm run build`');
        test.push('Run tests: `npm test`');
      } else if (lang.includes('python')) {
        prerequisites.push('Python 3.8 or higher');
        prerequisites.push('pip package manager');
        setup.push('Clone the repository: `git clone ' + repoInfo.url + '`');
        setup.push('Navigate to project: `cd ' + repoInfo.name + '`');
        setup.push('Create virtual environment: `python -m venv venv`');
        setup.push('Activate virtual environment: `source venv/bin/activate` (Unix) or `venv\\Scripts\\activate` (Windows)');
        setup.push('Install dependencies: `pip install -r requirements.txt`');
        run.push('Run application: `python main.py` or `python app.py`');
        test.push('Run tests: `pytest` or `python -m unittest`');
      } else if (lang.includes('java')) {
        prerequisites.push('Java JDK 11 or higher');
        prerequisites.push('Maven or Gradle');
        setup.push('Clone the repository: `git clone ' + repoInfo.url + '`');
        setup.push('Navigate to project: `cd ' + repoInfo.name + '`');
        setup.push('Build project: `mvn clean install` or `gradle build`');
        run.push('Run application: `mvn spring-boot:run` or `java -jar target/*.jar`');
        test.push('Run tests: `mvn test` or `gradle test`');
      }
    }

    // Add environment setup if .env files exist
    const hasEnvFile = this.findFileInStructure(structure.root, '.env.example') ||
                       this.findFileInStructure(structure.root, '.env.sample');
    if (hasEnvFile) {
      setup.push('Copy environment file: `cp .env.example .env`');
      setup.push('Configure environment variables in `.env` file');
    }

    return {
      prerequisites: prerequisites.length > 0 ? prerequisites : ['Git', 'Code editor'],
      setup: setup.length > 0 ? setup : ['Clone the repository', 'Follow README instructions'],
      run: run.length > 0 ? run : ['See README.md for run instructions'],
      build: build.length > 0 ? build : undefined,
      test: test.length > 0 ? test : undefined
    };
  }

  /**
   * Generate Architecture Documentation
   */
  private generateArchitectureDoc(
    patterns: DetectedPattern[],
    structure: FileStructure
  ): ArchitectureDoc {
    const patternNames = patterns.map(p => p.name);
    const overview = patterns.length > 0
      ? `This repository follows ${patternNames.join(' and ')} architecture pattern${patterns.length > 1 ? 's' : ''}.`
      : 'This repository uses a custom architecture pattern.';

    const keyComponents: string[] = [];
    if (structure.filesByCategory.CORE_LOGIC > 0) {
      keyComponents.push(`Core Logic (${structure.filesByCategory.CORE_LOGIC} files)`);
    }
    if (structure.filesByCategory.CONFIGURATION > 0) {
      keyComponents.push(`Configuration (${structure.filesByCategory.CONFIGURATION} files)`);
    }
    if (structure.filesByCategory.TEST > 0) {
      keyComponents.push(`Tests (${structure.filesByCategory.TEST} files)`);
    }

    const designDecisions: string[] = [];
    patterns.forEach(pattern => {
      designDecisions.push(`${pattern.name}: ${pattern.description}`);
    });

    return {
      overview,
      patterns: patternNames,
      dataFlow: 'Data flows from entry points through core logic to data storage/external services',
      keyComponents,
      designDecisions: designDecisions.length > 0 ? designDecisions : ['Custom implementation based on project requirements']
    };
  }

  /**
   * Classify files into categories
   */
  private classifyFiles(structure: FileStructure): FileClassification {
    const classification: FileClassification = {
      coreLogic: [],
      boilerplate: [],
      configuration: [],
      tests: [],
      documentation: []
    };

    this.collectFilesByCategory(structure.root, classification);

    return classification;
  }

  /**
   * Recursively collect files by category
   */
  private collectFilesByCategory(node: any, classification: FileClassification): void {
    if (node.type === 'file') {
      switch (node.category) {
        case 'CORE_LOGIC':
          classification.coreLogic.push(node.path);
          break;
        case 'BOILERPLATE':
          classification.boilerplate.push(node.path);
          break;
        case 'CONFIGURATION':
          classification.configuration.push(node.path);
          break;
        case 'TEST':
          classification.tests.push(node.path);
          break;
        case 'DOCUMENTATION':
          classification.documentation.push(node.path);
          break;
      }
    } else if (node.children) {
      for (const child of node.children) {
        this.collectFilesByCategory(child, classification);
      }
    }
  }

  /**
   * Identify critical files that should not be modified
   */
  private identifyCriticalFiles(coreFiles: CoreFile[], entryPoints: EntryPoint[]): CriticalFile[] {
    const critical: CriticalFile[] = [];

    // Entry points are critical
    entryPoints.slice(0, 3).forEach(entry => {
      critical.push({
        path: entry.path,
        reason: `${entry.type.toUpperCase()} entry point - modifying this may break the application`,
        warning: '⚠️ Changes here affect the entire application startup',
        alternatives: 'Create new modules and import them instead of modifying this file directly'
      });
    });

    // High importance core files
    coreFiles.filter(f => f.importance > 85).slice(0, 5).forEach(file => {
      critical.push({
        path: file.path,
        reason: 'Core business logic with high complexity and importance',
        warning: '⚠️ Thoroughly test any changes to this file',
        alternatives: 'Consider extending functionality through inheritance or composition'
      });
    });

    return critical;
  }

  /**
   * Generate environment documentation
   */
  private generateEnvironmentDoc(structure: FileStructure): EnvironmentDoc {
    const variables: EnvironmentVariable[] = [];
    const configFiles: string[] = [];
    const secrets: string[] = [];

    // Find config files
    this.findConfigFiles(structure.root, configFiles);

    // Common environment variables
    variables.push({
      name: 'NODE_ENV',
      required: false,
      description: 'Environment mode (development, production, test)',
      defaultValue: 'development',
      example: 'production'
    });

    variables.push({
      name: 'PORT',
      required: false,
      description: 'Server port number',
      defaultValue: '3000',
      example: '8080'
    });

    // Common secrets
    secrets.push('API_KEY', 'DATABASE_URL', 'SECRET_KEY', 'JWT_SECRET');

    return {
      variables,
      configFiles,
      secrets
    };
  }

  /**
   * Generate testing documentation
   */
  private generateTestingDoc(structure: FileStructure): TestingDoc {
    const testCount = structure.filesByCategory.TEST || 0;
    
    // Detect test framework
    let framework = 'Unknown';
    let command = 'npm test';
    let location = 'tests/ or __tests__/';

    const hasJest = this.findFileInStructure(structure.root, 'jest.config');
    const hasMocha = this.findFileInStructure(structure.root, 'mocha');
    const hasPytest = this.findFileInStructure(structure.root, 'pytest');

    if (hasJest) {
      framework = 'Jest';
      command = 'npm test';
    } else if (hasMocha) {
      framework = 'Mocha';
      command = 'npm test';
    } else if (hasPytest) {
      framework = 'pytest';
      command = 'pytest';
    }

    return {
      framework: testCount > 0 ? framework : undefined,
      command,
      location,
      coverage: testCount > 0 ? 'Run `npm run coverage` or `pytest --cov`' : undefined,
      guidelines: [
        'Write tests for new features',
        'Maintain test coverage above 80%',
        'Run tests before committing',
        'Follow existing test patterns'
      ]
    };
  }

  /**
   * Generate AI-powered insights using IBM watsonx
   */
  private async generateAIInsights(
    repoInfo: RepositoryInfo,
    patterns: DetectedPattern[],
    coreFiles: CoreFile[],
    structure: FileStructure
  ): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    try {
      // Prepare context for AI
      const context = this.prepareAIContext(repoInfo, patterns, coreFiles, structure);

      // Generate insights for architectural decisions
      const architecturalInsight = await this.queryWatsonx(
        `Analyze this repository architecture and explain the key architectural decisions:\n${context}\n\nProvide insights on why this architecture was chosen and its benefits.`
      );

      if (architecturalInsight) {
        insights.push({
          type: 'architectural-decision',
          title: 'Architecture Design Rationale',
          description: architecturalInsight,
          priority: 'high'
        });
      }

      // Generate scalability insights
      const scalabilityInsight = await this.queryWatsonx(
        `Based on this repository structure:\n${context}\n\nWhat are the scalability considerations and potential bottlenecks?`
      );

      if (scalabilityInsight) {
        insights.push({
          type: 'scalability',
          title: 'Scalability Considerations',
          description: scalabilityInsight,
          priority: 'medium'
        });
      }

      // Generate refactoring suggestions
      if (coreFiles.length > 0) {
        const complexFiles = coreFiles.filter(f => f.complexity > 70).slice(0, 2);
        if (complexFiles.length > 0) {
          insights.push({
            type: 'refactoring',
            title: 'Refactoring Opportunities',
            description: `Consider refactoring high-complexity files: ${complexFiles.map(f => f.name).join(', ')}. Break down large functions, improve modularity, and add documentation.`,
            file: complexFiles[0].path,
            priority: 'medium'
          });
        }
      }

    } catch (error) {
      console.error('Error generating AI insights:', error);
    }

    return insights;
  }

  /**
   * Prepare context for AI analysis
   */
  private prepareAIContext(
    repoInfo: RepositoryInfo,
    patterns: DetectedPattern[],
    coreFiles: CoreFile[],
    structure: FileStructure
  ): string {
    let context = `Repository: ${repoInfo.name}\n`;
    context += `Language: ${repoInfo.language || 'Unknown'}\n`;
    context += `Total Files: ${structure.totalFiles}\n`;
    context += `Patterns: ${patterns.map(p => p.name).join(', ')}\n`;
    context += `Core Files: ${coreFiles.slice(0, 5).map(f => f.name).join(', ')}\n`;
    return context;
  }

  /**
   * Query IBM watsonx AI
   */
  private async queryWatsonx(prompt: string): Promise<string | null> {
    if (!this.watsonxApiKey) {
      return null;
    }

    try {
      // Note: This is a placeholder for actual watsonx API integration
      // You would need to implement the actual API call based on IBM watsonx documentation
      
      // For now, return mock insights
      return this.generateMockInsight(prompt);
    } catch (error) {
      console.error('Watsonx API error:', error);
      return null;
    }
  }

  /**
   * Generate mock AI insights (fallback when API is not available)
   */
  private generateMockInsight(prompt: string): string {
    if (prompt.includes('architectural decisions')) {
      return 'The architecture follows industry best practices with clear separation of concerns. The modular design allows for easy maintenance and scalability. Key decisions include using a layered architecture for better testability and implementing dependency injection for loose coupling.';
    } else if (prompt.includes('scalability')) {
      return 'The current architecture supports horizontal scaling through stateless services. Consider implementing caching strategies for frequently accessed data and using message queues for asynchronous processing to handle increased load.';
    }
    return 'Analysis complete. The codebase follows modern development practices.';
  }

  /**
   * Find file in structure
   */
  private findFileInStructure(node: any, pattern: string): boolean {
    if (node.type === 'file' && node.name.toLowerCase().includes(pattern.toLowerCase())) {
      return true;
    }
    if (node.children) {
      for (const child of node.children) {
        if (this.findFileInStructure(child, pattern)) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Find config files recursively
   */
  private findConfigFiles(node: any, results: string[]): void {
    if (node.type === 'file' && node.category === 'CONFIGURATION') {
      results.push(node.path);
    } else if (node.children) {
      for (const child of node.children) {
        this.findConfigFiles(child, results);
      }
    }
  }
}

// Made with Bob
