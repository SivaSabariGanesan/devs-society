const axios = require('axios');

// Test configuration
const API_BASE = 'http://localhost:5050/api';
const TEST_ORDER_ID = 'evt_b9f935a5_9f291576_1752810045536';
const TEST_EVENT_ID = 'b9f935a5-dedd-4d16-9abf-f1a177542711';
const TEST_ADMIN_ID = 'a0fa17ac-6d27-4ce3-aa6a-29bc34c69d71';

async function testSimpleVerification() {
  console.log('🧪 Testing Simple Payment Verification...\n');

  // Test 1: Check if backend is running
  console.log('1️⃣ Testing backend connectivity...');
  try {
    const healthResponse = await axios.get(`${API_BASE}/health`);
    console.log('✅ Backend is running:', healthResponse.status);
  } catch (error) {
    console.log('❌ Backend not running or health endpoint not available');
    console.log('Error:', error.message);
    return;
  }

  // Test 2: Test fallback verification endpoint
  console.log('\n2️⃣ Testing fallback verification endpoint...');
  try {
    const response = await axios.post(`${API_BASE}/events/verify-payment-by-order`, {
      order_id: TEST_ORDER_ID,
      event_id: TEST_EVENT_ID,
      admin_id: TEST_ADMIN_ID
    });
    
    console.log('✅ Success:', response.data);
  } catch (error) {
    console.log('❌ Error:', error.response?.data || error.message);
    if (error.response?.status === 500) {
      console.log('Server error details:', error.response.data);
    }
  }

  console.log('\n🎯 Test completed!');
}

// Run the test
testSimpleVerification().catch(console.error); 