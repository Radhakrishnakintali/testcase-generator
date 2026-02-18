interface TestGenerationOptions {
  testType?: 'unit' | 'integration' | 'e2e';
  framework?: 'jest' | 'vitest';
  library?: 'react-testing-library' | 'enzyme';
  coverage?: 'basic' | 'comprehensive' | 'minimal';
}

interface TestGenerationResponse {
  success: boolean;
  testCode?: string;
  testContent?: string;
  componentName?: string;
  message?: string;
  error?: string;
}

interface BatchTestComponent {
  name: string;
  path: string;
  code: string;
}

class TestGeneratorClient {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:5000/api') {
    this.baseUrl = baseUrl;
  }

  async generateTests(
    componentCode: string,
    componentName: string,
    options?: TestGenerationOptions
  ): Promise<TestGenerationResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/generate-tests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          componentCode,
          componentName,
          options: options || {}
        }),
      });

      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async generateTestFile(
    componentCode: string,
    componentName: string,
    outputPath?: string
  ): Promise<TestGenerationResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/generate-test-file`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          componentCode,
          componentName,
          outputPath
        }),
      });

      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async getJestConfig(): Promise<{ success: boolean; config?: string; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/jest-config`);
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async getSetupTests(): Promise<{ success: boolean; setup?: string; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/setup-tests`);
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  async generateBatchTests(
    components: BatchTestComponent[],
    outputDir?: string
  ): Promise<{ success: boolean; results?: any[]; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/generate-batch-tests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          components,
          outputDir
        }),
      });

      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  // Utility method to extract component code from file content
  extractComponentCode(fileContent: string): string {
    // Remove imports and exports for cleaner analysis
    const lines = fileContent.split('\n');
    const componentStart = lines.findIndex(line => 
      line.includes('function ') || line.includes('const ') || line.includes('class ')
    );
    
    if (componentStart === -1) return fileContent;
    
    return lines.slice(componentStart).join('\n');
  }

  // Utility method to get component name from file content
  extractComponentName(fileContent: string): string {
    const functionMatch = fileContent.match(/function\s+(\w+)/);
    const constMatch = fileContent.match(/const\s+(\w+)\s*=/);
    const classMatch = fileContent.match(/class\s+(\w+)/);
    
    return functionMatch?.[1] || constMatch?.[1] || classMatch?.[1] || 'Component';
  }
}

export default TestGeneratorClient;
export type { TestGenerationOptions, TestGenerationResponse, BatchTestComponent };