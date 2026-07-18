import { Request, Response } from 'express';

// Mock DB reference (in reality, this would import Prisma client)
const mockUsersDB: Record<string, any> = {};

/**
 * Middleware to extract user ID from JWT
 * In a real app, this would be a separate middleware file (e.g., authMiddleware.ts)
 */
const getUserIdFromRequest = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  // Mock decryption: assuming token format is `jwt_access_{userId}_{timestamp}`
  return token.split('_')[2] || null;
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Find user in DB
    const user = Object.values(mockUsersDB).find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
    }

    // Return safe user data (exclude passwordHash)
    res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        dietaryPreference: user.dietaryPreference || 'Omnivore',
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Internal server error' } });
  }
};

export const updateMe = async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const { name, dietaryPreference } = req.body;

    // Find user in DB
    const userKey = Object.keys(mockUsersDB).find(key => mockUsersDB[key].id === userId);
    if (!userKey) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
    }

    // Update fields
    if (name) mockUsersDB[userKey].name = name;
    if (dietaryPreference) mockUsersDB[userKey].dietaryPreference = dietaryPreference;
    mockUsersDB[userKey].updatedAt = new Date().toISOString();

    const updatedUser = mockUsersDB[userKey];

    res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        dietaryPreference: updatedUser.dietaryPreference
      }
    });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Internal server error' } });
  }
};
