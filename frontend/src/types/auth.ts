export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  device_name?: string;
}

export interface BackendLoginData {
  user: User;
  access_token: string;
  token_type: string;
  expires_at: string;
}