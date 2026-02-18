const TestGenerator = require('./testGenerator');
const fs = require('fs');
const path = require('path');

// Example usage of the TestGenerator
async function demonstrateTestGeneration() {
  // Initialize with your OpenAI API key
  const testGenerator = new TestGenerator('your-openai-api-key-here');

  // Example React component code
  const sampleComponent = `
import React, { useState } from 'react';

interface ButtonProps {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
}

const Button: React.FC<ButtonProps> = ({ 
  onClick, 
  disabled = false, 
  children, 
  variant = 'primary' 
}) => {
  const [isClicked, setIsClicked] = useState(false);

  const handleClick = () => {
    setIsClicked(true);
    onClick();
    setTimeout(() => setIsClicked(false), 200);
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={\`btn btn-\${variant} \${isClicked ? 'clicked' : ''}\`}
      data-testid="custom-button"
    >
      {children}
    </button>
  );
};

export default Button;
`;

  try {
    console.log('🚀 Generating test cases...');
    
    // Generate test cases
    const testCode = await testGenerator.generateTestCases(
      sampleComponent, 
      'Button',
      {
        testType: 'unit',
        framework: 'jest',
        library: 'react-testing-library',
        coverage: 'comprehensive'
      }
    );

    console.log('✅ Test cases generated successfully!');
    console.log('\n📝 Generated Test Code:');
    console.log('=' * 50);
    console.log(testCode);
    console.log('=' * 50);

    // Save to file
    const outputDir = path.join(__dirname, 'generated-tests');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir);
    }

    const testFilePath = path.join(outputDir, 'Button.test.tsx');
    fs.writeFileSync(testFilePath, testCode);
    
    console.log(`\n💾 Test file saved to: ${testFilePath}`);

    // Generate Jest configuration
    const jestConfig = testGenerator.generateJestConfig();
    const jestConfigPath = path.join(outputDir, 'jest.config.js');
    fs.writeFileSync(jestConfigPath, jestConfig);
    
    console.log(`📋 Jest config saved to: ${jestConfigPath}`);

    // Generate setup tests
    const setupTests = testGenerator.generateSetupTests();
    const setupTestsPath = path.join(outputDir, 'setupTests.ts');
    fs.writeFileSync(setupTestsPath, setupTests);
    
    console.log(`⚙️ Setup tests saved to: ${setupTestsPath}`);

  } catch (error) {
    console.error('❌ Error generating tests:', error.message);
  }
}

// Example of batch test generation
async function demonstrateBatchGeneration() {
  const testGenerator = new TestGenerator('your-openai-api-key-here');

  const components = [
    {
      name: 'Button',
      path: './components/Button.tsx'
    },
    {
      name: 'Input',
      path: './components/Input.tsx'
    }
  ];

  try {
    console.log('🔄 Generating batch tests...');
    const results = await testGenerator.generateMultipleTests(
      components, 
      './generated-tests'
    );

    console.log('✅ Batch generation completed!');
    results.forEach(result => {
      console.log(`${result.component}: ${result.success ? '✅' : '❌'} ${result.message || result.error}`);
    });

  } catch (error) {
    console.error('❌ Error in batch generation:', error.message);
  }
}

// Run examples
if (require.main === module) {
  console.log('🧪 Test Generator Demo\n');
  
  // Check if OpenAI API key is provided
  if (!process.env.OPENAI_API_KEY) {
    console.log('⚠️ Please set your OPENAI_API_KEY environment variable');
    console.log('Example: export OPENAI_API_KEY="your-api-key-here"');
    process.exit(1);
  }

  demonstrateTestGeneration()
    .then(() => {
      console.log('\n🎉 Demo completed successfully!');
    })
    .catch(error => {
      console.error('❌ Demo failed:', error);
    });
}

module.exports = {
  demonstrateTestGeneration,
  demonstrateBatchGeneration
};