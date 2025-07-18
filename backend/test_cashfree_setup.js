require('dotenv').config();

console.log('🧪 Cashfree Test Configuration');
console.log('==============================\n');

// Check environment variables
const CF_ENV = process.env.CASHFREE_ENV || 'SANDBOX';
const CF_CLIENT_ID = process.env.CASHFREE_CLIENT_ID || 'TEST10695557b162a962e291f97797fc75559601';
const CF_CLIENT_SECRET = process.env.CASHFREE_CLIENT_SECRET || 'cfsk_ma_test_cb5d78ae44f332d749fe31de7bec783b_f56da971';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

console.log('🔍 Configuration:');
console.log(`   Environment: ${CF_ENV}`);
console.log(`   Client ID: ${CF_CLIENT_ID ? CF_CLIENT_ID.substring(0, 10) + '...' : 'Not set (will use fallback)'}`);
console.log(`   Client Secret: ${CF_CLIENT_SECRET ? CF_CLIENT_SECRET.substring(0, 10) + '...' : 'Not set (will use fallback)'}`);
console.log(`   Frontend URL: ${FRONTEND_URL}`);
console.log('');

// Validate configuration
if (CF_ENV === 'SANDBOX') {
  console.log('✅ Test Mode Configuration:');
  console.log('   - Using sandbox environment');
  console.log('   - Localhost URLs allowed');
  console.log('   - Test credentials active');
  console.log('   - No domain whitelisting required');
  if (!CF_CLIENT_ID || !CF_CLIENT_SECRET) {
    console.log('   - Using fallback test credentials');
  } else {
    console.log('   - Using environment variable credentials');
  }
} else {
  console.log('⚠️  Production Mode Configuration:');
  console.log('   - Using production environment');
  console.log('   - HTTPS URLs required');
  console.log('   - Live credentials required');
  console.log('   - Domain whitelisting required');
  if (!CF_CLIENT_ID || !CF_CLIENT_SECRET) {
    console.log('   ❌ ERROR: Production mode requires valid credentials!');
  } else {
    console.log('   - Using environment variable credentials');
  }
}

console.log('\n🚀 Ready for Testing!');
console.log('   - Start your backend: npm run dev');
console.log('   - Start your frontend: npm run dev');
console.log('   - Access at: http://localhost:5173');
console.log('   - Test payments will use sandbox mode');
console.log('');

console.log('📋 Test Card Numbers (Sandbox):');
console.log('   - Card: 4111 1111 1111 1111');
console.log('   - Expiry: Any future date');
console.log('   - CVV: Any 3 digits');
console.log('   - OTP: 123456');
console.log('');

console.log('🔗 Useful Links:');
console.log('   - Sandbox Dashboard: https://sandbox.cashfree.com/');
console.log('   - Test Documentation: https://docs.cashfree.com/docs/testing');
console.log('   - API Reference: https://docs.cashfree.com/reference'); 