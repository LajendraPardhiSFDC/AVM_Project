export interface User {
  userId?: number;
  stateName?: string;
  userName?: string;
  userAddress?: string;
  userCity?: string;
  userState?: string;
  userUserpassword?: string;
  userUsername?: string;
  user_jwt?: string;
  userMobile?: number;
  userEmail?: string;
  employeeId?: number;
  Employee?: any;
}

export interface LoginCredentials {
  userUsername: string;
  userUserpassword: string;
  //fcm_token?: string;
}

export interface LoginResponse {
  userId?: number;
  userUsername?: string;
  userName?: string;
  userEmail?: string;
  user_jwt?: string;
  Employee?: any;
}



