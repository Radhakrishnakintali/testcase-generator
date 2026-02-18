const axios = require('axios');

async function testAPI() {
  try {
    console.log('Testing /api/hello...');
    const helloResponse = await axios.get('http://localhost:5000/api/hello');
    console.log('Hello response:', helloResponse.data);
    
    console.log('\nTesting /api/generate-tests...');
    const testResponse = await axios.post('http://localhost:5000/api/generate-tests', {
      componentCode: `
import React from 'react';

const TestComponent = () => {
  return <div>Hello World</div>;
};

export default TestComponent;
      `,
      componentName: 'TestComponent',
      options: {
        testType: 'unit',
        coverage: 'basic'
      }
    });
    
    console.log('Test generation response:', testResponse.data);
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

testAPI();