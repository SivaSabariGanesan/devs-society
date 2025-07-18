require('dotenv').config();

console.log('🧪 Testing Cashfree Configuration');
console.log('==================================\n');

// Check environment variables
const CF_ENV = process.env.CASHFREE_ENV || 'SANDBOX';
const CF_CLIENT_ID = process.env.CASHFREE_CLIENT_ID;
const CF_CLIENT_SECRET = process.env.CASHFREE_CLIENT_SECRET;

console.log('🔍 Environment Variables:');
console.log(`   CASHFREE_ENV: ${CF_ENV}`);
console.log(`   CASHFREE_CLIENT_ID: ${CF_CLIENT_ID ? '✅ Set' : '❌ Not set'}`);
console.log(`   CASHFREE_CLIENT_SECRET: ${CF_CLIENT_SECRET ? '✅ Set' : '❌ Not set'}`);

if (!CF_CLIENT_ID || !CF_CLIENT_SECRET) {
  console.log('\n❌ Cashfree credentials are not configured!');
  console.log('Please run: node setup_cashfree.js');
  process.exit(1);
}

// Test API endpoint
const CF_BASE_URL = CF_ENV === 'PROD' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';

console.log('\n🌐 API Configuration:');
console.log(`   Base URL: ${CF_BASE_URL}`);
console.log(`   Environment: ${CF_ENV}`);

// Test a simple API call to verify credentials
const axios = require('axios');

async function testCashfreeConnection() {
  try {
    console.log('\n🔗 Testing Cashfree API connection...');
    
    // Try to fetch order details (this will fail but we can check if auth works)
    const response = await axios.get(
      `${CF_BASE_URL}/orders/test-order-123`,
      { 
        headers: { 
          'x-client-id': CF_CLIENT_ID, 
          'x-client-secret': CF_CLIENT_SECRET, 
          'x-api-version': '2023-08-01' 
        },
        timeout: 10000
      }
    );
    
    console.log('✅ Connection successful!');
    console.log('✅ Credentials are valid');
    
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      if (status === 401) {
        console.log('❌ Authentication failed - Invalid credentials');
        console.log('   Please check your CASHFREE_CLIENT_ID and CASHFREE_CLIENT_SECRET');
      } else if (status === 404) {
        console.log('✅ Authentication successful! (404 is expected for test order)');
        console.log('✅ Credentials are valid');
      } else {
        console.log(`⚠️  API Error (${status}):`, data);
      }
    } else if (error.code === 'ENOTFOUND') {
      console.log('❌ Network error - Cannot reach Cashfree servers');
      console.log('   Please check your internet connection');
    } else if (error.code === 'ECONNABORTED') {
      console.log('❌ Request timeout - Cashfree servers are slow to respond');
    } else {
      console.log('❌ Unexpected error:', error.message);
    }
  }
}

testCashfreeConnection(); 