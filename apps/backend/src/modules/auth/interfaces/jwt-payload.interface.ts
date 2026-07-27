export interface JwtPayload {
  sub: string;   // User UUID
  email: string;
  iat?: number;  // Issued at (added by JWT library)
  exp?: number;  // Expires at (added by JWT library)
}
