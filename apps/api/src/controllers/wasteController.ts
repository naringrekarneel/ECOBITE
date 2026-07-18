import { Request, Response } from 'express';

// Mock DB for Waste Sync
let mockWasteDB: any[] = [];

const getUserIdFromRequest = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.split(' ')[1].split('_')[2] || null;
};

/**
 * POST /api/v1/sync/waste/pull
 */
export const pullWaste = async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const { lastPulledAt = 0, limit = 100 } = req.body;

    const userWaste = mockWasteDB.filter(
      item => item.userId === userId && item.updatedAt > lastPulledAt
    );

    userWaste.sort((a, b) => a.updatedAt - b.updatedAt);

    const documents = userWaste.slice(0, limit);
    
    res.status(200).json({
      documents,
      hasMore: userWaste.length > limit
    });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Sync pull failed' } });
  }
};

/**
 * POST /api/v1/sync/waste/push
 */
export const pushWaste = async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const { changes } = req.body;

    if (!Array.isArray(changes)) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Changes must be an array' } });
    }

    for (const change of changes) {
      const existingIndex = mockWasteDB.findIndex(item => item.id === change.id && item.userId === userId);

      if (existingIndex > -1) {
        mockWasteDB[existingIndex] = { ...change, userId };
      } else {
        mockWasteDB.push({ ...change, userId });
      }
    }

    res.status(200).json([]);
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Sync push failed' } });
  }
};
