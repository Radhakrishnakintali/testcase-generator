const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');

class TestGenerator {
  constructor(apiKey) {
    this.openai = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY
    });
  }

  async generateTestCases(componentCode, componentName, options = {}) {
    const {
      testType = 'unit',
      framework = 'jest',
      library = 'react-testing-library',
      coverage = 'comprehensive'
    } = options;

    const prompt = this.buildPrompt(componentCode, componentName, testType, framework, library, coverage);

    try {
      // Try gpt-3.5-turbo (more widely available)
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert React developer and test engineer. Generate comprehensive, well-structured test cases using Jest and React Testing Library that achieve 80%+ code coverage including thorough testing of child components.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 4000
      });

      console.log('✅ Tests generated successfully using gpt-3.5-turbo');
      return response.choices[0].message.content;
    } catch (error) {
      console.error('Error generating test cases:', error);
      throw new Error(`Failed to generate test cases: ${error.status} ${error.message}`);
    }
  }

  buildPrompt(componentCode, componentName, testType, framework, library, coverage) {
    // Analyze component code for child components and complex patterns
    const childComponents = this.extractChildComponents(componentCode);
    const customHooks = this.extractCustomHooks(componentCode);
    const contextUsage = this.extractContextUsage(componentCode);
    
    return `
Generate ${coverage} ${testType} tests for the following React component using ${framework} and ${library}.
The tests MUST achieve minimum 80% code coverage across all metrics and MUST include comprehensive testing of child components.

Component Code:
\`\`\`tsx
${componentCode}
\`\`\`

Component Name: ${componentName}

DETECTED CHILD COMPONENTS: ${childComponents.length > 0 ? childComponents.join(', ') : 'None detected'}
DETECTED CUSTOM HOOKS: ${customHooks.length > 0 ? customHooks.join(', ') : 'None detected'}
DETECTED CONTEXT USAGE: ${contextUsage.length > 0 ? contextUsage.join(', ') : 'None detected'}

CRITICAL REQUIREMENTS FOR 80%+ CODE COVERAGE INCLUDING CHILD COMPONENTS:

1. **CHILD COMPONENT TESTING (MANDATORY)**:
   - Test all child component props and interactions
   - Test child component event handlers and callbacks
   - Test conditional rendering of child components
   - Test child component state changes and effects
   - Mock child components when necessary for isolation
   - Test parent-child communication patterns
   - Test child component error boundaries

2. **COMPONENT COMPOSITION TESTING**:
   - Test component tree rendering
   - Test prop drilling and data flow
   - Test component lifecycle interactions
   - Test nested component state management
   - Test component re-rendering optimization

3. **LINE COVERAGE (90%+)**: Test every executable line including:
   - All child component instantiations
   - All prop assignments to child components
   - All conditional child component rendering
   - All child component event handlers

4. **FUNCTION COVERAGE (95%+)**: Test all functions including:
   - Parent component methods
   - Child component callback functions
   - Event handlers passed to children
   - Utility functions used by children

5. **BRANCH COVERAGE (85%+)**: Test all conditional branches including:
   - Child component conditional rendering
   - Props-based child component variations
   - State-dependent child component behavior
   - Error handling in child components

6. **STATEMENT COVERAGE (90%+)**: Test all statements including:
   - Child component prop assignments
   - Child component method calls
   - Child component state updates
   - Child component effect triggers

MANDATORY TEST CATEGORIES FOR CHILD COMPONENTS:

1. **Child Component Rendering Tests**:
   - Verify all child components render correctly
   - Test child component props are passed correctly
   - Test child component default props
   - Test child component prop validation

2. **Child Component Interaction Tests**:
   - Test all child component event handlers
   - Test parent-child communication
   - Test child component callbacks
   - Test child component form submissions

3. **Child Component State Tests**:
   - Test child component state changes
   - Test state synchronization between parent and children
   - Test child component state persistence
   - Test child component state reset

4. **Child Component Integration Tests**:
   - Test multiple child components working together
   - Test child component data sharing
   - Test child component event bubbling
   - Test child component context consumption

5. **Child Component Error Handling**:
   - Test child component error boundaries
   - Test child component prop validation errors
   - Test child component runtime errors
   - Test child component recovery mechanisms

6. **Child Component Performance Tests**:
   - Test child component re-rendering optimization
   - Test child component memoization
   - Test child component lazy loading
   - Test child component cleanup

TECHNICAL REQUIREMENTS:
- Use Jest and React Testing Library
- Mock child components when testing parent in isolation
- Use real child components when testing integration
- Include proper setup and teardown for child components
- Test all child component lifecycle methods
- Include accessibility testing for child components
- Test child component keyboard navigation
- Test child component screen reader compatibility

COVERAGE TARGETS (INCLUDING CHILD COMPONENTS):
- Lines: 90%+ (including all child component interactions)
- Functions: 95%+ (including all child component methods)
- Branches: 85%+ (including all child component conditionals)
- Statements: 90%+ (including all child component statements)

CHILD COMPONENT MOCKING STRATEGY:
- Mock external child components for unit tests
- Use real child components for integration tests
- Mock child component API calls and side effects
- Test both mocked and real child component scenarios

Generate complete, production-ready test code that comprehensively tests the parent component AND all its child components to achieve the coverage targets.
`;
  }

  // Helper method to extract child components from code
  extractChildComponents(componentCode) {
    const childComponents = [];
    
    // Match JSX component usage: <ComponentName
    const jsxMatches = componentCode.match(/<([A-Z][a-zA-Z0-9]*)/g);
    if (jsxMatches) {
      jsxMatches.forEach(match => {
        const componentName = match.substring(1);
        if (!childComponents.includes(componentName)) {
          childComponents.push(componentName);
        }
      });
    }
    
    // Match imported components
    const importMatches = componentCode.match(/import\s+(?:{[^}]*}|\w+)\s+from\s+['"][^'"]*['"]/g);
    if (importMatches) {
      importMatches.forEach(match => {
        const componentMatch = match.match(/import\s+(?:{([^}]*)}|(\w+))/);
        if (componentMatch) {
          if (componentMatch[1]) {
            // Named imports
            const namedImports = componentMatch[1].split(',').map(s => s.trim());
            namedImports.forEach(imp => {
              if (imp.match(/^[A-Z]/)) {
                childComponents.push(imp);
              }
            });
          } else if (componentMatch[2] && componentMatch[2].match(/^[A-Z]/)) {
            // Default import
            childComponents.push(componentMatch[2]);
          }
        }
      });
    }
    
    return [...new Set(childComponents)];
  }

  // Helper method to extract custom hooks
  extractCustomHooks(componentCode) {
    const hooks = [];
    const hookMatches = componentCode.match(/use[A-Z][a-zA-Z0-9]*/g);
    if (hookMatches) {
      hookMatches.forEach(hook => {
        if (!hooks.includes(hook) && !['useState', 'useEffect', 'useContext', 'useReducer', 'useCallback', 'useMemo', 'useRef', 'useImperativeHandle', 'useLayoutEffect', 'useDebugValue'].includes(hook)) {
          hooks.push(hook);
        }
      });
    }
    return [...new Set(hooks)];
  }

  // Helper method to extract context usage
  extractContextUsage(componentCode) {
    const contexts = [];
    const contextMatches = componentCode.match(/useContext\([^)]*\)/g);
    if (contextMatches) {
      contextMatches.forEach(match => {
        const contextName = match.match(/useContext\(([^)]*)\)/);
        if (contextName && contextName[1]) {
          contexts.push(contextName[1]);
        }
      });
    }
    return [...new Set(contexts)];
  }

  async generateTestsForFile(filePath, outputPath) {
    try {
      // Read the component file
      const componentCode = fs.readFileSync(filePath, 'utf8');
      const componentName = path.basename(filePath, path.extname(filePath));

      // Generate test cases
      const testCode = await this.generateTestCases(componentCode, componentName);

      // Write test file
      const testFileName = `${componentName}.test.tsx`;
      const fullOutputPath = path.join(outputPath, testFileName);
      
      fs.writeFileSync(fullOutputPath, testCode);
      
      return {
        success: true,
        testFile: fullOutputPath,
        componentName,
        message: `Test file generated successfully: ${testFileName}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async generateMultipleTests(components, outputDir) {
    const results = [];
    
    for (const component of components) {
      const result = await this.generateTestsForFile(component.path, outputDir);
      results.push({
        component: component.name,
        ...result
      });
    }
    
    return results;
  }

  // Generate test configuration files
  generateJestConfig() {
    return `module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapping: {
    '\\\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  transform: {
    '^.+\\\\.(ts|tsx)$': 'ts-jest',
  },
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.(ts|tsx)',
    '<rootDir>/src/**/*.(test|spec).(ts|tsx)',
  ],
  collectCoverageFrom: [
    'src/**/*.(ts|tsx)',
    '!src/**/*.d.ts',
    '!src/index.tsx',
    '!src/reportWebVitals.ts',
    '!src/**/*.stories.(ts|tsx)',
    '!src/**/*.config.(ts|tsx)',
  ],
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 95,
      lines: 90,
      statements: 90,
    },
  },
  coverageReporters: [
    'text',
    'lcov',
    'html',
    'json-summary'
  ],
  collectCoverage: true,
  coverageDirectory: 'coverage',
  verbose: true,
  testTimeout: 10000,
  maxWorkers: '50%',
  clearMocks: true,
  restoreMocks: true,
};`;
  }

  generateSetupTests() {
    return `import '@testing-library/jest-dom';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn().mockImplementation(() => Promise.resolve()),
  },
});`;
  }
}

module.exports = TestGenerator;