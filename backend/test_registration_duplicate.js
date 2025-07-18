const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:5050/api';
const TEST_USER_EMAIL = 'test@example.com'; // Replace with actual test user email
const TEST_USER_PASSWORD = 'testpassword'; // Replace with actual test user password

async function testRegistrationDuplicate() {
  try {
    console.log('🧪 Testing Registration Duplicate Prevention\n');

    // Step 1: Login to get auth token
    console.log('1. Logging in...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: TEST_USER_EMAIL,
      password: TEST_USER_PASSWORD
    });

    if (!loginResponse.data.success) {
      throw new Error('Login failed: ' + loginResponse.data.message);
    }

    const token = loginResponse.data.token;
    const userId = loginResponse.data.user.id;
    console.log('✅ Login successful');

    // Step 2: Get available events
    console.log('\n2. Getting available events...');
    const eventsResponse = await axios.get(`${BASE_URL}/events`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!eventsResponse.data.success || !eventsResponse.data.events.length) {
      throw new Error('No events available for testing');
    }

    const testEvent = eventsResponse.data.events[0];
    console.log(`✅ Found test event: ${testEvent.title} (ID: ${testEvent.id})`);

    // Step 3: Test normal registration
    console.log('\n3. Testing normal registration...');
    const registerResponse = await axios.post(`${BASE_URL}/events/${testEvent.id}/register`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!registerResponse.data.success) {
      console.log('⚠️  Normal registration failed (might be expected if already registered):', registerResponse.data.message);
    } else {
      console.log('✅ Normal registration successful');
    }

    // Step 4: Test duplicate registration attempt
    console.log('\n4. Testing duplicate registration attempt...');
    try {
      const duplicateResponse = await axios.post(`${BASE_URL}/events/${testEvent.id}/register`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (duplicateResponse.data.success) {
        console.log('❌ Duplicate registration succeeded (this should not happen)');
      } else {
        console.log('✅ Duplicate registration properly rejected:', duplicateResponse.data.message);
      }
    } catch (error) {
      if (error.response && error.response.data) {
        console.log('✅ Duplicate registration properly rejected:', error.response.data.message);
      } else {
        console.log('❌ Unexpected error during duplicate registration:', error.message);
      }
    }

    // Step 5: Test payment registration (if event is paid)
    if (testEvent.isPaid) {
      console.log('\n5. Testing payment registration...');
      
      // Get admin info for paid event
      const adminResponse = await axios.get(`${BASE_URL}/admin/colleges`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (adminResponse.data.success && adminResponse.data.colleges.length > 0) {
        const adminId = adminResponse.data.colleges[0].adminId;
        
        try {
          const paymentOrderResponse = await axios.post(`${BASE_URL}/events/${testEvent.id}/cashfree-order`, {
            adminId: adminId
          }, {
            headers: { Authorization: `Bearer ${token}` }
          });

          if (paymentOrderResponse.data.success) {
            console.log('✅ Payment order created successfully');
            
            // Test duplicate payment registration
            console.log('\n6. Testing duplicate payment registration...');
            try {
              const duplicatePaymentResponse = await axios.post(`${BASE_URL}/events/${testEvent.id}/cashfree-order`, {
                adminId: adminId
              }, {
                headers: { Authorization: `Bearer ${token}` }
              });

              if (duplicatePaymentResponse.data.success) {
                console.log('⚠️  Duplicate payment order created (this might be expected)');
              } else {
                console.log('✅ Duplicate payment order properly rejected:', duplicatePaymentResponse.data.message);
              }
            } catch (error) {
              if (error.response && error.response.data) {
                console.log('✅ Duplicate payment order properly rejected:', error.response.data.message);
              } else {
                console.log('❌ Unexpected error during duplicate payment order:', error.message);
              }
            }
          } else {
            console.log('⚠️  Payment order creation failed:', paymentOrderResponse.data.message);
          }
        } catch (error) {
          console.log('⚠️  Payment order creation failed:', error.response?.data?.message || error.message);
        }
      } else {
        console.log('⚠️  No admin available for payment testing');
      }
    } else {
      console.log('\n5. Skipping payment test (event is free)');
    }

    // Step 6: Check current registrations
    console.log('\n6. Checking current registrations...');
    const registrationsResponse = await axios.get(`${BASE_URL}/events/${testEvent.id}/registrations`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (registrationsResponse.data.success) {
      const userRegistration = registrationsResponse.data.registrations.find(
        (reg: any) => reg.userId === userId
      );
      
      if (userRegistration) {
        console.log('✅ User registration found:', {
          id: userRegistration.id,
          status: userRegistration.status,
          registeredAt: userRegistration.registeredAt
        });
      } else {
        console.log('⚠️  User registration not found');
      }
    } else {
      console.log('❌ Failed to get registrations:', registrationsResponse.data.message);
    }

    console.log('\n🎉 Registration duplicate prevention test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testRegistrationDuplicate(); 