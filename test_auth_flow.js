// Test script to verify authentication and document upload
const API_BASE_URL = 'http://localhost:8000';
const fs = require('fs');
const FormData = require('form-data');
const fetch = require('node-fetch');

async function testAuthFlow() {
  try {
    // 1. Login
    console.log('Testing login...');
    const loginResponse = await fetch(`${API_BASE_URL}/api/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        username: 'test@example.com', // Replace with test user credentials
        password: 'testpassword',     // Replace with test user password
        grant_type: 'password',
      }),
    });

    if (!loginResponse.ok) {
      const errorData = await loginResponse.json();
      throw new Error(`Login failed: ${JSON.stringify(errorData)}`);
    }

    const { access_token, token_type } = await loginResponse.json();
    console.log('✅ Login successful');
    console.log(`Token: ${token_type} ${access_token.substring(0, 15)}...`);

    // 2. Test document upload
    console.log('\nTesting document upload...');
    const formData = new FormData();
    
    // Create a test file
    const testFile = 'test_document.txt';
    fs.writeFileSync(testFile, 'This is a test document content.');
    
    formData.append('file', fs.createReadStream(testFile));
    
    const uploadResponse = await fetch(
      `${API_BASE_URL}/api/upload/?language=en&complexity_level=high_school`,
      {
        method: 'POST',
        headers: {
          'Authorization': `${token_type} ${access_token}`,
          ...formData.getHeaders(),
        },
        body: formData,
      }
    );

    if (!uploadResponse.ok) {
      const errorData = await uploadResponse.json();
      throw new Error(`Upload failed: ${JSON.stringify(errorData)}`);
    }

    const uploadResult = await uploadResponse.json();
    console.log('✅ Document upload successful');
    console.log('Upload result:', JSON.stringify(uploadResult, null, 2));

    // Clean up
    fs.unlinkSync(testFile);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testAuthFlow();
