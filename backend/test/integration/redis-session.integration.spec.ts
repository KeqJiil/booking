import * as dotenv from 'dotenv';
import Redis from 'ioredis';
import { RedisService } from 'src/infrastructure/redis/redis.service';

describe('[INTEGRATION] RedisSessionRepository', () => {
  let redis: RedisService;
  let client: Redis;

  beforeAll(async () => {
    dotenv.config({ path: '../.env.test' });
    dotenv.config({ path: '../.env' });

    const url;
    if (!url) throw new Error('REDIS_URL is not set');

    client = new Redis(url, {
      enableOfflineQueue: false,
      maxRetriesPerRequest: 3,
      connectTimeout: 5000,
    });

    await new Promise<void>((resolve, reject) => {
      if (client.status === 'ready') return resolve();
      client.once('ready', resolve);
      client.once('error', reject);
    });

    redis = new RedisService(client);
    console.log(redis);
  }, 15000);

  afterEach(async () => {
    await client.flushall();
  }, 8000);

  afterAll(() => {
    client.disconnect();
  });

  describe('set + get', () => {
    it('data is saved and can be read', async () => {
      await redis.set('test:session:1', { userId: 'u1', role: 'USER' }, 60);
      const result = await redis.get<{ userId: string; role: string }>(
        'test:session:1',
      );
      expect(result).not.toBeNull();
      expect(result!.userId).toEqual('u1');
    });

    it('invalid key → returns null', async () => {
      const result = await redis.get('not:exist:key');
      expect(result).toBeNull();
    });

    it('rewrite key → returns new value', async () => {
      await redis.set('test:key', { v: 1 }, 60);
      await redis.set('test:key', { v: 2 }, 60);
      const result = await redis.get<{ v: number }>('test:key');
      expect(result).not.toBeNull();
      expect(result!.v).toBe(2);
    });
  });

  describe('TTL', () => {
    it('key with TTL=1 invalid in 1 second', async () => {
      await redis.set('test:ttl:key', { data: 'expires' }, 1);
      const result = await redis.get('test:ttl:key');
      expect(result).not.toBeNull();
      await new Promise((r) => setTimeout(r, 1100));
      const expired = await redis.get('test:ttl:key');
      expect(expired).toBeNull();
    }, 5000);
  });

  describe('del', () => {
    it('deletes key → get returns null', async () => {
      await redis.set('test:del:key', { data: 'delete-me' }, 60);
      await redis.del('test:del:key');
      const result = await redis.get('test:del:key');
      expect(result).toBeNull();
    });
  });
});
