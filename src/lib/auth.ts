import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'your-fallback-secret';

export interface AuthResult {
  authenticated: boolean;
  userId?: string;
  error?: string;
}

export function generateToken(payload: object, expiresIn: string = '24h'): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions);
}

export function verifyToken(token: string): { valid: boolean; payload?: jwt.JwtPayload | string; error?: string } {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return { valid: true, payload };
  } catch (error) {
    return { valid: false, error: (error as Error).message };
  }
}

export function extractTokenFromRequest(request: NextRequest): string | null {
  // Try Authorization header first
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Try custom headers
  const customToken = request.headers.get('x-auth-token');
  if (customToken) {
    return customToken;
  }

  // Try query parameters
  const tokenFromQuery = request.nextUrl.searchParams.get('token');
  if (tokenFromQuery) {
    return tokenFromQuery;
  }

  return null;
}

export function validateFileAccess(
  authType: 'public' | 'token' | 'user',
  fileToken?: string,
  providedToken?: string,
  userId?: string,
  fileOwnerId?: string
): AuthResult {
  switch (authType) {
    case 'public':
      return { authenticated: true };

    case 'token':
      if (!fileToken) {
        return { authenticated: false, error: 'File token not configured' };
      }
      if (!providedToken) {
        return { authenticated: false, error: 'Token required' };
      }
      if (providedToken !== fileToken) {
        return { authenticated: false, error: 'Invalid token' };
      }
      return { authenticated: true };

    case 'user':
      if (!userId) {
        return { authenticated: false, error: 'User authentication required' };
      }
      if (fileOwnerId && userId !== fileOwnerId) {
        return { authenticated: false, error: 'Access denied - not file owner' };
      }
      return { authenticated: true, userId };

    default:
      return { authenticated: false, error: 'Unknown authentication type' };
  }
}
