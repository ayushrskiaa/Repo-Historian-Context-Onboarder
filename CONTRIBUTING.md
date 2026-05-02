# Contributing to Repo-Historian

First off, thank you for considering contributing to Repo-Historian! It's people like you that make this tool better for everyone.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)

## Code of Conduct

This project and everyone participating in it is governed by our commitment to creating a welcoming and inclusive environment. By participating, you are expected to uphold this standard.

### Our Standards

- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git
- GitHub account
- Basic knowledge of TypeScript and React

### Setting Up Development Environment

1. **Fork the repository**
   ```bash
   # Click the "Fork" button on GitHub
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/repo-historian.git
   cd repo-historian
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/original/repo-historian.git
   ```

4. **Install dependencies**
   ```bash
   npm run install:all
   ```

5. **Set up environment variables**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your credentials
   ```

6. **Start development servers**
   ```bash
   npm run dev
   ```

## Development Process

### Branching Strategy

We use a simplified Git Flow:

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Urgent production fixes

### Creating a Feature Branch

```bash
# Update your local repository
git checkout develop
git pull upstream develop

# Create a feature branch
git checkout -b feature/your-feature-name
```

### Making Changes

1. **Write code** following our [coding standards](#coding-standards)
2. **Write tests** for new functionality
3. **Update documentation** if needed
4. **Commit changes** with clear messages

```bash
git add .
git commit -m "feat: add new feature description"
```

### Commit Message Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```bash
feat(analyzer): add Python file detection
fix(github): handle rate limit errors
docs(readme): update installation instructions
test(analyzer): add unit tests for file categorization
```

## Pull Request Process

### Before Submitting

1. **Update your branch**
   ```bash
   git checkout develop
   git pull upstream develop
   git checkout feature/your-feature-name
   git rebase develop
   ```

2. **Run tests**
   ```bash
   npm test
   ```

3. **Run linter**
   ```bash
   npm run lint
   ```

4. **Build the project**
   ```bash
   npm run build
   ```

### Submitting Pull Request

1. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create Pull Request on GitHub**
   - Go to your fork on GitHub
   - Click "New Pull Request"
   - Select `develop` as the base branch
   - Fill in the PR template

3. **PR Template**
   ```markdown
   ## Description
   Brief description of changes
   
   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation update
   
   ## Testing
   - [ ] Unit tests pass
   - [ ] Integration tests pass
   - [ ] Manual testing completed
   
   ## Checklist
   - [ ] Code follows style guidelines
   - [ ] Self-review completed
   - [ ] Comments added for complex code
   - [ ] Documentation updated
   - [ ] No new warnings generated
   ```

### Review Process

1. **Automated checks** must pass (CI/CD)
2. **Code review** by at least one maintainer
3. **Address feedback** and update PR
4. **Approval** from maintainer
5. **Merge** by maintainer

## Coding Standards

### TypeScript

```typescript
// ✅ Good
interface UserData {
  id: string;
  name: string;
  email: string;
}

function getUserById(id: string): Promise<UserData> {
  // Implementation
}

// ❌ Bad
function getUser(id: any): any {
  // Implementation
}
```

### Naming Conventions

- **Files**: `camelCase.ts` or `PascalCase.tsx` (for React components)
- **Classes**: `PascalCase`
- **Functions**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Interfaces**: `IPascalCase` or `PascalCase`
- **Types**: `PascalCase`

### Code Style

```typescript
// Use const/let, not var
const API_URL = 'https://api.example.com';
let counter = 0;

// Use arrow functions
const add = (a: number, b: number): number => a + b;

// Use async/await over promises
async function fetchData(): Promise<Data> {
  const response = await fetch(API_URL);
  return response.json();
}

// Use template literals
const message = `Hello, ${name}!`;

// Use destructuring
const { id, name } = user;

// Use optional chaining
const email = user?.contact?.email;
```

### File Organization

```typescript
// 1. Imports (external first, then internal)
import express from 'express';
import { Router } from 'express';

import { UserService } from './services/userService';
import { validateInput } from './utils/validation';

// 2. Types and interfaces
interface RequestData {
  // ...
}

// 3. Constants
const MAX_RETRIES = 3;

// 4. Main code
export class UserController {
  // ...
}

// 5. Helper functions (if any)
function helperFunction() {
  // ...
}
```

## Testing Guidelines

### Unit Tests

```typescript
// Example: analyzer.test.ts
describe('AnalyzerService', () => {
  let analyzer: AnalyzerService;

  beforeEach(() => {
    analyzer = new AnalyzerService();
  });

  describe('categorizeFile', () => {
    it('should categorize test files correctly', () => {
      const file = { name: 'test.spec.ts', path: 'src/test.spec.ts' };
      const category = analyzer.categorizeFile(file);
      expect(category).toBe('TEST');
    });

    it('should categorize core logic files correctly', () => {
      const file = { name: 'service.ts', path: 'src/services/service.ts' };
      const category = analyzer.categorizeFile(file);
      expect(category).toBe('CORE_LOGIC');
    });
  });
});
```

### Test Coverage

- Aim for **80%+ code coverage**
- Write tests for:
  - All public methods
  - Edge cases
  - Error conditions
  - Complex logic

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- analyzer.test.ts
```

## Documentation

### Code Comments

```typescript
/**
 * Analyzes repository structure and categorizes files
 * 
 * @param root - Root file node of the repository
 * @returns FileStructure with categorized files and statistics
 * 
 * @example
 * ```typescript
 * const structure = analyzer.analyzeStructure(rootNode);
 * console.log(structure.totalFiles);
 * ```
 */
analyzeStructure(root: FileNode): FileStructure {
  // Implementation
}
```

### README Updates

When adding new features:
1. Update feature list
2. Add usage examples
3. Update API documentation
4. Add configuration options

### Architecture Documentation

For significant changes:
1. Update `docs/ARCHITECTURE.md`
2. Add diagrams if needed
3. Explain design decisions
4. Document trade-offs

## Areas for Contribution

### High Priority

- [ ] Frontend implementation (React UI)
- [ ] Database integration (PostgreSQL)
- [ ] User authentication
- [ ] Export to PDF/HTML
- [ ] Performance optimizations

### Medium Priority

- [ ] Multi-language support (Python, Java, Go)
- [ ] Advanced pattern detection
- [ ] Custom AI model integration
- [ ] Real-time collaboration features
- [ ] VS Code extension

### Low Priority

- [ ] Additional diagram types
- [ ] Theme customization
- [ ] Internationalization (i18n)
- [ ] Mobile responsive design
- [ ] Accessibility improvements

### Good First Issues

Look for issues labeled `good-first-issue`:
- Documentation improvements
- Bug fixes
- Test coverage improvements
- Code refactoring
- UI enhancements

## Getting Help

### Communication Channels

- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: Questions and general discussion
- **Pull Request Comments**: Code review discussions

### Questions?

If you have questions:
1. Check existing documentation
2. Search closed issues
3. Ask in GitHub Discussions
4. Create a new issue with `question` label

## Recognition

Contributors will be:
- Listed in `CONTRIBUTORS.md`
- Mentioned in release notes
- Credited in documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Repo-Historian! 🎉