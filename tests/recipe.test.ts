import {
  POST as userPOST,
  GET as userGET,
  PUT as userPUT,
  DELETE as userDELETE,
} from '../src/app/api/user/route';

describe('User API', () => {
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

  it('should fetch a user by username', async () => {
    // Create user via POST instead of createUserBackend
    await userPOST({
      json: async () => ({ username: 'sam', password: '123' }),
    } as any);

    const req = { url: 'http://localhost/api/user?q=sam' } as any;
    const res = await userGET(req);
    const body = await res.json();

    const user = body.find((u: any) => u.username === 'sam');
    expect(user).toBeDefined();
    expect(user.username).toBe('sam');
  });

  it('should update user theme', async () => {
    // Create user via POST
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

  it('should delete a user', async () => {
    // Create user via POST
    await userPOST({
      json: async () => ({ username: 'charlie', password: '1234' }),
    } as any);

    const req = { url: `http://localhost/api/user?username=charlie` } as any;
    const res = await userDELETE(req);
    const body = await res.json();

    expect(body.success).toBe(true);
  });
});
