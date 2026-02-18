# AI-Powered Test Generator

Generate comprehensive Jest and React Testing Library test cases using OpenAI GPT-4.

## Features

- 🤖 AI-powered test case generation using OpenAI GPT-4
- 🧪 Jest and React Testing Library integration
- 📝 Comprehensive test coverage (rendering, interactions, state, props, errors)
- 🔧 Automatic Jest configuration generation
- 📦 Batch processing for multiple components
- 🌐 REST API endpoints for integration
- 🎯 TypeScript support

## Setup

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Set OpenAI API Key

```bash
# Set environment variable
export OPENAI_API_KEY="your-openai-api-key-here"

# Or create a .env file
echo "OPENAI_API_KEY=your-openai-api-key-here" > .env
```

### 3. Start the Server

```bash
npm run dev
```

## API Endpoints

### Generate Test Cases
```http
POST /api/generate-tests
Content-Type: application/json

{
  "componentCode": "your-react-component-code",
  "componentName": "ComponentName",
  "options": {
    "testType": "unit",
    "framework": "jest",
    "library": "react-testing-library",
    "coverage": "comprehensive"
  }
}
```

### Generate Test File
```http
POST /api/generate-test-file
Content-Type: application/json

{
  "componentCode": "your-react-component-code",
  "componentName": "ComponentName",
  "outputPath": "./tests"
}
```

### Get Jest Configuration
```http
GET /api/jest-config
```

### Get Setup Tests
```http
GET /api/setup-tests
```

### Batch Generate Tests
```http
POST /api/generate-batch-tests
Content-Type: application/json

{
  "components": [
    {
      "name": "Button",
      "path": "./components/Button.tsx",
      "code": "component-code-here"
    }
  ],
  "outputDir": "./tests"
}
```

## Usage Examples

### Basic Usage

```javascript
const TestGenerator = require('./testGenerator');

const generator = new TestGenerator('your-api-key');

const componentCode = `
import React, { useState } from 'react';

const Counter = () => {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <span data-testid="count">{count}</span>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
};

export default Counter;
`;

// Generate tests
const tests = await generator.generateTestCases(
  componentCode, 
  'Counter',
  { coverage: 'comprehensive' }
);

console.log(tests);
```

### Client-Side Usage

```typescript
import TestGeneratorClient from './testGeneratorClient';

const client = new TestGeneratorClient();

const result = await client.generateTests(
  componentCode,
  'MyComponent',
  { coverage: 'comprehensive' }
);

if (result.success) {
  console.log('Generated tests:', result.testCode);
} else {
  console.error('Error:', result.error);
}
```

## Generated Test Structure

The AI generates tests that include:

- **Rendering Tests**: Verify component renders without crashing
- **Props Tests**: Test different prop combinations and edge cases
- **Interaction Tests**: Test user interactions (clicks, form inputs)
- **State Tests**: Verify state changes and updates
- **Accessibility Tests**: Basic accessibility checks
- **Error Handling**: Test error scenarios and edge cases

### Example Generated Test

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Button from './Button';

describe('Button Component', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    mockOnClick.mockClear();
  });

  describe('Rendering', () => {
    it('renders without crashing', () => {
      render(<Button onClick={mockOnClick}>Click me</Button>);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('displays children content', () => {
      render(<Button onClick={mockOnClick}>Test Button</Button>);
      expect(screen.getByText('Test Button')).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('calls onClick when clicked', () => {
      render(<Button onClick={mockOnClick}>Click me</Button>);
      fireEvent.click(screen.getByRole('button'));
      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });

    it('does not call onClick when disabled', () => {
      render(<Button onClick={mockOnClick} disabled>Click me</Button>);
      fireEvent.click(screen.getByRole('button'));
      expect(mockOnClick).not.toHaveBeenCalled();
    });
  });

  // ... more tests
});
```

## Configuration Options

### Test Generation Options

- `testType`: 'unit' | 'integration' | 'e2e'
- `framework`: 'jest' | 'vitest'
- `library`: 'react-testing-library' | 'enzyme'
- `coverage`: 'basic' | 'comprehensive' | 'minimal'

### Jest Configuration

The generator creates a complete Jest configuration including:

- TypeScript support
- jsdom environment
- CSS module mocking
- Coverage thresholds
- Test file patterns

## Best Practices

1. **Component Structure**: Ensure components have clear props interfaces
2. **Test IDs**: Use `data-testid` attributes for reliable element selection
3. **Accessibility**: Include ARIA labels and roles for better test coverage
4. **Error Boundaries**: Implement error handling for robust testing
5. **Mocking**: The generator automatically suggests appropriate mocks

## Troubleshooting

### Common Issues

1. **API Key Error**: Ensure OPENAI_API_KEY is set correctly
2. **Rate Limits**: OpenAI has rate limits; implement retry logic if needed
3. **Large Components**: Break down large components for better test generation
4. **Dependencies**: Ensure all required testing dependencies are installed

### Required Dependencies

```json
{
  "devDependencies": {
    "@testing-library/react": "^13.4.0",
    "@testing-library/jest-dom": "^5.16.5",
    "@testing-library/user-event": "^14.4.3",
    "jest": "^29.5.0",
    "ts-jest": "^29.1.0"
  }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Submit a pull request

## License

MIT License - see LICENSE file for details.