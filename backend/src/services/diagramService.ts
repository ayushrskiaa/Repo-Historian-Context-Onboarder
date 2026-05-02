import {
  MermaidDiagram,
  DiagramType,
  FileStructure,
  EntryPoint,
  CoreFile,
  DetectedPattern
} from '../../../shared/types';

export class DiagramService {
  /**
   * Generate all diagrams for the repository
   */
  generateDiagrams(
    structure: FileStructure,
    entryPoints: EntryPoint[],
    coreFiles: CoreFile[],
    patterns: DetectedPattern[]
  ): MermaidDiagram[] {
    const diagrams: MermaidDiagram[] = [];

    // Generate architecture diagram
    diagrams.push(this.generateArchitectureDiagram(structure, patterns));

    // Generate data flow diagram
    if (entryPoints.length > 0) {
      diagrams.push(this.generateDataFlowDiagram(entryPoints, coreFiles));
    }

    // Generate dependency diagram
    if (coreFiles.length > 0) {
      diagrams.push(this.generateDependencyDiagram(coreFiles));
    }

    // Generate component diagram for component-based architectures
    const componentPattern = patterns.find(p => p.type === 'Component-Based');
    if (componentPattern) {
      diagrams.push(this.generateComponentDiagram(componentPattern));
    }

    return diagrams;
  }

  /**
   * Generate architecture overview diagram
   */
  private generateArchitectureDiagram(
    structure: FileStructure,
    patterns: DetectedPattern[]
  ): MermaidDiagram {
    const patternNames = patterns.map(p => p.name).join(', ') || 'Custom Architecture';
    
    let code = `graph TB\n`;
    code += `    subgraph Repository["📦 Repository Structure"]\n`;
    code += `        A[Entry Points] --> B[Core Logic]\n`;
    code += `        B --> C[Services/Controllers]\n`;
    code += `        C --> D[Models/Data]\n`;
    code += `        E[Configuration] -.-> B\n`;
    code += `        F[Tests] -.-> B\n`;
    code += `    end\n\n`;

    // Add pattern information
    if (patterns.length > 0) {
      code += `    subgraph Patterns["🏗️ Detected Patterns"]\n`;
      patterns.forEach((pattern, idx) => {
        const nodeId = `P${idx}`;
        code += `        ${nodeId}["${pattern.name}"]\n`;
      });
      code += `    end\n\n`;
    }

    // Add file statistics
    code += `    subgraph Stats["📊 Statistics"]\n`;
    code += `        S1["Total Files: ${structure.totalFiles}"]\n`;
    code += `        S2["Core Logic: ${structure.filesByCategory.CORE_LOGIC || 0}"]\n`;
    code += `        S3["Tests: ${structure.filesByCategory.TEST || 0}"]\n`;
    code += `    end\n\n`;

    code += `    style Repository fill:#e1f5ff\n`;
    code += `    style Patterns fill:#fff4e1\n`;
    code += `    style Stats fill:#e1ffe1\n`;

    return {
      id: 'architecture',
      type: 'architecture',
      title: 'Repository Architecture Overview',
      description: `High-level architecture showing ${patternNames}`,
      code,
      complexity: 'simple'
    };
  }

  /**
   * Generate data flow diagram
   */
  private generateDataFlowDiagram(
    entryPoints: EntryPoint[],
    coreFiles: CoreFile[]
  ): MermaidDiagram {
    let code = `sequenceDiagram\n`;
    code += `    participant User\n`;
    code += `    participant Entry as Entry Point\n`;
    code += `    participant Core as Core Logic\n`;
    code += `    participant Data as Data Layer\n\n`;

    code += `    User->>Entry: Request\n`;
    
    if (entryPoints.length > 0) {
      const mainEntry = entryPoints[0];
      code += `    Note over Entry: ${mainEntry.file}\n`;
    }

    code += `    Entry->>Core: Process\n`;
    
    if (coreFiles.length > 0) {
      const topCore = coreFiles.slice(0, 2);
      topCore.forEach(file => {
        code += `    Note over Core: ${file.name}\n`;
      });
    }

    code += `    Core->>Data: Query/Update\n`;
    code += `    Data-->>Core: Response\n`;
    code += `    Core-->>Entry: Result\n`;
    code += `    Entry-->>User: Response\n`;

    return {
      id: 'dataflow',
      type: 'dataflow',
      title: 'Request/Response Data Flow',
      description: 'Shows how data flows through the application from entry point to response',
      code,
      complexity: 'moderate'
    };
  }

