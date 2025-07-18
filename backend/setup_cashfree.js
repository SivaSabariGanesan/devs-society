const fs = require('fs');
const path = require('path');

console.log('🔧 Cashfree Payment Gateway Setup');
console.log('==================================\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'supabase.env.example');

if (!fs.existsSync(envPath)) {
  console.log('📁 Creating .env file from template...');
  
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env file created from supabase.env.example');
  } else {
    console.log('❌ supabase.env.example not found');
    process.exit(1);
  }
} else {
  console.log('✅ .env file already exists');
}

// Read current .env file
let envContent = fs.readFileSync(envPath, 'utf8');

// Check if Cashfree credentials are set
const hasClientId = envContent.includes('CASHFREE_CLIENT_ID=') && !envContent.includes('CASHFREE_CLIENT_ID=your_cashfree_client_id_here');
const hasClientSecret = envContent.includes('CASHFREE_CLIENT_SECRET=') && !envContent.includes('CASHFREE_CLIENT_SECRET=your_cashfree_client_secret_here');

console.log('\n🔍 Current Cashfree Configuration:');
console.log(`   Client ID configured: ${hasClientId ? '✅ Yes' : '❌ No'}`);
console.log(`   Client Secret configured: ${hasClientSecret ? '✅ Yes' : '❌ No'}`);

if (!hasClientId || !hasClientSecret) {
  console.log('\n📋 To configure Cashfree Payment Gateway:');
  console.log('1. Go to https://merchant.cashfree.com/');
  console.log('2. Sign up or log in to your account');
  console.log('3. Navigate to Settings > API Keys');
  console.log('4. Copy your Client ID and Client Secret');
  console.log('5. Update your .env file with the following:');
  console.log('');
  console.log('   CASHFREE_CLIENT_ID=your_actual_client_id_here');
  console.log('   CASHFREE_CLIENT_SECRET=your_actual_client_secret_here');
  console.log('   CASHFREE_ENV=SANDBOX  # Use PROD for production');
  console.log('');
  console.log('⚠️  For testing, use SANDBOX environment');
  console.log('⚠️  For production, use PROD environment');
  console.log('');
  console.log('📝 After updating .env, restart your backend server');
} else {
  console.log('\n✅ Cashfree is properly configured!');
  console.log('🚀 You can now test payment functionality');
}

console.log('\n📖 For more information:');
console.log('   - Cashfree Documentation: https://docs.cashfree.com/');
console.log('   - Sandbox Testing: https://docs.cashfree.com/docs/testing');
console.log('   - API Reference: https://docs.cashfree.com/reference'); 