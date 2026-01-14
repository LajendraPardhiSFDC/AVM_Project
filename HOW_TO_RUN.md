# How to Run AVM Tracking Application

Complete guide to set up and run both backend and frontend.

## 📋 Prerequisites

Before starting, make sure you have installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MySQL** or your database server (if using database)
- **Angular CLI** (will be installed automatically)

## 🚀 Quick Start

### Step 1: Install Backend Dependencies

Open terminal in the project root directory:

```bash
# Navigate to project root
cd C:\Users\lajen\OneDrive\Desktop\AVM_Project

# Install backend dependencies
npm install
```

### Step 2: Configure Environment Variables

Create a `.env` file in the project root (if it doesn't exist):

```env
PORT=3000
ACCESS_TOKEN_SECRET=your-secret-key-here
DB_HOST=localhost
DB_USER=your-db-user
DB_PASSWORD=your-db-password
DB_NAME=your-database-name
NODE_ENV=development
```

### Step 3: Start Backend Server

```bash
# Development mode (with auto-restart)
npm run dev

# OR Production mode
npm start
```

You should see:
```
Server Running on Port 3000
```

The backend API will be available at: `http://localhost:3000`

### Step 4: Install Frontend Dependencies

Open a **new terminal window**:

```bash
# Navigate to Angular app directory
cd app/Public

# Install Angular dependencies
npm install
```

**Note:** This may take a few minutes as Angular has many dependencies.

### Step 5: Configure Frontend API URL

The API URL is already configured, but verify it matches your backend:

Edit `app/Public/src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/apis' // Make sure this matches your backend port
};
```

### Step 6: Start Frontend Development Server

```bash
# Make sure you're in app/Public directory
cd app/Public

# Start Angular development server
npm start
```

You should see:
```
✔ Browser application bundle generation complete.
** Angular Live Development Server is listening on localhost:4200 **
```

The frontend will automatically open at: `http://localhost:4200`

## 📱 Access the Application

1. **Frontend (Angular):** `http://localhost:4200`
2. **Backend API:** `http://localhost:3000/apis`

## 🔧 Running Both Servers

You need **two terminal windows** running simultaneously:

### Terminal 1 - Backend:
```bash
cd C:\Users\lajen\OneDrive\Desktop\AVM_Project
npm run dev
```

### Terminal 2 - Frontend:
```bash
cd C:\Users\lajen\OneDrive\Desktop\AVM_Project\app\Public
npm start
```

## 📝 Available Scripts

### Backend Scripts (Root Directory)

```bash
npm start          # Run server in production mode
npm run dev        # Run server in development mode (with auto-restart)
```

### Frontend Scripts (app/Public Directory)

```bash
npm start          # Start development server (http://localhost:4200)
npm run build      # Build for production
npm run watch      # Build and watch for changes
```

## 🗄️ Database Setup

If you're using a database (MySQL/PostgreSQL):

1. **Create Database:**
   ```sql
   CREATE DATABASE your_database_name;
   ```

2. **Update `.env` file** with your database credentials

3. **Run Migrations** (if you have Sequelize migrations):
   ```bash
   # Sequelize will auto-create tables based on models
   ```

## ✅ Verify Everything is Working

### Test Backend:
Open browser and visit: `http://localhost:3000/apis/Users`
- Should return users list or empty array

### Test Frontend:
1. Open: `http://localhost:4200`
2. You should see the login page
3. Try logging in with valid credentials

## 🐛 Troubleshooting

### Issue: Port Already in Use

**Backend (Port 3000):**
```bash
# Windows: Find and kill process
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change port in .env file
PORT=3001
```

**Frontend (Port 4200):**
```bash
# Change port in package.json or use:
ng serve --port 4201
```

### Issue: Module Not Found

```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Issue: Angular CLI Not Found

```bash
# Install Angular CLI globally
npm install -g @angular/cli

# Or use npx
npx ng serve
```

### Issue: CORS Errors

- Backend already has CORS enabled in `Server.js`
- Make sure backend is running on port 3000
- Verify API URL in `environment.ts`

### Issue: Database Connection Error

1. Check database server is running
2. Verify credentials in `.env` file
3. Check database exists
4. Verify Sequelize connection in `app/utils/database.js`

### Issue: Cannot Find Module

```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 🔐 Default Configuration

- **Backend Port:** 3000
- **Frontend Port:** 4200
- **API Base URL:** `http://localhost:3000/apis`
- **Session Secret:** "XASDASDA" (change in production!)

## 📦 Production Build

### Build Frontend:
```bash
cd app/Public
npm run build
```

Built files will be in `app/Public/dist/` directory.

### Serve Production Build:
The backend already serves static files from `app/Public`, so after building:
1. Build the Angular app: `npm run build`
2. The built files will be in `app/Public/dist/`
3. Update `Server.js` to serve from `dist` folder, or
4. Copy `dist` contents to `app/Public` folder

## 🎯 Quick Command Reference

```bash
# Backend - Root directory
npm install              # Install backend dependencies
npm start                # Start backend server
npm run dev              # Start with auto-restart

# Frontend - app/Public directory
cd app/Public
npm install              # Install frontend dependencies
npm start                # Start Angular dev server
npm run build            # Build for production
```

## 📞 Need Help?

1. Check console logs for errors
2. Verify all dependencies are installed
3. Ensure both servers are running
4. Check browser console for frontend errors
5. Check terminal for backend errors

---

**Happy Coding! 🚀**





