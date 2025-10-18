import {
  POST as userPOST,
  GET as userGET,
  PUT as userPUT,
  DELETE as userDELETE,
} from '../src/app/api/user/route';

// ================================
// User API Tests
// ================================
describe('User API', () => {
  // ================================
  // POST Tests
  // ================================
  describe('POST /api/user', () => {
    it('should create a new user', async () => {
      const req = {
        json: async () => ({ username: 'bob', password: 'password123' }),
      } as any;
      const res = await userPOST(req);
      const body = await res.json();

      expect(res.status).toBe(201);
      expect(body.username).toBe('bob');
      expect(body.passwordHash).toBeUndefined();
    });
  });

  // ================================
  // GET Tests
  // ================================
  describe('GET /api/user', () => {
    it('should fetch a user by username', async () => {
      await userPOST({
        json: async () => ({ username: 'sam', password: '123' }),
      } as any);

      const req = { url: 'http://localhost/api/user?username=sam' } as any;
      const res = await userGET(req);
      const body = await res.json();

      expect(body).toBeDefined();
      expect(body.username).toBe('sam');
    });
    it('should return 404 for non-existent user', async () => {
      const req = { url: 'http://localhost/api/user?username=ghost' } as any;
      const res = await userGET(req);
      expect(res.status).toBe(404);
    });
  });

  // ================================
  // PUT Tests
  // ================================
  describe('PUT /api/user', () => {
    it('should update user theme', async () => {
      await userPOST({
        json: async () => ({ username: 'alice', password: 'secret' }),
      } as any);

      const req = {
        url: `http://localhost/api/user?username=alice`,
        json: async () => ({ theme: 'dark' }),
      } as any;
      const res = await userPUT(req);
      const body = await res.json();

      expect(body.username).toBe('alice');
      expect(body.theme).toBe('dark');
    });

    it('should return 404 when updating non-existent user', async () => {
      const req = {
        url: 'http://localhost/api/user?username=missinguser',
        json: async () => ({ theme: 'light' }),
      } as any;
      const res = await userPUT(req);
      expect(res.status).toBe(404);
    });
  });

  // ================================
  // DELETE Tests
  // ================================
  describe('DELETE /api/user', () => {
    it('should delete a user', async () => {
      await userPOST({
        json: async () => ({ username: 'charlie', password: '1234' }),
      } as any);

      const req = { url: `http://localhost/api/user?username=charlie` } as any;
      const res = await userDELETE(req);
      const body = await res.json();

      expect(body.success).toBe(true);
    });

    it('should return 404 when deleting non-existent user', async () => {
      const req = {
        url: `http://localhost/api/user?username=ghostuser`,
      } as any;
      const res = await userDELETE(req);
      expect(res.status).toBe(404);
    });
  });
});
