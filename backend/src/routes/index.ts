import { Router } from 'express';
import workflowRoutes from './workflowRoutes';
import { database } from '../utils/database';

const router = Router();

// Health check endpoint
router.get('/health', async (req, res) => {
  const dbHealth = await database.healthCheck();
  
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: dbHealth,
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100,
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100
    }
  });
});

// API routes
router.use('/workflows', workflowRoutes);

export default router;