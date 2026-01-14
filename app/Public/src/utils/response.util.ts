/**
 * Standard API Response Utility
 * Provides consistent response format across the application
 */

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export class ResponseUtil {
  /**
   * Create a success response
   */
  static success<T>(data: T, message?: string): ApiResponse<T> {
    return {
      success: true,
      message: message || 'Operation successful',
      data
    };
  }

  /**
   * Create an error response
   */
  static error(message: string, error?: string): ApiResponse {
    return {
      success: false,
      message,
      error
    };
  }

  /**
   * Check if response is successful
   */
  static isSuccess(response: ApiResponse): boolean {
    return response && response.success === true;
  }
}





