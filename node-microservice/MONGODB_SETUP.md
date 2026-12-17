# MongoDB Setup - No Installation Required

Since you can't install MongoDB on your company laptop, here are several alternatives:

---

## ✅ Option 1: MongoDB Atlas (Recommended - Easiest)

### No installation needed. Cloud-based, free tier available.

**Step 1: Create Account**
1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Create a free account"
3. Fill in details (email, password)
4. Verify email

**Step 2: Create a Cluster**
1. Click "Create a deployment"
2. Select "Free" tier (M0 - 512 MB, free forever)
3. Select your region (US East recommended for speed)
4. Click "Create Deployment"
5. Wait 2-5 minutes for cluster creation

**Step 3: Get Connection String**
1. After cluster created, click "Connect"
2. Click "Connect your application"
3. Copy the connection string
4. It looks like:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/ecommerce
   ```

**Step 4: Update Your .env File**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRY=15m
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_change_in_production
JWT_REFRESH_EXPIRY=7d
```

**Step 5: Start Your Microservice**
```bash
npm run dev
```

**That's it!** Your microservice connects to MongoDB in the cloud automatically.

---

## ✅ Option 2: Portable MongoDB (Run Without Installation)

### Download standalone MongoDB and run directly.

**Step 1: Extract MongoDB**
1. If you have the `.zip` file, extract it to a folder like:
   ```
   C:\mongodb-portable\
   ```
2. Create a data folder:
   ```
   C:\mongodb-portable\data\
   ```

**Step 2: Run MongoDB Server**

Open PowerShell in the MongoDB folder and run:
```powershell
# Navigate to bin folder
cd C:\mongodb-portable\bin

# Start MongoDB server
.\mongod.exe --dbpath C:\mongodb-portable\data
```

You should see:
```
Waiting for connections on port 27017
```

**Step 3: Update .env File**
```env
MONGODB_URI=mongodb://localhost:27017/ecommerce
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRY=15m
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_change_in_production
JWT_REFRESH_EXPIRY=7d
```

**Step 4: Start Your Microservice**
In another PowerShell window:
```bash
cd node-microservice
npm run dev
```

---

## ✅ Option 3: Use MongoDB Community Setup (Portable)

### Extract from your downloaded setup file.

**Step 1: Extract Setup Archive**
1. If you have `MongoDB-*.msi` or `.zip`:
   - Try extracting with 7-Zip or WinRAR to: `C:\mongodb\`
   - Or download portable version from: https://www.mongodb.com/try/download/community (select ZIP, not MSI)

**Step 2: Locate MongoDB Binary**
```
C:\mongodb\bin\mongod.exe
```

**Step 3: Create Data Directory**
```powershell
mkdir C:\mongodb\data
```

**Step 4: Run MongoDB**
```powershell
C:\mongodb\bin\mongod.exe --dbpath C:\mongodb\data
```

---

## ✅ Option 4: Use MongoDB Shell Only (Advanced)

### For testing without full MongoDB server.

**Step 1: Download MongoDB Shell**
1. Go to https://www.mongodb.com/try/download/shell
2. Download for Windows
3. Extract to `C:\mongosh\`

**Step 2: Connect to Atlas**
```powershell
C:\mongosh\mongosh.exe "mongodb+srv://username:password@cluster.mongodb.net/ecommerce"
```

---

## 🚀 Comparison Table

| Option | Easy | No Install | Free | Speed |
|--------|------|-----------|------|-------|
| **Atlas (Cloud)** | ⭐⭐⭐ | ✅ | ✅ | Medium |
| **Portable .exe** | ⭐⭐ | ✅ | ✅ | Fast |
| **Portable .zip** | ⭐⭐ | ✅ | ✅ | Fast |
| **Extract from MSI** | ⭐ | ✅ | ✅ | Fast |

---

## 📋 Recommended Setup for Your Situation

Since you have restrictions, I recommend:

### **Best Option: MongoDB Atlas (Cloud)**

**Why?**
- ✅ No installation needed
- ✅ Works from anywhere (company, home, coffee shop)
- ✅ Free tier is enough for development
- ✅ No disk space issues
- ✅ Always running in cloud
- ✅ No ports/firewall issues
- ✅ Perfect for interviews (shows cloud experience)

**Setup Time:** 5 minutes

---

## Step-by-Step MongoDB Atlas Setup

### **1. Create Free Account**
```
https://www.mongodb.com/cloud/atlas
↓
Click "Create a free account"
↓
Enter email and password
↓
Verify email
```

### **2. Create Cluster**
```
Dashboard → Create a Deployment
↓
Select "Free" (M0 Sandbox)
↓
Select Region (US East-1)
↓
Click "Create"
↓
Wait 2-3 minutes
```

### **3. Add Database User**
```
Cluster → Security → Database Access
↓
Click "Add New Database User"
↓
Username: admin
↓
Password: (create a strong password)
↓
Click "Add User"
```

### **4. Whitelist IP Address**
```
Cluster → Security → Network Access
↓
Click "Add IP Address"
↓
Click "Allow Access from Anywhere" (for development)
↓
Click "Confirm"
```

### **5. Get Connection String**
```
Cluster → Connect
↓
"Connect your application"
↓
Copy connection string
↓
Replace <password> with your password
↓
Replace myFirstDatabase with ecommerce
```

Connection string will look like:
```
mongodb+srv://admin:your_password@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
```

### **6. Update .env File**
```env
MONGODB_URI=mongodb+srv://admin:your_password@cluster0.xxxxx.mongodb.net/ecommerce
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_production
JWT_EXPIRY=15m
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_production
JWT_REFRESH_EXPIRY=7d
```

### **7. Test Connection**
```bash
# Install mongoose CLI (optional)
npm install -g mongoose-cli

