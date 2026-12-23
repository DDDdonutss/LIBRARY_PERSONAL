export interface JwtPayload {
  sub: string;
  email: string;
  tokenVersion?: number;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
}
