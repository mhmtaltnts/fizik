import { Request } from "express";

export type IUser = {
  id: string;
  email: string;
  role: string;
  [key: string]: any;
};

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    [key: string]: any;
  };
}

export interface RegisterRequest extends AuthenticatedRequest {
  body: {
    email: string;
    password: string;
    profile: {
      firstName: string;
      lastName: string;
      avatar?: string;
      dateOfBirth?: Date;
      school?: string;
      grade?: number;
      city?: string;
      bio?: string;
    };
  };
}

export interface LoginRequest extends Request {
  body: {
    email: string;
    password: string;
  };
}

export interface ForgotPasswordRequest extends Request {
  body: {
    email: string;
  };
}

export interface ResetPasswordRequest extends Request {
  params: {
    token: string;
  };
  body: {
    password: string;
  };
}

export interface VerifyEmailRequest extends Request {
  query: {
    token?: string;
  };
}

export interface AuthRequest extends Request {
  user?: IUser;
}

export interface JwtPayload {
  UserInfo: {
    id: string;
    email: string;
    role: string;
    [key: string]: any;
  };
}

export interface VerificationTokenPayload extends JwtPayload {
  userId: string;
}

export interface AccessTokenPayload {
  UserInfo: {
    id: string;
    role: string;
    email: string;
    isVerified: boolean;
    tokenVersion: number;
  };
}

export interface RefreshTokenPayload {
  UserInfo: {
    id: string;
    tokenVersion: number;
  };
}