# Or just start your app and check logs
npm run dev
```

You should see:
```
MongoDB connected successfully
Microservice running on http://localhost:5000
```

---

## ✅ Verify MongoDB Connection

### **Test with curl**
```bash
# Health check
curl http://localhost:5000/health

# API check
curl http://localhost:5000/api
```

Expected response:
```json
{
  "status": "OK",
  "message": "Microservice is running"
}
```

### **Test Database Connection**
```bash
# Try registering a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"test@example.com\",
    \"password\": \"password123\",
    \"confirmPassword\": \"password123\",
    \"firstName\": \"Test\",
    \"lastName\": \"User\"
  }"
```

If you get this, MongoDB is connected:
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": { ... }
}
```

---

## 🔧 Troubleshooting

### **"Can't connect to MongoDB"**
- ❌ Connection string wrong
- ❌ IP not whitelisted
- ❌ Database user not created
- ✅ Solution: Double-check Atlas settings

### **"Authentication failed"**
- ❌ Password incorrect
- ❌ Username incorrect
- ✅ Solution: Reset password in Atlas → Database Access

### **"Connection timeout"**
- ❌ No internet connection
- ❌ Firewall blocking
- ✅ Solution: Check internet, disable VPN temporarily, whitelist IP

### **"Port already in use"**
- Change PORT in .env to 5001:
```env
PORT=5001
```

---

## 🎯 My Recommendation

**Use MongoDB Atlas** ➜ 

1. Quick to setup (5 minutes)
2. No installation needed
3. Free tier is generous
4. Works from anywhere
5. Great for interviews
6. Shows cloud experience

Then just update your `.env` with the Atlas connection string and run:
```bash
npm run dev
```

---

## 📚 Additional Resources

**MongoDB Atlas Documentation:**
https://docs.atlas.mongodb.com/

**Connection String Documentation:**
https://docs.mongodb.com/manual/reference/connection-string/

**Free Tier Details:**
https://www.mongodb.com/cloud/atlas/pricing

---

## Questions?

If you get stuck, check:
1. `.env` file has correct MONGODB_URI
2. Username and password are correct
3. IP is whitelisted in Atlas
4. Database user is created
5. No typos in connection string

**Let me know which option you choose!** I can help you with the specific setup.
