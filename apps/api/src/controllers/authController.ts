import { Request, Response } from 'express';
// Note: In a real app, this would use a proper crypto library like bcrypt and jwt
// This is a mocked implementation for the architectural foundation

const mockUsersDB: Record<string, any> = {};

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: { code: 'VALIDATION_FAILED', message: 'Email and password required' } });
    }

    if (mockUsersDB[email]) {
      return res.status(400).json({ error: { code: 'USER_EXISTS', message: 'User already exists' } });
    }

    // Mock Hash & Save
    const userId = `usr_${Date.now()}`;
    mockUsersDB[email] = { id: userId, email, passwordHash: `hashed_${password}`, name };

    res.status(201).json({ message: 'User created successfully', user: { id: userId, email, name } });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Internal server error' } });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = mockUsersDB[email];
    if (!user || user.passwordHash !== `hashed_${password}`) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' } });
    }

    // Mock JWT Generation
    const accessToken = `jwt_access_${user.id}_${Date.now()}`;
    const refreshToken = `jwt_refresh_${user.id}_${Date.now()}`;

    // Set Refresh Token as HttpOnly Cookie
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.status(200).json({
      message: 'Login successful',
      access_token: accessToken,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Internal server error' } });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.refresh_token;

    if (!refreshToken) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'No refresh token provided' } });
    }

    // Mock verification
    if (!refreshToken.startsWith('jwt_refresh_')) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Invalid refresh token' } });
    }

    const userId = refreshToken.split('_')[2];
    const newAccessToken = `jwt_access_${userId}_${Date.now()}`;

    res.status(200).json({ access_token: newAccessToken });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Internal server error' } });
  }
};
