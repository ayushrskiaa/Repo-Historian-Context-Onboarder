# 🏗️ Repo-Historian Architecture Documentation

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Patterns](#architecture-patterns)
3. [Component Design](#component-design)
4. [Data Flow](#data-flow)
5. [Service Layer](#service-layer)
6. [API Design](#api-design)
7. [Security Considerations](#security-considerations)
8. [Scalability Strategy](#scalability-strategy)
9. [Technology Decisions](#technology-decisions)

---

## System Overview

Repo-Historian follows a **three-tier architecture** with clear separation of concerns:

```mermaid
graph TB
    subgraph Presentation["Presentation Layer"]
        UI[React UI Components]
        State[State Management]
    end
    
    subgraph Application["Application Layer"]
        API[Express API Gateway]
        Controllers[Controllers]
        Middleware[Middleware]
    end
    
    subgraph Business["Business Logic Layer"]
        GitHub[GitHub Service]
        Analyzer[Analyzer Service]
        Diagram[Diagram Service]
        Docs[Documentation Service]
    end
    
    subgraph Data["Data Layer"]
        Cache[In-Memory Cache]
        External[External APIs]
    end
    
    UI --> API
    API --> Controllers
    Controllers --> GitHub
    Controllers --> Analyzer
    Controllers --> Diagram
    Controllers --> Docs
    GitHub --> External
    Docs --> External
    Controllers --> Cache
    
    style Presentation fill:#e1f5ff
    style Application fill:#fff4e1
    style Business fill:#e1ffe1
    style Data fill:#ffe1e1
```

### Key Architectural Principles

1. **Separation of Concerns**: Each layer has a distinct responsibility
2. **Dependency Injection**: Services are loosely coupled
3. **Single Responsibility**: Each service handles one domain
4. **Open/Closed Principle**: Easy to extend without modification
5. **Interface Segregation**: Clean API contracts

---

## Architecture Patterns

### 1. Layered Architecture

The application is organized into distinct layers:

**Presentation Layer (Frontend)**
- React components for UI
- State management for data
- API client for backend communication

**Application Layer (Backend)**
- Express.js API gateway
- Request routing and validation
- Response formatting

**Business Logic Layer**
- Domain services (GitHub, Analyzer, Diagram, Documentation)
- Core algorithms and processing
- Pattern detection and analysis

**Data Layer**
- In-memory caching
- External API integration
- Data persistence (future: database)

### 2. Service-Oriented Architecture

Each service is independent and focused:

```typescript
// Service Interface Pattern
interface IService {
  initialize(): void;
  process(input: any): Promise<any>;
  cleanup(): void;
}

// Example: GithubService
class GithubService implements IService {
  private octokit: Octokit;
  
  initialize() { /* Setup */ }
  async process(repoUrl: string) { /* Fetch data */ }
  cleanup() { /* Cleanup */ }
}
```

### 3. Repository Pattern (Future)

For data persistence:

```typescript
interface IRepository<T> {
  findById(id: string): Promise<T | null>;
  save(entity: T): Promise<T>;
  delete(id: string): Promise<void>;
}
```

---

## Component Design

### Backend Components

#### 1. API Gateway (server.ts)

**Responsibilities:**
- HTTP server setup
- Middleware configuration
- Route registration
- Error handling
- Health checks

**Key Features:**
- Rate limiting
- CORS configuration
- Request compression
- Security headers (Helmet)
- Graceful shutdown

#### 2. Controllers

**analyzeController.ts**
- Handles HTTP requests
- Validates input
- Orchestrates services
- Manages async operations
- Returns formatted responses

**Design Pattern:** Controller pattern with async/await

```typescript
router.post('/', async (req, res) => {
  // 1. Validate input
  // 2. Generate analysis ID
  // 3. Start async analysis
  // 4. Return immediate response
  // 5. Process in background
});
```

#### 3. Services

**GithubService**
- Fetches repository data
- Parses file structure
- Handles GitHub API rate limits
- Caches responses

**AnalyzerService**
- Categorizes files
- Detects entry points
- Identifies core files
- Detects patterns
- Calculates metrics

**DiagramService**
- Generates Mermaid diagrams
- Creates multiple diagram types
- Validates syntax
- Estimates complexity

**DocumentationService**
- Generates onboarding guides
- Integrates AI insights
- Creates structured documentation
- Formats output

### Frontend Components (Planned)

```
components/
├── RepositoryInput/      # URL input form
├── AnalysisProgress/     # Progress indicator
├── DiagramViewer/        # Mermaid diagram renderer
├── DocumentationView/    # Documentation display
├── ExportButton/         # Export functionality
└── ErrorBoundary/        # Error handling
```

---

## Data Flow

### Analysis Request Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant Controller
    participant GitHub
    participant Analyzer
    participant Diagram
    participant Docs
    participant AI
    
    User->>Frontend: Enter GitHub URL
    Frontend->>API: POST /api/analyze
    API->>Controller: Route request
    Controller->>Controller: Validate & generate ID
    Controller-->>Frontend: Return analysis ID
    
    Note over Controller: Async processing starts
    
    Controller->>GitHub: Fetch repository
    GitHub-->>Controller: Repository data
    
    Controller->>Analyzer: Analyze structure
    Analyzer-->>Controller: Analysis results
    
    Controller->>Diagram: Generate diagrams
    Diagram-->>Controller: Mermaid diagrams
    
    Controller->>Docs: Generate documentation
    Docs->>AI: Request insights
    AI-->>Docs: AI insights
    Docs-->>Controller: Documentation
    
    Controller->>Controller: Store results
    
    Frontend->>API: GET /api/analyze/:id
    API-->>Frontend: Complete results
    Frontend->>User: Display results
```

### File Categorization Algorithm

```typescript
function categorizeFile(file: FileNode): FileCategory {
  // 1. Check dependencies (node_modules, vendor)
  if (isDependency(file)) return 'DEPENDENCY';
  
  // 2. Check tests (test/, spec/, __tests__)
  if (isTest(file)) return 'TEST';
  
  // 3. Check documentation (.md, .txt, docs/)
  if (isDocumentation(file)) return 'DOCUMENTATION';
  
  // 4. Check configuration (.json, .yaml, config files)
  if (isConfiguration(file)) return 'CONFIGURATION';
  
  // 5. Check assets (images, fonts, media)
  if (isAsset(file)) return 'ASSET';
  
  // 6. Check core logic (src/, lib/, app/)
  if (isCoreLogic(file)) return 'CORE_LOGIC';
  
  // 7. Default to boilerplate
  return 'BOILERPLATE';
}
```

### Pattern Detection Algorithm

```typescript
function detectPatterns(paths: string[]): DetectedPattern[] {
  const patterns = [];
  
  // MVC Detection
  if (hasModels && hasViews && hasControllers) {
    patterns.push(createMVCPattern());
  }
  
  // Microservices Detection
  if (multipleServices && hasDocker) {
    patterns.push(createMicroservicesPattern());
  }
  
  // REST API Detection
  if (hasRoutes && hasControllers) {
    patterns.push(createRESTPattern());
  }
  
  // Component-Based Detection
  if (hasComponents || hasReactFiles) {
    patterns.push(createComponentPattern());
  }
  
  return patterns;
}
```

---

## Service Layer

### Service Communication

Services communicate through well-defined interfaces:

```typescript
// Type-safe service contracts
interface AnalysisServices {
  github: GithubService;
  analyzer: AnalyzerService;
  diagram: DiagramService;
  documentation: DocumentationService;
}

// Service orchestration
async function performAnalysis(
  services: AnalysisServices,
  repoUrl: string
): Promise<AnalysisResult> {
  const repoInfo = await services.github.getRepositoryInfo(repoUrl);
  const content = await services.github.fetchRepositoryContent(repoUrl);
  
  const structure = services.analyzer.analyzeStructure(content);
  const entryPoints = services.analyzer.detectEntryPoints(content);
  const coreFiles = services.analyzer.identifyCoreFiles(content);
  const patterns = services.analyzer.detectPatterns(content);
  
  const diagrams = services.diagram.generateDiagrams(
    structure, entryPoints, coreFiles, patterns
  );
  
  const documentation = await services.documentation.generateDocumentation(
    repoInfo, structure, entryPoints, coreFiles, patterns
  );
  
  return { repoInfo, structure, entryPoints, coreFiles, patterns, diagrams, documentation };
}
```

### Error Handling Strategy

```typescript
// Custom error types
class RepositoryNotFoundError extends Error {}
class RateLimitExceededError extends Error {}
class AnalysisTimeoutError extends Error {}

// Error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof RepositoryNotFoundError) {
    return res.status(404).json({ error: 'Repository not found' });
  }
  if (err instanceof RateLimitExceededError) {
    return res.status(429).json({ error: 'Rate limit exceeded' });
  }
  // ... handle other errors
});
```

---

## API Design

### RESTful Principles

1. **Resource-based URLs**: `/api/analyze/:id`
2. **HTTP methods**: GET, POST, DELETE
3. **Status codes**: 200, 201, 400, 404, 500
4. **JSON responses**: Consistent format
5. **Versioning**: `/api/v1/...` (future)

### Response Format

```typescript
// Success response
{
  status: 'success',
  data: { /* result data */ },
  timestamp: '2026-05-02T13:00:00Z'
}

// Error response
{
  error: 'Error Type',
  message: 'Human-readable message',
  details: { /* additional info */ },
  timestamp: '2026-05-02T13:00:00Z'
}
```

### Pagination (Future)

```typescript
{
  data: [...],
  pagination: {
    page: 1,
    pageSize: 20,
    total: 100,
    hasNext: true
  }
}
```

---

## Security Considerations

### 1. Input Validation

```typescript
// URL validation
const githubUrlPattern = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;

// Sanitization
function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}
```

### 2. Rate Limiting

```typescript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests'
});
```

### 3. CORS Configuration

```typescript
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 4. Security Headers

```typescript
app.use(helmet({
  contentSecurityPolicy: true,
  xssFilter: true,
  noSniff: true,
  referrerPolicy: { policy: 'same-origin' }
}));
```

### 5. API Key Protection

```typescript
// Never expose API keys in responses
// Store in environment variables
// Rotate keys regularly
// Use different keys for dev/prod
```

---

## Scalability Strategy

### Current Architecture (MVP)

- In-memory storage
- Single server instance
- Synchronous processing

### Phase 2: Horizontal Scaling

```mermaid
graph LR
    LB[Load Balancer] --> S1[Server 1]
    LB --> S2[Server 2]
    LB --> S3[Server 3]
    S1 --> Redis[Redis Cache]
    S2 --> Redis
    S3 --> Redis
    S1 --> DB[(Database)]
    S2 --> DB
    S3 --> DB
```

**Improvements:**
- Redis for shared caching
- PostgreSQL for persistence
- Load balancer for distribution
- Stateless servers

### Phase 3: Microservices

```mermaid
graph TB
    Gateway[API Gateway] --> Auth[Auth Service]
    Gateway --> Analysis[Analysis Service]
    Gateway --> Diagram[Diagram Service]
    Gateway --> AI[AI Service]
    
    Analysis --> Queue[Message Queue]
    Queue --> Worker1[Worker 1]
    Queue --> Worker2[Worker 2]
    
    Worker1 --> Cache[Redis]
    Worker2 --> Cache
    Worker1 --> DB[(Database)]
    Worker2 --> DB
```

**Improvements:**
- Service isolation
- Message queue for async processing
- Independent scaling
- Fault tolerance

### Performance Optimizations

1. **Caching Strategy**
   - Cache repository data (1 hour TTL)
   - Cache analysis results (24 hours TTL)
   - Cache AI insights (7 days TTL)

2. **Lazy Loading**
   - Load diagrams on demand
   - Paginate large file lists
   - Stream large responses

3. **Compression**
   - Gzip responses
   - Minify JSON
   - Optimize images

4. **Database Indexing** (Future)
   - Index on repository URL
   - Index on analysis timestamp
   - Composite indexes for queries

---

## Technology Decisions

### Why TypeScript?

✅ **Type safety**: Catch errors at compile time  
✅ **Better IDE support**: Autocomplete and refactoring  
✅ **Self-documenting**: Types serve as documentation  
✅ **Easier refactoring**: Confident code changes  

### Why Express.js?

✅ **Mature ecosystem**: Extensive middleware  
✅ **Flexibility**: Not opinionated  
✅ **Performance**: Fast and lightweight  
✅ **Community**: Large community support  

### Why React?

✅ **Component-based**: Reusable UI components  
✅ **Virtual DOM**: Efficient rendering  
✅ **Ecosystem**: Rich library ecosystem  
✅ **Developer experience**: Great tooling  

### Why Mermaid.js?

✅ **Text-based**: Easy to generate programmatically  
✅ **Multiple diagram types**: Flexible visualization  
✅ **No dependencies**: Renders in browser  
✅ **Version control friendly**: Text format  

### Why IBM watsonx?

✅ **Enterprise-grade**: Production-ready AI  
✅ **Customizable**: Fine-tune models  
✅ **Secure**: Data privacy controls  
✅ **Hackathon alignment**: IBM Bob Hackathon  

---

## Future Enhancements

### Short-term (1-3 months)

- [ ] Frontend implementation
- [ ] Database integration
- [ ] User authentication
- [ ] Export to PDF/HTML
- [ ] Custom pattern definitions

### Medium-term (3-6 months)

- [ ] Multi-language support (Python, Java, Go)
- [ ] Real-time collaboration
- [ ] VS Code extension
- [ ] CI/CD integration
- [ ] Advanced AI insights

### Long-term (6-12 months)

- [ ] Team analytics dashboard
- [ ] Historical trend analysis
- [ ] Security vulnerability scanning
- [ ] Performance profiling
- [ ] Custom AI model training

---

## Conclusion

The Repo-Historian architecture is designed for:

- **Maintainability**: Clear separation of concerns
- **Scalability**: Easy to scale horizontally
- **Extensibility**: Simple to add new features
- **Testability**: Services are independently testable
- **Performance**: Optimized for speed and efficiency

The modular design allows for incremental improvements while maintaining stability and reliability.

---

**Last Updated**: May 2, 2026  
**Version**: 1.0.0  
**Author**: IBM Bob Hackathon Team