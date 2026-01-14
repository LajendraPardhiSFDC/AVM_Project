// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/apis' // Development API URL
};

// Dynamic API URL configuration for different environments
export function getApiUrl(): string {
  // Check if we're in development mode
  if (!environment.production) {
    // For local development
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return environment.apiUrl;
    }
    // For mobile testing on same network
    return `http://${window.location.hostname}:3000/apis`;
  }
  
  // For production
  return environment.apiUrl;
}