  /**
   * Generate dependency diagram
   */
  private generateDependencyDiagram(coreFiles: CoreFile[]): MermaidDiagram {
    let code = `graph LR\n`;

    // Take top 10 core files
    const topFiles = coreFiles.slice(0, 10);
    
    topFiles.forEach((file, idx) => {
      const nodeId = `F${idx}`;
      const fileName = file.name.replace(/\.[^.]+$/, ''); // Remove extension
      code += `    ${nodeId}["${fileName}"]\n`;
    });

    code += `\n`;

    // Create some logical connections based on file names
    topFiles.forEach((file, idx) => {
      const nodeId = `F${idx}`;
      
      // Controllers depend on services
      if (file.path.includes('controller')) {
        const serviceIdx = topFiles.findIndex(f => f.path.includes('service'));
        if (serviceIdx !== -1 && serviceIdx !== idx) {
          code += `    ${nodeId} --> F${serviceIdx}\n`;
        }
      }
      
      // Services depend on models
      if (file.path.includes('service')) {
        const modelIdx = topFiles.findIndex(f => f.path.includes('model'));
        if (modelIdx !== -1 && modelIdx !== idx) {
          code += `    ${nodeId} --> F${modelIdx}\n`;
        }
      }
    });

    // Add styling
    code += `\n`;
    topFiles.forEach((file, idx) => {
      if (file.importance > 80) {
        code += `    style F${idx} fill:#ff9999\n`;
      } else if (file.importance > 60) {
        code += `    style F${idx} fill:#ffcc99\n`;
      }
    });

    return {
      id: 'dependency',
      type: 'dependency',
      title: 'Core File Dependencies',
      description: 'Shows relationships between the most important files in the codebase',
      code,
      complexity: 'moderate'
    };
  }

  /**
   * Generate component diagram
   */
  private generateComponentDiagram(pattern: DetectedPattern): MermaidDiagram {
    let code = `graph TB\n`;
    code += `    subgraph App["Application"]\n`;
    code += `        Root[Root Component]\n`;
    code += `        Root --> Layout[Layout]\n`;
    code += `        Layout --> Header[Header]\n`;
    code += `        Layout --> Main[Main Content]\n`;
    code += `        Layout --> Footer[Footer]\n`;
    code += `        Main --> Components[Feature Components]\n`;
    code += `    end\n\n`;

    code += `    subgraph Shared["Shared Components"]\n`;
    code += `        UI[UI Components]\n`;
    code += `        Utils[Utilities]\n`;
    code += `        Hooks[Custom Hooks]\n`;
    code += `    end\n\n`;

    code += `    Components -.-> UI\n`;
    code += `    Components -.-> Utils\n`;
    code += `    Components -.-> Hooks\n\n`;

    code += `    style App fill:#e1f5ff\n`;
    code += `    style Shared fill:#ffe1f5\n`;

    return {
      id: 'component',
      type: 'component',
      title: 'Component Architecture',
      description: 'Component-based architecture showing the hierarchy and relationships',
      code,
      complexity: 'simple'
    };
  }

  /**
   * Generate class diagram for OOP codebases
   */
  generateClassDiagram(coreFiles: CoreFile[]): MermaidDiagram {
    let code = `classDiagram\n`;

    // Take files that likely contain classes
    const classFiles = coreFiles.filter(f => 
      f.path.includes('class') || 
      f.path.includes('model') ||
      f.name.match(/^[A-Z]/)
    ).slice(0, 5);

    classFiles.forEach(file => {
      const className = file.name.replace(/\.[^.]+$/, '');
      code += `    class ${className} {\n`;
      code += `        +properties\n`;
      code += `        +methods()\n`;
      code += `    }\n`;
    });

    // Add some relationships
    if (classFiles.length > 1) {
      code += `\n`;
      for (let i = 0; i < classFiles.length - 1; i++) {
        const class1 = classFiles[i].name.replace(/\.[^.]+$/, '');
        const class2 = classFiles[i + 1].name.replace(/\.[^.]+$/, '');
        code += `    ${class1} --> ${class2}\n`;
      }
    }

    return {
      id: 'class',
      type: 'class',
      title: 'Class Diagram',
      description: 'Object-oriented structure showing main classes and their relationships',
      code,
      complexity: 'moderate'
    };
  }

  /**
   * Generate sequence diagram for API flow
   */
  generateSequenceDiagram(entryPoints: EntryPoint[]): MermaidDiagram {
    let code = `sequenceDiagram\n`;
    code += `    actor Client\n`;
    code += `    participant API\n`;
    code += `    participant Auth\n`;
    code += `    participant Service\n`;
    code += `    participant DB\n\n`;

    code += `    Client->>API: HTTP Request\n`;
    code += `    API->>Auth: Validate Token\n`;
    code += `    Auth-->>API: Token Valid\n`;
    code += `    API->>Service: Process Request\n`;
    code += `    Service->>DB: Query Data\n`;
    code += `    DB-->>Service: Return Data\n`;
    code += `    Service-->>API: Processed Result\n`;
    code += `    API-->>Client: HTTP Response\n`;

    return {
      id: 'sequence',
      type: 'sequence',
      title: 'API Request Sequence',
      description: 'Typical API request flow through the application layers',
      code,
      complexity: 'simple'
    };
  }

  /**
   * Validate Mermaid syntax
   */
  private validateMermaidSyntax(code: string): boolean {
    // Basic validation - check for required keywords
    const hasGraphType = /^(graph|sequenceDiagram|classDiagram|stateDiagram|erDiagram|journey)/m.test(code);
    return hasGraphType;
  }

  /**
   * Estimate diagram complexity
   */
  private estimateComplexity(code: string): 'simple' | 'moderate' | 'complex' {
    const lines = code.split('\n').length;
    const nodes = (code.match(/\[.*?\]/g) || []).length;
    const connections = (code.match(/-->/g) || []).length;

    const score = lines + nodes * 2 + connections * 3;

    if (score < 30) return 'simple';
    if (score < 60) return 'moderate';
    return 'complex';
  }
}

// Made with Bob
