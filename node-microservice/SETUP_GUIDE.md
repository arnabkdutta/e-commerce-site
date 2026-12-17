# Setup Guide - E-commerce Microservice

## Prerequisites Installation

### 1. Install Node.js

**Option A: Direct Download (Recommended)**
1. Go to https://nodejs.org/
2. Download the LTS version (v18 or v20)
3. Run the installer
4. Accept default settings
5. Verify installation:
   ```bash
   node --version
   npm --version
   ```

**Option B: Using Chocolatey (if installed)**
```bash
choco install nodejs
```

**Option C: Using Windows Package Manager**
```bash
winget install OpenJS.NodeJS
```

---

## Setup MongoDB

### Option 1: MongoDB Community Edition (Local)

1. **Download MongoDB:**
   - Go to https://www.mongodb.com/try/download/community
   - Download Windows MSI installer
   - Run installer and follow prompts
   - Default installation path: `C:\Program Files\MongoDB`

2. **Start MongoDB:**
   ```bash
   # MongoDB runs as a Windows service after installation
   # Verify it's running by checking:
   # Services (Win + R → services.msc) → MongoDB Server
   ```

3. **Verify Connection:**
   ```bash
   mongosh mongodb://localhost:27017
   ```

### Option 2: MongoDB Atlas (Cloud - No Installation)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get connection string
5. Add to `.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce
   ```

### Option 3: Use Docker (If you install Docker later)

```bash
docker run -d -p 27017:27017 --name mongodb mongo:7.0
```

---

## Project Setup

### Step 1: Navigate to Project
```bash
cd "c:\Users\10669150\OneDrive - LTIMindtree\arnab\project\react\node-microservice"
```

### Step 2: Install Dependencies
```bash
npm install
```

This installs:
- express
- mongoose
- jsonwebtoken
- bcryptjs
- joi
- morgan
- nodemon (for development)

### Step 3: Configure Environment
```bash
# Copy the example file
copy .env.example .env

# Or manually create .env with:
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRY=15m
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_change_in_production
JWT_REFRESH_EXPIRY=7d
```

### Step 4: Start the Microservice

**Development Mode (Auto-reload on file changes):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

You should see:
```
Microservice running on http://localhost:5000
Environment: development
MongoDB connected successfully
```

---

## Verify Setup

### 1. Health Check
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "Microservice is running"
}
```

### 2. Test API Endpoint
```bash
curl http://localhost:5000/api
```

Expected response:
```json
{
  "message": "Welcome to E-commerce Microservice API"
}
```

---

## Complete Setup Checklist

- [ ] Node.js installed (verify: `node --version`)
- [ ] npm installed (verify: `npm --version`)
- [ ] MongoDB installed or Atlas configured
- [ ] MongoDB running (verify: `mongosh mongodb://localhost:27017`)
- [ ] Navigated to node-microservice directory
- [ ] Ran `npm install`
- [ ] Created `.env` file with correct variables
- [ ] Updated JWT secrets in `.env`
- [ ] Run `npm run dev` and see server running
- [ ] Tested `/health` endpoint

---

## Troubleshooting

### "npm: command not found"
- Node.js not installed
- Path not updated after installation
- **Solution**: Reinstall Node.js, restart terminal

### "Cannot connect to MongoDB"
- MongoDB not running
- Wrong connection string
- **Solution**: 
  ```bash
  # Windows: Check Services (services.msc)
  # Or manually start mongod:
  mongod --version
  ```

### "Port 5000 already in use"
- Another service using port 5000
- **Solution**: 
  ```bash
  # Change PORT in .env to 5001
  PORT=5001
  ```

### "Module not found" errors
- Dependencies not installed
- **Solution**: 
  ```bash
  npm install
  ```

### JWT Secret errors
- .env file not loaded
- Secrets not set
- **Solution**: 
  ```bash
  # Update .env with actual secrets
  JWT_SECRET=change_me_to_something_secure
  JWT_REFRESH_SECRET=change_me_to_something_secure
  ```

---

## First API Test

### 1. Register a User
```bash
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

You should get:
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"test@example.com\",
    \"password\": \"password123\"
  }"
```

### 3. Create a Product (Admin - Skip if not admin)
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test Laptop\",
    \"description\": \"A test product\",
    \"category\": \"Electronics\",
    \"price\": 999.99,
    \"cost\": 500,
    \"inventory\": {
      \"quantity\": 50,
      \"reorderLevel\": 10,
      \"sku\": \"TEST-001\"
    }
  }"
```

---

## Recommended Tools

### Testing API Endpoints

**Option 1: Postman** (GUI, Recommended)
- Download: https://www.postman.com/downloads/
- Import API requests
- Manage collections
- Save responses

**Option 2: Thunder Client** (VS Code Extension)
- Install in VS Code
- Quick inline testing
- Lightweight

**Option 3: curl / PowerShell**
- Built-in
- Command line
- Simple testing

---

## Docker Setup (Optional - For Later)

When you're ready to use Docker:

1. **Install Docker Desktop for Windows**
   - Download: https://www.docker.com/products/docker-desktop
   - Run installer
   - Restart computer

2. **Verify Docker:**
   ```bash
   docker --version
   docker run hello-world
   ```

3. **Run with Docker Compose:**
   ```bash
   docker-compose up --build
   ```

---

## Development Workflow

```bash
# Terminal 1: Start MongoDB (if local)
mongod

# Terminal 2: Start microservice
npm run dev

# Terminal 3: Test endpoints with curl or Postman
curl http://localhost:5000/health
```

---

## Next Steps

1. ✅ Install Node.js and MongoDB
2. ✅ Run `npm install`
3. ✅ Configure `.env`
4. ✅ Start microservice with `npm run dev`
5. ✅ Test endpoints with curl or Postman
6. ✅ Review README.md and API.md
7. ✅ Practice building similar microservices
8. ✅ Study the code patterns and architecture

---

## Questions?

Refer to:
- **README.md** - Complete overview
- **API.md** - Endpoint specifications
- **ARCHITECTURE.md** - Design patterns
- **Console output** - Error messages
