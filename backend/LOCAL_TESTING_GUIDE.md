# Local Testing Guide for Cashfree Integration

## 🧪 Test Mode Configuration

The system is now configured for testing with sandbox mode by default:

### **Test Mode (Default)**
- ✅ **Uses SANDBOX mode by default**
- ✅ **Allows localhost URLs**
- ✅ **Uses test credentials**
- ✅ **No domain whitelisting required**

### **Production Mode (Optional)**
- ✅ **Set CASHFREE_ENV=PROD for production**
- ✅ **Requires HTTPS URLs**
- ✅ **Uses live credentials**
- ✅ **Requires domain whitelisting**

## 🧪 Testing Locally

### **Simple Local Testing (Recommended)**
```bash
# 1. Verify test configuration
cd backend
node test_cashfree_setup.js

# 2. Start your backend
npm run dev

# 3. Start your frontend
cd frontend
npm run dev

# 4. Access at http://localhost:5173
# The system uses sandbox mode by default!
```

### **Production Testing (Optional)**
```bash
# 1. Set production environment
export CASHFREE_ENV=PROD
export CASHFREE_CLIENT_ID=your_live_client_id
export CASHFREE_CLIENT_SECRET=your_live_client_secret
export FRONTEND_URL=https://your-domain.com

# 2. Start your backend
cd backend
npm run dev

# 3. Start your frontend
cd frontend
npm run dev
```

## 🔧 Environment Variables

### **For Testing (Default)**
```bash
# .env file
CASHFREE_ENV=SANDBOX
CASHFREE_CLIENT_ID=TEST10695557b162a962e291f97797fc75559601
CASHFREE_CLIENT_SECRET=cfsk_ma_test_cb5d78ae44f332d749fe31de7bec783b_f56da971
FRONTEND_URL=http://localhost:5173
```

### **For Production (Optional)**
```bash
# .env file
CASHFREE_ENV=PROD
CASHFREE_CLIENT_ID=your_live_client_id
CASHFREE_CLIENT_SECRET=your_live_client_secret
FRONTEND_URL=https://your-domain.com
```

## 📊 How It Works

### **Backend Detection**
```typescript
const isDevelopment = process.env.NODE_ENV === 'development' || 
                     process.env.FRONTEND_URL?.includes('localhost') || 
                     process.env.FRONTEND_URL?.includes('127.0.0.1');
```

### **Frontend Detection**
```typescript
const isDevelopment = window.location.hostname === 'localhost' || 
                     window.location.hostname === '127.0.0.1';
```

## 🎯 Testing Scenarios

### **Sandbox Testing (localhost)**
- ✅ Create test events
- ✅ Register with test payments
- ✅ Use test card numbers
- ✅ No real money involved

### **Production Testing (HTTPS domain)**
- ✅ Real payment processing
- ✅ Live transaction fees
- ✅ Real money involved
- ✅ Requires domain whitelisting

## 🚨 Important Notes

1. **Sandbox Mode**: Uses test credentials, no real money
2. **Production Mode**: Uses live credentials, real money
3. **Domain Whitelisting**: Only required for production
4. **HTTPS**: Required for production, optional for sandbox
5. **Test Cards**: Available in sandbox mode only

## 🔍 Debugging

Check the console logs to see which mode is active:
```
🚀 CASHFREE CONFIGURATION:
CF_ENV: SANDBOX (or PROD)
CF_BASE_URL: https://sandbox.cashfree.com/pg (or https://api.cashfree.com/pg)
Development Mode: true (or false)
```

## 📞 Support

- **Sandbox Issues**: Check test credentials
- **Production Issues**: Check domain whitelisting
- **HTTPS Issues**: Use ngrok or proper domain
- **Payment Issues**: Check Cashfree dashboard 