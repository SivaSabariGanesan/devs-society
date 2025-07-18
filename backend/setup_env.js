#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function setupEnvironment() {
  console.log('🚀 Devs Society Environment Setup\n');
  
  const envPath = path.join(__dirname, '.env');
  const examplePath = path.join(__dirname, 'supabase.env.example');
  
  // Check if .env already exists
  if (fs.existsSync(envPath)) {
    const overwrite = await question('⚠️  .env file already exists. Overwrite? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      console.log('❌ Setup cancelled.');
      rl.close();
      return;
    }
  }
  
  // Copy example file
  if (fs.existsSync(examplePath)) {
    fs.copyFileSync(examplePath, envPath);
    console.log('✅ Copied supabase.env.example to .env');
  } else {
    console.log('❌ supabase.env.example not found!');
    rl.close();
    return;
  }
  
  console.log('\n📝 Please provide the following information:\n');
  
  // Supabase Configuration
  console.log('🔗 SUPABASE CONFIGURATION:');
  const supabaseUrl = await question('Supabase Project URL: ');
  const supabaseKey = await question('Supabase Anon Key: ');
  
  // JWT Secret
  console.log('\n🔐 JWT SECRET:');
  const jwtSecret = await question('JWT Secret (press Enter to generate): ');
  
  // Server Configuration
  console.log('\n⚙️  SERVER CONFIGURATION:');
  const port = await question('Server Port (default: 5050): ') || '5050';
  const nodeEnv = await question('Node Environment (development/production): ') || 'development';
  const frontendUrl = await question('Frontend URL (default: http://localhost:5173): ') || 'http://localhost:5173';
  
  // Cashfree Configuration
  console.log('\n💳 CASHFREE CONFIGURATION:');
  const cfEnv = await question('Cashfree Environment (SANDBOX/PROD): ') || 'SANDBOX';
  
  let cfClientId, cfClientSecret;
  if (cfEnv.toUpperCase() === 'PROD') {
    console.log('🔴 PRODUCTION MODE - You need live credentials!');
    cfClientId = await question('Cashfree Live Client ID: ');
    cfClientSecret = await question('Cashfree Live Client Secret: ');
  } else {
    console.log('🟡 SANDBOX MODE - Using test credentials');
    cfClientId = 'TEST10695557b162a962e291f97797fc75559601';
    cfClientSecret = 'cfsk_ma_test_cb5d78ae44f332d749fe31de7bec783b_f56da971';
  }
  
  // Email Configuration (Optional)
  console.log('\n📧 EMAIL CONFIGURATION (Optional):');
  const setupEmail = await question('Setup email notifications? (y/N): ');
  
  let smtpHost = '', smtpPort = '', smtpUser = '', smtpPass = '';
  if (setupEmail.toLowerCase() === 'y') {
    smtpHost = await question('SMTP Host (default: smtp.gmail.com): ') || 'smtp.gmail.com';
    smtpPort = await question('SMTP Port (default: 587): ') || '587';
    smtpUser = await question('SMTP User (your email): ');
    smtpPass = await question('SMTP Password (app password): ');
  }
  
  // Generate JWT secret if not provided
  const finalJwtSecret = jwtSecret || require('crypto').randomBytes(32).toString('base64');
  
  // Build environment content
  const envContent = `# Supabase Configuration
SUPABASE_URL=${supabaseUrl}
SUPABASE_ANON_KEY=${supabaseKey}

# JWT Secret
JWT_SECRET=${finalJwtSecret}

# Server Configuration
PORT=${port}
NODE_ENV=${nodeEnv}
FRONTEND_URL=${frontendUrl}

# Cashfree Configuration
CASHFREE_ENV=${cfEnv.toUpperCase()}
CASHFREE_CLIENT_ID=${cfClientId}
CASHFREE_CLIENT_SECRET=${cfClientSecret}

# Email Configuration${setupEmail.toLowerCase() === 'y' ? `
SMTP_HOST=${smtpHost}
SMTP_PORT=${smtpPort}
SMTP_USER=${smtpUser}
SMTP_PASS=${smtpPass}` : ''}
`;

  // Write to .env file
  fs.writeFileSync(envPath, envContent);
  
  console.log('\n✅ Environment configuration saved to .env');
  console.log('\n📋 SUMMARY:');
  console.log(`- Supabase URL: ${supabaseUrl ? '✅ Set' : '❌ Missing'}`);
  console.log(`- Supabase Key: ${supabaseKey ? '✅ Set' : '❌ Missing'}`);
  console.log(`- JWT Secret: ${finalJwtSecret ? '✅ Generated' : '❌ Missing'}`);
  console.log(`- Cashfree Mode: ${cfEnv.toUpperCase()}`);
  console.log(`- Email Setup: ${setupEmail.toLowerCase() === 'y' ? '✅ Configured' : '❌ Skipped'}`);
  
  console.log('\n🚀 Next steps:');
  console.log('1. Start your backend: npm run dev');
  console.log('2. Test configuration: node test_cashfree_setup.js');
  console.log('3. Check ENVIRONMENT_SETUP.md for troubleshooting');
  
  if (cfEnv.toUpperCase() === 'PROD') {
    console.log('\n⚠️  PRODUCTION MODE WARNINGS:');
    console.log('- Ensure your domain uses HTTPS');
    console.log('- Verify your Cashfree credentials are correct');
    console.log('- Test thoroughly before going live');
  }
  
  rl.close();
}

setupEnvironment().catch(console.error); 