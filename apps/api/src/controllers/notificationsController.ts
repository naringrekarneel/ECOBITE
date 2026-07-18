import { Request, Response } from 'express';

// Mock DB for push notification subscriptions
const mockPushSubscriptions: Record<string, any[]> = {};

const getUserIdFromRequest = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.split(' ')[1].split('_')[2] || null;
};

/**
 * POST /api/v1/notifications/subscribe
 * Registers a client's device for Web Push Notifications.
 */
export const subscribeToPush = async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const { subscription } = req.body;

    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Invalid push subscription object' } });
    }

    if (!mockPushSubscriptions[userId]) {
      mockPushSubscriptions[userId] = [];
    }

    // Check if subscription already exists for this device
    const exists = mockPushSubscriptions[userId].find(sub => sub.endpoint === subscription.endpoint);
    if (!exists) {
      mockPushSubscriptions[userId].push(subscription);
    }

    res.status(200).json({ message: 'Successfully subscribed to push notifications' });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Failed to subscribe' } });
  }
};

/**
 * DELETE /api/v1/notifications/unsubscribe
 * Removes a device's push subscription.
 */
export const unsubscribeFromPush = async (req: Request, res: Response) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const { endpoint } = req.body;

    if (!endpoint || !mockPushSubscriptions[userId]) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Invalid endpoint' } });
    }

    mockPushSubscriptions[userId] = mockPushSubscriptions[userId].filter(sub => sub.endpoint !== endpoint);

    res.status(200).json({ message: 'Successfully unsubscribed' });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Failed to unsubscribe' } });
  }
};

/**
 * UTILITY: Mock function that a cron job would call daily
 * to send "Expiring Soon" notifications to users.
 */
export const triggerExpiryNotificationsCron = async () => {
  console.log('Running daily expiry notification cron job...');
  // 1. Query PostgreSQL for items expiring in exactly 2 days
  // 2. Map items to their owning userId
  // 3. For each userId, lookup their Web Push Subscriptions
  // 4. Send payload: { title: "Milk expires soon!", body: "Use it up to prevent waste." } via web-push package
};
