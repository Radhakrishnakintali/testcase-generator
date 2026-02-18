import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './App.css';

interface TestGenerationOptions {
  testType?: 'unit' | 'integration' | 'e2e';
  framework?: 'jest' | 'vitest';
  library?: 'react-testing-library' | 'enzyme';
  coverage?: 'basic' | 'comprehensive' | 'minimal';
}

function App() {
  const [message, setMessage] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [componentCode, setComponentCode] = useState(`import React, { useState } from 'react';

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

export default Button;`);
  
  const [generatedTests, setGeneratedTests] = useState('');
  const [componentName, setComponentName] = useState('Button');
  const [isGenerating, setIsGenerating] = useState(false);
  const [testOptions, setTestOptions] = useState<TestGenerationOptions>({
    testType: 'unit',
    framework: 'jest',
    library: 'react-testing-library',
    coverage: 'comprehensive'
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    axios.get('http://localhost:5000/api/hello')
      .then(response => setMessage(response.data.message))
      .catch(error => console.error('Error:', error));
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      
      // If it's a code file, read its content
      if (file.name.endsWith('.tsx') || file.name.endsWith('.ts') || file.name.endsWith('.jsx') || file.name.endsWith('.js')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          setComponentCode(content);
          
          // Extract component name from filename
          const name = file.name.split('.')[0];
          setComponentName(name);
        };
        reader.readAsText(file);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      setUploadedFile(file);
      
      // Handle code files
      if (file.name.endsWith('.tsx') || file.name.endsWith('.ts') || file.name.endsWith('.jsx') || file.name.endsWith('.js')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          setComponentCode(content);
          
          // Extract component name from filename
          const name = file.name.split('.')[0];
          setComponentName(name);
        };
        reader.readAsText(file);
      }
    }
  };

  const generateTests = async () => {
    if (!componentCode.trim()) {
      alert('Please provide component code to generate tests');
      return;
    }

    setIsGenerating(true);
    setGeneratedTests('// Generating tests... Please wait...');

    try {
      const response = await axios.post('http://localhost:5000/api/generate-tests', {
        componentCode,
        componentName,
        options: testOptions
      });

      if (response.data.success) {
        setGeneratedTests(response.data.testCode);
      } else {
        setGeneratedTests(`// Error generating tests: ${response.data.error}`);
      }
    } catch (error) {
      console.error('Error generating tests:', error);
      setGeneratedTests(`// Error: ${error instanceof Error ? error.message : 'Failed to generate tests'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedTests);
      alert('Test code copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy: ', err);
      // Fallback for older browsers
      if (editorRef.current) {
        editorRef.current.select();
        document.execCommand('copy');
        alert('Test code copied to clipboard!');
      }
    }
  };

  const clearTests = () => {
    setGeneratedTests('');
  };

  const extractComponentName = (code: string): string => {
    const functionMatch = code.match(/function\s+(\w+)/);
    const constMatch = code.match(/const\s+(\w+)\s*=/);
    const classMatch = code.match(/class\s+(\w+)/);
    
    return functionMatch?.[1] || constMatch?.[1] || classMatch?.[1] || 'Component';
  };

  // Auto-extract component name when code changes
  useEffect(() => {
    if (componentCode) {
      const extractedName = extractComponentName(componentCode);
      if (extractedName !== 'Component') {
        setComponentName(extractedName);
      }
    }
  }, [componentCode]);

  return (
    <div className="App">
      <header className="App-header">
        <h1>AI Test Generator</h1>
        <p>{message || 'Loading...'}</p>
      </header>
      
      <div className="panels-container">
        {/* Upload/Input Panel */}
        <div className="panel upload-panel">
          <h2>Component Input</h2>
          <div className="panel-content">
            <div className="input-section">
              <div className="component-name-input">
                <label htmlFor="componentName">Component Name:</label>
                <input
                  id="componentName"
                  type="text"
                  value={componentName}
                  onChange={(e) => setComponentName(e.target.value)}
                  className="component-name-field"
                  placeholder="Enter component name"
                />
              </div>

              <div className="test-options">
                <h4>Test Options:</h4>
                <div className="options-grid">
                  <select 
                    value={testOptions.coverage} 
                    onChange={(e) => setTestOptions({...testOptions, coverage: e.target.value as any})}
                  >
                    <option value="basic">Basic Coverage</option>
                    <option value="comprehensive">Comprehensive</option>
                    <option value="minimal">Minimal</option>
                  </select>
                  
                  <select 
                    value={testOptions.testType} 
                    onChange={(e) => setTestOptions({...testOptions, testType: e.target.value as any})}
                  >
                    <option value="unit">Unit Tests</option>
                    <option value="integration">Integration Tests</option>
                  </select>
                </div>
              </div>
            </div>

            <div 
              className="upload-area"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="upload-content">
                {uploadedFile ? (
                  <div className="uploaded-file">
                    <p>✅ Uploaded: {uploadedFile.name}</p>
                    <p>Size: {(uploadedFile.size / 1024).toFixed(2)} KB</p>
                    <p>Type: {uploadedFile.type}</p>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <p>📁 Upload React Component File</p>
                    <p>Supported: .tsx, .ts, .jsx, .js</p>
                  </div>
                )}
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".tsx,.ts,.jsx,.js"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />

            <div className="component-code-section">
              <h4>Component Code:</h4>
              <textarea
                value={componentCode}
                onChange={(e) => setComponentCode(e.target.value)}
                className="component-code-input"
                placeholder="Paste your React component code here..."
                rows={10}
              />
            </div>

            <button 
              onClick={generateTests} 
              disabled={isGenerating || !componentCode.trim()}
              className="generate-btn"
            >
              {isGenerating ? '🔄 Generating Tests...' : '🧪 Generate Tests'}
            </button>
          </div>
        </div>
        
        {/* Generated Tests Panel */}
        <div className="panel editor-panel">
          <h2>Generated Test Cases</h2>
          <div className="panel-content">
            <div className="editor-controls">
              <button onClick={copyToClipboard} className="copy-btn" disabled={!generatedTests}>
                📋 Copy Tests
              </button>
              <button onClick={clearTests} className="clear-btn">
                🗑️ Clear
              </button>
              <span className="test-info">
                {generatedTests && `Component: ${componentName}`}
              </span>
            </div>
            
            <textarea
              ref={editorRef}
              value={generatedTests}
              onChange={(e) => setGeneratedTests(e.target.value)}
              className="code-editor"
              placeholder="Generated test cases will appear here..."
              spellCheck={false}
            />
            
            <div className="editor-info">
              <span>Lines: {generatedTests.split('\n').length}</span>
              <span>Characters: {generatedTests.length}</span>
              {generatedTests && (
                <span className="test-status">✅ Tests Ready</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;