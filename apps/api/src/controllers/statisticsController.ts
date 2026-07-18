import { Request, Response } from 'express';

// Mock DB References (Would be PostgreSQL queries via Prisma)
const mockConsumptionLogs: any[] = [];
const mockWasteLogs: any[] = [];

const getUserIdFromRequest = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.split(' ')[1].split('_')[2] || null;
};

/**
 * GET /api/v1/statistics/summary
 * Retrieves aggregated carbon and waste data for a given timeframe.
 * Useful for web dashboards or weekly email reports where local RxDB data isn't available.
 */
export const getSummaryStats = async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Default to last 7 days if not provided
    const days = parseInt(req.query.days as string) || 7;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffTime = cutoffDate.getTime();

    // In a real app, this would be an optimized SQL aggregate query:
    // SELECT SUM(calculatedCo2) FROM ConsumptionLog WHERE userId = $1 AND consumedAt > $2
    const recentConsumption = mockConsumptionLogs.filter(
      log => log.userId === userId && log.consumedAt > cutoffTime
    );
    
    const recentWaste = mockWasteLogs.filter(
      log => log.userId === userId && log.wastedAt > cutoffTime
    );

    const totalCarbon = recentConsumption.reduce((sum, log) => sum + (log.calculatedCo2 || 0), 0);
    const totalWasteKg = recentWaste.reduce((sum, log) => {
      // Normalize to kg based on unit
      const multiplier = log.unit === 'grams' ? 0.001 : 1;
      return sum + (log.quantity * multiplier);
    }, 0);

    // Mock category breakdown
    const categoryBreakdown = [
      { category: 'Meat', percentage: 40 },
      { category: 'Produce', percentage: 30 },
      { category: 'Dairy', percentage: 20 },
      { category: 'Other', percentage: 10 },
    ];

    res.status(200).json({
      data: {
        timeframeDays: days,
        metrics: {
          totalCarbonKg: Number(totalCarbon.toFixed(2)),
          totalWasteKg: Number(totalWasteKg.toFixed(2)),
        },
        categoryBreakdown
      }
    });

  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Failed to calculate statistics' } });
  }
};
