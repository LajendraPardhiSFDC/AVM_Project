import { environment } from '../environments/environment';

/**
 * API Configuration
 * Centralized configuration for all API endpoints
 */
export class ApiConfig {
  // Base API URL from environment
  static readonly BASE_URL = environment.apiUrl;

  // API Endpoints
  static readonly ENDPOINTS = {
    // Authentication
    LOGIN: `${ApiConfig.BASE_URL}/login`,
    LOGOUT: `${ApiConfig.BASE_URL}/logout`,
    GET_ME: `${ApiConfig.BASE_URL}/Users/get_me`,
    RESET_PASSWORD: `${ApiConfig.BASE_URL}/Users/resetpassword`,
    
    // Users
    USERS: `${ApiConfig.BASE_URL}/Users`,
    USERS_BY_ID: (id: number) => `${ApiConfig.BASE_URL}/Users/${id}`,
    USERS_SEARCH: `${ApiConfig.BASE_URL}/Users/search`,
    
    // Add other endpoints as needed
    EMPLOYEES: `${ApiConfig.BASE_URL}/Employee`,
    BRANCHES: `${ApiConfig.BASE_URL}/Branch`,
  };

  /**
   * Get full URL for an endpoint
   */
  static getUrl(endpoint: string): string {
    return `${this.BASE_URL}${endpoint}`;
  }
}





