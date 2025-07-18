const fs = require('fs');
const path = require('path');

console.log('🔧 Update Cashfree Live Credentials');
console.log('===================================\n');

const eventsFilePath = path.join(__dirname, 'src', 'routes', 'events.ts');

if (!fs.existsSync(eventsFilePath)) {
  console.log('❌ events.ts file not found');
  process.exit(1);
}

console.log('📝 Current hardcoded credentials in events.ts:');
console.log('   Client ID: TEST10695557b162a962e291f97797fc75559601');
console.log('   Client Secret: cfsk_ma_test_cb5d78ae44f332d749fe31de7bec783b_f56da971');
console.log('   Environment: PROD (Live Mode)');
console.log('');

console.log('⚠️  IMPORTANT: These are test credentials and will not work in live mode!');
console.log('');

console.log('📋 To update with your live credentials:');
console.log('1. Go to https://merchant.cashfree.com/');
console.log('2. Log in to your account');
console.log('3. Navigate to Settings > API Keys');
console.log('4. Copy your LIVE Client ID and Client Secret');
console.log('5. Update the following lines in src/routes/events.ts:');
console.log('');
console.log('   Line ~24: const CF_CLIENT_ID = \'YOUR_LIVE_CLIENT_ID_HERE\';');
console.log('   Line ~25: const CF_CLIENT_SECRET = \'YOUR_LIVE_CLIENT_SECRET_HERE\';');
console.log('');

console.log('🔒 Security Notes:');
console.log('   - Keep your live credentials secure');
console.log('   - Never commit live credentials to version control');
console.log('   - Consider using environment variables for production');
console.log('   - Test thoroughly in sandbox before going live');
console.log('');

console.log('🚀 After updating credentials:');
console.log('   1. Restart your backend server');
console.log('   2. Test payment flow with small amounts');
console.log('   3. Monitor transaction logs');
console.log('   4. Verify webhook notifications (if configured)');
console.log('');

console.log('📖 Cashfree Live Mode Documentation:');
console.log('   - https://docs.cashfree.com/docs/');
console.log('   - https://docs.cashfree.com/docs/testing');
console.log('   - https://docs.cashfree.com/reference'); 