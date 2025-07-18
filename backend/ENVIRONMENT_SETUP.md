# Environment Setup Guide

This guide explains how to configure your environment variables for the Devs Society application.

## Quick Setup

1. **Copy the template:**
   ```bash
   cp supabase.env.example .env
   ```

2. **Fill in your values** (see sections below)

## Required Environment Variables

### Supabase Configuration
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
JWT_SECRET=your_jwt_secret_key
```

**How to get these:**
1. Go to your Supabase project dashboard
2. Navigate to Settings > API
3. Copy the Project URL to `SUPABASE_URL`
4. Copy the anon public key to `SUPABASE_ANON_KEY`
5. Generate a JWT secret: `openssl rand -base64 32`

### Server Configuration
```env
PORT=5050
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Cashfree Payment Gateway

#### For Development/Testing (SANDBOX mode)
```env
CASHFREE_ENV=SANDBOX
CASHFREE_CLIENT_ID=TEST10695557b162a962e291f97797fc75559601
CASHFREE_CLIENT_SECRET=cfsk_ma_test_cb5d78ae44f332d749fe31de7bec783b_f56da971
```

#### For Production (PROD mode)
```env
CASHFREE_ENV=PROD
CASHFREE_CLIENT_ID=your_live_client_id
CASHFREE_CLIENT_SECRET=your_live_client_secret
```

**How to get production credentials:**
1. Log into your Cashfree merchant dashboard
2. Go to Settings > API Keys
3. Copy your Client ID and Client Secret

### Email Configuration (Optional)
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

**How to set up Gmail app password:**
1. Enable 2-factor authentication on your Gmail account
2. Go to Google Account settings > Security > App passwords
3. Generate a new app password for "Mail"
4. Use this password in `SMTP_PASS`

## Environment Modes

### Development Mode (Default)
- Uses SANDBOX Cashfree environment
- Allows HTTP URLs (localhost)
- Uses test credentials
- Detailed logging enabled

### Production Mode
- Uses PROD Cashfree environment
- Requires HTTPS URLs
- Uses live credentials
- Minimal logging

## Switching Between Modes

### To Production Mode:
1. Set `CASHFREE_ENV=PROD`
2. Update `CASHFREE_CLIENT_ID` and `CASHFREE_CLIENT_SECRET` with live credentials
3. Update `FRONTEND_URL` to your HTTPS domain
4. Set `NODE_ENV=production`

### To Development Mode:
1. Set `CASHFREE_ENV=SANDBOX`
2. Use test credentials (or leave empty for fallback)
3. Set `FRONTEND_URL=http://localhost:5173`
4. Set `NODE_ENV=development`

## Testing Your Configuration

Run the test script to verify your setup:
```bash
node test_cashfree_setup.js
```

This will:
- Check if environment variables are loaded
- Test Cashfree API connectivity
- Verify credentials are working
- Show current configuration mode

## Security Notes

1. **Never commit `.env` files** - they're in `.gitignore`
2. **Use strong JWT secrets** - generate with `openssl rand -base64 32`
3. **Keep Cashfree credentials secure** - especially production ones
4. **Use app passwords for email** - not your regular Gmail password

## Troubleshooting

### Common Issues:

1. **"Cashfree credentials not found"**
   - Check if `.env` file exists
   - Verify variable names match exactly
   - Restart the server after changes

2. **"Invalid credentials"**
   - For sandbox: Use the test credentials provided
   - For production: Verify your live credentials from Cashfree dashboard

3. **"Return URL must be HTTPS"**
   - In production mode, all URLs must be HTTPS
   - Use ngrok for local HTTPS testing: `ngrok http 5173`

4. **"CORS errors"**
   - Check `FRONTEND_URL` matches your frontend address
   - Ensure no trailing slashes

### Getting Help

If you encounter issues:
1. Check the console logs for detailed error messages
2. Run the test script: `node test_cashfree_setup.js`
3. Verify your environment variables are loaded correctly
4. Check the Cashfree dashboard for API status 