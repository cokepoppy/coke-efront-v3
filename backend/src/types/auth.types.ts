export interface RegisterDTO {
  username: string;
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface UserDTO {
  id: number;
  username: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  status: string;
  roles: string[];
  createdAt: Date;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: UserDTO;
}

export interface JWTPayload {
  userId: number;
  email: string;
  roles: string[];
  iat?: number;
  exp?: number;
}
