/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

/// <reference types="jest" />

import {
  POST as userPOST,
  GET as userGET,
  PUT as userPUT,
  DELETE as userDELETE,
} from '../src/app/api/user/route';
import { getServerSession } from 'next-auth/next';
import { expect, describe, it } from '@jest/globals';

jest.mock('next-auth/next', () => ({
  __esModule: true,
  default: jest.fn(),
  getServerSession: jest.fn(),
}));

describe('User API', () => {
  let sessionUser: any;

  beforeEach(async () => {
    // Clear DB
    const { User } = require('../src/app/models/User');
    await User.deleteMany({});

    // Create a user for session
    sessionUser = await userPOST({
      json: async () => ({ username: 'alice', password: 'secret' }),
    } as any);

    // Mock session
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { username: 'alice' },
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ================================
  // POST
  // ================================
  describe('POST /api/user', () => {
    it('should create a new user', async () => {
      const req = {
        json: async () => ({ username: 'bob', password: 'pass123' }),
      } as any;
      const res = await userPOST(req);
      const body = await res.json();

      expect(res.status).toBe(201);
      expect(body.username).toBe('bob');
      expect(body.passwordHash).toBeUndefined();
    });
  });

  // ================================
  // GET
  // ================================
  describe('GET /api/user', () => {
    it('should fetch a user by username', async () => {
      const req = { url: 'http://localhost/api/user?username=alice' } as any;
      const res = await userGET(req);
      const body = await res.json();

      expect(body.username).toBe('alice');
      expect(body.passwordHash).toBeUndefined();
    });

    it('should return 404 for non-existent user', async () => {
      const req = { url: 'http://localhost/api/user?username=ghost' } as any;
      const res = await userGET(req);
      expect(res.status).toBe(404);
    });
  });

  // ================================
  // PUT
  // ================================
  describe('PUT /api/user', () => {
    it('should update own user', async () => {
      const req = {
        url: `http://localhost/api/user?username=alice`,
        json: async () => ({ theme: 'dark' }),
      } as any;

      const res = await userPUT(req);
      const body = await res.json();

      expect(body.username).toBe('alice');
      expect(body.theme).toBe('dark');
    });

    it('should forbid updating another user', async () => {
      const req = {
        url: `http://localhost/api/user?username=bob`,
        json: async () => ({ theme: 'dark' }),
      } as any;

      const res = await userPUT(req);
      expect(res.status).toBe(403);
    });

    it('should return 401 if unauthenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValue(null);
      const req = {
        url: `http://localhost/api/user?username=alice`,
        json: async () => ({ theme: 'dark' }),
      } as any;

      const res = await userPUT(req);
      expect(res.status).toBe(401);
    });
  });

  // ================================
  // DELETE
  // ================================
  describe('DELETE /api/user', () => {
    it('should delete own user', async () => {
      const req = { url: `http://localhost/api/user?username=alice` } as any;
      const res = await userDELETE(req);
      const body = await res.json();

      expect(body.success).toBe(true);
    });

    it('should forbid deleting another user', async () => {
      const req = { url: `http://localhost/api/user?username=bob` } as any;
      const res = await userDELETE(req);
      expect(res.status).toBe(403);
    });

    it('should return 401 if unauthenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValue(null);
      const req = { url: `http://localhost/api/user?username=alice` } as any;
      const res = await userDELETE(req);
      expect(res.status).toBe(401);
    });

    it('should return 403 when deleting non-existent user', async () => {
      const req = { url: `http://localhost/api/user?username=ghost` } as any;
      const res = await userDELETE(req);
      expect(res.status).toBe(403);
    });
  });
});
