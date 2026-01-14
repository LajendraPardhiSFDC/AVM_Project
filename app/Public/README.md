# AVM Tracking - Angular Login Page

A modern Angular login page for the AVM Tracking System.

## Features

- ✅ Beautiful, modern UI with gradient background
- ✅ Form validation (required fields)
- ✅ Password visibility toggle
- ✅ Loading states during login
- ✅ Error handling and display
- ✅ JWT token storage
- ✅ Session management
- ✅ Auto-redirect if already logged in
- ✅ Responsive design

## Setup Instructions

### 1. Install Dependencies

```bash
cd app/Public
npm install
```

### 2. Configure API URL

The API base URL is centrally configured using environment files:

**For Development:**
Edit `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/apis' // Default: localhost:3000
};
```

**For Production:**
Edit `src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: '/apis' // Relative path (same server) or full URL
};
```

All API endpoints are defined in `src/config/api.config.ts`. See `API_CONFIGURATION.md` for detailed documentation.

### 3. Run Development Server

```bash
npm start
```

The application will be available at `http://localhost:4200`

### 4. Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## API Endpoint

The login page calls:
- **POST** `/apis/login`
- **Body:** `{ userUsername: string, userUserpassword: string }`
- **Response:** User object with `userId`, `userUsername`, `user_jwt`, etc.

## Project Structure

```
app/Public/
├── src/
│   ├── app/
│   │   ├── login/
│   │   │   ├── login.component.ts
│   │   │   ├── login.component.html
│   │   │   └── login.component.css
│   │   ├── dashboard/
│   │   │   ├── dashboard.component.ts
│   │   │   └── dashboard.module.ts
│   │   ├── app.component.ts
│   │   └── app.module.ts
│   ├── services/
│   │   └── auth.service.ts
│   ├── models/
│   │   └── user.model.ts
│   ├── index.html
│   ├── main.ts
│   ├── polyfills.ts
│   └── styles.css
├── angular.json
├── tsconfig.json
└── package.json
```

## Usage

1. Navigate to `http://localhost:4200`
2. Enter your username and password
3. Click "Sign In"
4. On successful login, you'll be redirected to the dashboard
5. User session is stored in localStorage

## Authentication Flow

1. User enters credentials
2. Form validates input
3. POST request to `/apis/login`
4. On success:
   - User data stored in localStorage
   - JWT token stored (if provided)
   - Redirect to dashboard
5. On error:
   - Error message displayed
   - User can retry

## Notes

- Make sure CORS is enabled on your backend (already configured in `Apis.js`)
- The dashboard is a placeholder - replace with your actual dashboard component
- JWT token is stored in localStorage for API authentication
- Session persists across page refreshes

## Troubleshooting

**Issue:** Cannot connect to backend
- Check if backend server is running
- Verify API URL in `auth.service.ts`
- Check CORS configuration on backend

**Issue:** Login fails with 404
- Verify the route `/apis/login` exists in your backend
- Check backend server logs

**Issue:** Styling looks broken
- Make sure all CSS files are loaded
- Check browser console for errors

