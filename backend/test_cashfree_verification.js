const axios = require('axios');

// Test configuration
const API_BASE = 'http://localhost:5050/api';
const TEST_ORDER_ID = 'evt_b9f935a5_9f291576_1752810045536'; // From the error message
const TEST_EVENT_ID = 'b9f935a5-dedd-4d16-9abf-f1a177542711';
const TEST_ADMIN_ID = 'a0fa17ac-6d27-4ce3-aa6a-29bc34c69d71';

async function testCashfreeVerification() {
  console.log('🧪 Testing Cashfree Payment Verification...\n');

  try {
    // Test 1: Verify payment with missing payment_id (the current issue)
    console.log('1️⃣ Testing verification with missing payment_id...');
    const response1 = await axios.post(`${API_BASE}/events/${TEST_EVENT_ID}/verify-payment`, {
      order_id: TEST_ORDER_ID,
      payment_id: null, // This is the issue
      adminId: TEST_ADMIN_ID
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer YOUR_TEST_TOKEN_HERE' // You'll need to add a valid token
      }
    });
    
    console.log('✅ Success:', response1.data);
  } catch (error) {
    console.log('❌ Error:', error.response?.data || error.message);
  }

  console.log('\n2️⃣ Testing fallback verification by order ID only...');
  try {
    const response2 = await axios.post(`${API_BASE}/events/verify-payment-by-order`, {
      order_id: TEST_ORDER_ID,
      event_id: TEST_EVENT_ID,
      admin_id: TEST_ADMIN_ID
    });
    
    console.log('✅ Success:', response2.data);
  } catch (error) {
    console.log('❌ Error:', error.response?.data || error.message);
  }

  console.log('\n🎯 Test completed!');
}

// Run the test
testCashfreeVerification().catch(console.error); 