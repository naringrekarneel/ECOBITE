import { Request, Response } from 'express';

// Mock DB for Pantry Sync (would be PostgreSQL via Prisma)
let mockPantryDB: any[] = [];

/**
 * Helper to get User ID from auth header
 */
const getUserIdFromRequest = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.split(' ')[1].split('_')[2] || null;
};

/**
 * POST /api/v1/sync/pantry/pull
 * RxDB Replication Pull Endpoint
 * Fetches all pantry items modified since a given timestamp for the current user.
 */
export const pullPantry = async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const { lastPulledAt = 0, limit = 100 } = req.body;

    // In a real app: SELECT * FROM PantryItem WHERE userId = $1 AND updatedAt > $2 LIMIT $3
    const userItems = mockPantryDB.filter(
      item => item.userId === userId && item.updatedAt > lastPulledAt
    );

    // Sort by updatedAt asc (required by RxDB)
    userItems.sort((a, b) => a.updatedAt - b.updatedAt);

    const documents = userItems.slice(0, limit);
    
    res.status(200).json({
      documents,
      hasMore: userItems.length > limit
    });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Sync pull failed' } });
  }
};

/**
 * POST /api/v1/sync/pantry/push
 * RxDB Replication Push Endpoint
 * Receives an array of changes (creates, updates, soft-deletes) from the offline client.
 */
export const pushPantry = async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const { changes } = req.body;

    if (!Array.isArray(changes)) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Changes must be an array' } });
    }

    const conflicts = [];

    for (const change of changes) {
      // In RxDB sync, 'change' is the full document state from the client
      const existingIndex = mockPantryDB.findIndex(item => item.id === change.id && item.userId === userId);

      // Conflict resolution logic: Server wins if server's updatedAt is strictly greater than client's
      // For this MVP, we assume client wins if they are pushing (Last-Write-Wins)
      if (existingIndex > -1) {
        // Update existing
        mockPantryDB[existingIndex] = { ...change, userId };
      } else {
        // Insert new
        mockPantryDB.push({ ...change, userId });
      }
    }

    // A 200 response with an empty array means "All changes accepted, no conflicts"
    res.status(200).json([]);
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Sync push failed' } });
  }
};
