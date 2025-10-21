import { createClient } from 'redis';

const redisClient = createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
  password: process.env.REDIS_PASSWORD || undefined,
});

redisClient.on('error', (err) => console.error('Redis Client Error:', err));
redisClient.on('connect', () => console.log('✓ Redis connected'));

export const initializeRedis = async () => {
  try {
    await redisClient.connect();
  } catch (error) {
    console.error('✗ Redis connection failed:', error);
    // Continue without Redis in development
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

export { redisClient };
