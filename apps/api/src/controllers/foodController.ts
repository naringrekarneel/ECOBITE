import { Request, Response } from 'express';

// Mock Global Food Database
// In a real application, this would be queried from the PostgreSQL database via Prisma
const globalFoodDB = [
  { id: 'f1', name: 'Beef (Ground)', category: 'Meat', co2PerKg: 27.0, waterPerKg: 15415 },
  { id: 'f2', name: 'Chicken (Breast)', category: 'Meat', co2PerKg: 6.9, waterPerKg: 4325 },
  { id: 'f3', name: 'Tofu', category: 'Protein', co2PerKg: 2.0, waterPerKg: 925 },
  { id: 'f4', name: 'Rice (White)', category: 'Grains', co2PerKg: 4.0, waterPerKg: 2497 },
  { id: 'f5', name: 'Apple', category: 'Produce', co2PerKg: 0.4, waterPerKg: 822 },
  { id: 'f6', name: 'Almond Milk', category: 'Dairy Alternatives', co2PerKg: 0.7, waterPerKg: 371 },
  { id: 'f7', name: 'Cow Milk', category: 'Dairy', co2PerKg: 3.2, waterPerKg: 628 },
  { id: 'f8', name: 'Spinach', category: 'Produce', co2PerKg: 0.3, waterPerKg: 292 },
];

/**
 * GET /api/v1/foods
 * Retrieves the food dictionary. Supports search filtering and pagination.
 */
export const getFoods = async (req: Request, res: Response) => {
  try {
    const searchQuery = (req.query.search as string)?.toLowerCase() || '';
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    let results = globalFoodDB;

    // Apply search filter
    if (searchQuery) {
      results = results.filter(food => 
        food.name.toLowerCase().includes(searchQuery) || 
        food.category.toLowerCase().includes(searchQuery)
      );
    }

    // Apply pagination
    const paginatedResults = results.slice(offset, offset + limit);

    res.status(200).json({
      data: paginatedResults,
      meta: {
        total: results.length,
        limit,
        offset,
        hasMore: offset + limit < results.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Internal server error while fetching food database' } });
  }
};

/**
 * GET /api/v1/foods/:id
 * Retrieves a specific food item's environmental impact data by ID.
 */
export const getFoodById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const food = globalFoodDB.find(f => f.id === id);

    if (!food) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Food item not found in dictionary' } });
    }

    res.status(200).json({ data: food });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Internal server error' } });
  }
};
