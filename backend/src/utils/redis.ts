import { createClient, RedisClientType } from 'redis';
import { logger } from './logger';

let redis: RedisClientType;

export const connectRedis = async (): Promise<void> => {
  try {
    redis = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
    });

    redis.on('error', (err) => {
      logger.error('Redis Client Error:', err);
    });

    redis.on('connect', () => {
      logger.info('Redis Client Connected');
    });

    redis.on('ready', () => {
      logger.info('Redis Client Ready');
    });

    redis.on('end', () => {
      logger.info('Redis Client Disconnected');
    });

    await redis.connect();
  } catch (error) {
    logger.error('Redis connection failed:', error);
    throw error;
  }
};

export const getRedisClient = (): RedisClientType => {
  if (!redis) {
    throw new Error('Redis client not initialized');
  }
  return redis;
};

export const disconnectRedis = async (): Promise<void> => {
  try {
    if (redis) {
      await redis.disconnect();
      logger.info('Redis disconnected successfully');
    }
  } catch (error) {
    logger.error('Redis disconnection failed:', error);
    throw error;
  }
};
