# API Configuration Guide

## Overview

The API base URL is now centrally configured using Angular environment files. This makes it easy to switch between development and production environments.

## Configuration Files

### 1. Environment Files

- **`src/environments/environment.ts`** - Development configuration
  - API URL: `http://localhost:3000/apis`
  - Used when running `ng serve` or `ng build` (development mode)

- **`src/environments/environment.prod.ts`** - Production configuration
  - API URL: `/apis` (relative path)
  - Used when running `ng build --configuration production`

### 2. API Config (`src/config/api.config.ts`)

Centralized configuration class that provides:
- Base URL from environment
- All API endpoints as constants
- Helper methods for URL generation

## Usage

### In Services

```typescript
import { ApiConfig } from '../config/api.config';

// Use predefined endpoints
this.http.get(ApiConfig.ENDPOINTS.USERS)

// Or use helper method
this.http.post(ApiConfig.getUrl('/custom/endpoint'), data)
```

### Changing API URL

#### For Development:
Edit `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/apis' // Change this
};
```

#### For Production:
Edit `src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: '/apis' // Change this (or use full URL like 'https://api.example.com/apis')
};
```

## Current Configuration

### Development
- **Backend Server:** `http://localhost:3000`
- **API Base URL:** `http://localhost:3000/apis`
- **Angular Dev Server:** `http://localhost:4200`

### Production
- **API Base URL:** `/apis` (relative - assumes same server)
- For different server, use: `https://your-api-domain.com/apis`

## Available Endpoints

All endpoints are defined in `ApiConfig.ENDPOINTS`:

- `LOGIN` - User login
- `LOGOUT` - User logout
- `GET_ME` - Get current user info
- `RESET_PASSWORD` - Reset user password
- `USERS` - Users CRUD operations
- `USERS_BY_ID(id)` - Get user by ID
- `USERS_SEARCH` - Search users

## Adding New Endpoints

Edit `src/config/api.config.ts`:

```typescript
static readonly ENDPOINTS = {
  // ... existing endpoints
  NEW_ENDPOINT: `${ApiConfig.BASE_URL}/new-endpoint`,
};
```

## Testing Different Environments

### Development
```bash
npm start
# Uses environment.ts (http://localhost:3000/apis)
```

### Production Build
```bash
npm run build
# Uses environment.prod.ts (/apis)
```

## Troubleshooting

**Issue:** API calls fail with CORS error
- Solution: Make sure backend CORS is configured (already done in `Server.js`)

**Issue:** API calls go to wrong URL
- Check which environment file is being used
- Verify `angular.json` has correct file replacements
- Check browser console for actual API URL being called

**Issue:** Need different API URL for testing
- Create `src/environments/environment.staging.ts`
- Add configuration in `angular.json`
- Build with: `ng build --configuration staging`





