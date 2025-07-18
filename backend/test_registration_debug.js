const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:5050/api';

async function testRegistrationDebug() {
  try {
    console.log('🔍 Registration Debug Test\n');

    // Step 1: Get colleges to see what's available
    console.log('1. Getting colleges...');
    const collegesResponse = await axios.get(`${BASE_URL}/public/colleges`);
    
    if (!collegesResponse.data.success) {
      throw new Error('Failed to get colleges: ' + collegesResponse.data.message);
    }

    const colleges = collegesResponse.data.colleges;
    console.log(`✅ Found ${colleges.length} colleges:`);
    colleges.forEach((college, index) => {
      console.log(`   ${index + 1}. ${college.name} (ID: ${college.id})`);
    });

    if (colleges.length === 0) {
      console.log('❌ No colleges available for testing');
      return;
    }

    // Step 2: Test registration with sample data
    const testCollege = colleges[0];
    console.log(`\n2. Testing registration with college: ${testCollege.name} (${testCollege.id})`);

    const testRegistrationData = {
      fullName: 'Test User',
      email: `test${Date.now()}@example.com`,
      phone: '9876543210',
      college: testCollege.id,
      batchYear: '2024', // Try with 2024 first
      role: 'regular-member'
    };

    console.log('Registration data:', testRegistrationData);

    try {
      const registerResponse = await axios.post(`${BASE_URL}/auth/register`, testRegistrationData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (registerResponse.data.success) {
        console.log('✅ Registration successful!');
        console.log('User ID:', registerResponse.data.user.id);
        console.log('Token:', registerResponse.data.token.substring(0, 20) + '...');
      } else {
        console.log('❌ Registration failed:', registerResponse.data.message);
      }
    } catch (error) {
      console.log('❌ Registration error:', error.response?.status);
      console.log('Error details:', error.response?.data);
      
      // If it's a batch year error, try to get available batch years
      if (error.response?.status === 400 && error.response?.data?.field === 'batchYear') {
        console.log('\n3. Getting available batch years for debugging...');
        
        try {
          // Test the batch year validation directly
          const testData = {
            collegeId: testCollege.id,
            batchYear: '2024'
          };
          
          const validationResponse = await axios.post(`${BASE_URL}/admin/test-batch-validation`, testData);
          console.log('Batch validation test result:', validationResponse.data);
        } catch (validationError) {
          console.log('Could not test batch validation directly:', validationError.message);
        }
      }
    }

    // Step 3: Test with different batch years if first attempt failed
    console.log('\n4. Testing with different batch years...');
    const batchYears = ['2023', '2024', '2025', '2026'];
    
    for (const batchYear of batchYears) {
      console.log(`\n   Testing batch year: ${batchYear}`);
      
      const testData = {
        fullName: 'Test User',
        email: `test${Date.now()}_${batchYear}@example.com`,
        phone: '9876543210',
        college: testCollege.id,
        batchYear: batchYear,
        role: 'regular-member'
      };

      try {
        const response = await axios.post(`${BASE_URL}/auth/register`, testData, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (response.data.success) {
          console.log(`   ✅ Success with batch year ${batchYear}!`);
          break;
        } else {
          console.log(`   ❌ Failed with batch year ${batchYear}:`, response.data.message);
        }
      } catch (error) {
        console.log(`   ❌ Error with batch year ${batchYear}:`, error.response?.data?.message || error.message);
      }
    }

    console.log('\n🎯 Debug test completed!');

  } catch (error) {
    console.error('❌ Debug test failed:', error.response?.data || error.message);
  }
}

// Run the debug test
testRegistrationDebug(); 