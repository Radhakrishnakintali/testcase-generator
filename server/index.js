require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Add request logging middleware
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// Global testGenerator variable
global.testGenerator = null;

// Initialize test generator only if API key is available
try {
  const TestGenerator = require('./testGenerator');
  console.log('🔄 Attempting to initialize TestGenerator...');
  global.testGenerator = new TestGenerator();
  console.log('✅ Test generator initialized with OpenAI');
  console.log('🔑 API Key present:', !!process.env.OPENAI_API_KEY);
} catch (error) {
  console.log('❌ Test generator initialization failed:', error.message);
  console.log('⚠️ Test generator not available - OpenAI API key required');
  console.log('Set OPENAI_API_KEY environment variable to enable test generation');
}

app.get('/api/hello', (req, res) => {
  console.log('🏠 Hello endpoint called');
  res.json({ 
    message: 'Hello from Node.js backend!',
    testGeneratorAvailable: !!global.testGenerator,
    apiKeyPresent: !!process.env.OPENAI_API_KEY,
    testGeneratorType: typeof global.testGenerator
  });
});

// Debug endpoint to check testGenerator status
app.get('/api/debug', (req, res) => {
  console.log('🐛 Debug endpoint called');
  res.json({
    testGeneratorExists: !!global.testGenerator,
    testGeneratorType: typeof global.testGenerator,
    apiKeyPresent: !!process.env.OPENAI_API_KEY,
    apiKeyLength: process.env.OPENAI_API_KEY ? process.env.OPENAI_API_KEY.length : 0
  });
});



// Generate test cases from component code
app.post('/api/generate-tests', async (req, res) => {
  console.log('📝 Test generation request received');
  console.log('🔍 TestGenerator available:', !!global.testGenerator);
  console.log('📋 Request body keys:', Object.keys(req.body));
  
  if (!global.testGenerator) {
    console.log('❌ TestGenerator is null, returning 503');
    return res.status(503).json({
      success: false,
      error: 'Test generation service not available. Please set OPENAI_API_KEY environment variable.'
    });
  }

  try {
    const {componentCode, componentName, options } = req.body;
    console.log('📋 Component name:', componentName);
    console.log('⚙️ Options:', options);

    if (!componentCode || !componentName) {
      return res.status(400).json({ 
        error: 'Component code and name are required' 
      });
    }

    console.log('🚀 Generating tests...');
    const testCode = await global.testGenerator.generateTestCases(
      componentCode, 
      componentName, 
      options
    );

    console.log('✅ Tests generated successfully');
    res.json({
      success: true,
      testCode,
      componentName,
      message: 'Test cases generated successfully'
    });
  } catch (error) {
    console.error('❌ Error generating tests:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Generate test file from uploaded component
app.post('/api/generate-test-file', async (req, res) => {
  if (!global.testGenerator) {
    return res.status(503).json({
      success: false,
      error: 'Test generation service not available. Please set OPENAI_API_KEY environment variable.'
    });
  }

  try {
    const { componentCode, componentName, outputPath } = req.body;

    if (!componentCode || !componentName) {
      return res.status(400).json({ 
        error: 'Component code and name are required' 
      });
    }

    // Create temporary file
    const tempDir = path.join(__dirname, 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir);
    }

    const tempFilePath = path.join(tempDir, `${componentName}.tsx`);
    fs.writeFileSync(tempFilePath, componentCode);

    // Generate test
    const result = await global.testGenerator.generateTestsForFile(
      tempFilePath, 
      outputPath || tempDir
    );

    // Clean up temp file
    fs.unlinkSync(tempFilePath);

    if (result.success) {
      const testContent = fs.readFileSync(result.testFile, 'utf8');
      res.json({
        ...result,
        testContent
      });
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('Error generating test file:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get Jest configuration
app.get('/api/jest-config', (req, res) => {
  try {
    const jestConfig = `module.exports = {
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
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};`;
    
    res.json({
      success: true,
      config: jestConfig
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get setup tests configuration
app.get('/api/setup-tests', (req, res) => {
  try {
    const setupTests = `import '@testing-library/jest-dom';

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

    res.json({
      success: true,
      setup: setupTests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Batch generate tests for multiple components
app.post('/api/generate-batch-tests', async (req, res) => {
  if (!global.testGenerator) {
    return res.status(503).json({
      success: false,
      error: 'Test generation service not available. Please set OPENAI_API_KEY environment variable.'
    });
  }

  try {
    const { components, outputDir } = req.body;

    if (!components || !Array.isArray(components)) {
      return res.status(400).json({ 
        error: 'Components array is required' 
      });
    }

    const results = await global.testGenerator.generateMultipleTests(components, outputDir);

    res.json({
      success: true,
      results,
      message: `Generated tests for ${results.length} components`
    });
  } catch (error) {
    console.error('Error generating batch tests:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log('📡 Available endpoints:');
  console.log('  GET  /api/hello - Server status');
  console.log('  GET  /api/debug - Debug info');
  console.log('  POST /api/generate-tests - Generate test code');
  console.log('  POST /api/generate-test-file - Generate and save test file');
  console.log('  GET  /api/jest-config - Get Jest configuration');
  console.log('  GET  /api/setup-tests - Get setup tests configuration');
  console.log('  POST /api/generate-batch-tests - Generate tests for multiple components');
  
  if (global.testGenerator) {
    console.log('✅ AI test generation is available');
  } else {
    console.log('⚠️  AI test generation disabled - set OPENAI_API_KEY to enable');
  }
});