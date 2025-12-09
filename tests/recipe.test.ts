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

import { POST, GET, PUT, DELETE, PATCH } from '../src/app/api/recipe/route';
import { Recipe } from '../src/app/models/Recipe';
import { User } from '../src/app/models/User';
import { getServerSession } from 'next-auth/next';
import { expect, describe, it } from '@jest/globals';

// Mock NextAuth session
jest.mock('next-auth/next', () => ({
  __esModule: true,
  default: jest.fn(),
  getServerSession: jest.fn(),
}));

describe('Recipe API with authentication', () => {
  let sessionUser: any;

  beforeEach(async () => {
    // Clear database
    await Recipe.deleteMany({});
    await User.deleteMany({});

    // Create a test user
    sessionUser = await User.create({
      username: 'tester',
      passwordHash: 'hash',
      likes: [],
      favorites: [],
    });

    // Mock authenticated session
    (getServerSession as jest.Mock).mockResolvedValue({
      user: { username: sessionUser.username },
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ================================
  // POST Tests
  // ================================
  describe('POST /api/recipe', () => {
    it('should create a recipe when authenticated', async () => {
      const req = {
        json: async () => ({ title: 'Pizza', ingredients: [], steps: [] }),
      } as any;

      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(201);
      expect(body.title).toBe('Pizza');
      expect(body.authorUsername).toBe(sessionUser.username);
    });

    it('should reject creation when not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValue(null);

      const req = {
        json: async () => ({ title: 'Pizza', ingredients: [], steps: [] }),
      } as any;

      const res = await POST(req);
      expect(res.status).toBe(401);
    });
  });

  // ================================
  // GET Tests
  // ================================
  describe('GET /api/recipe', () => {
    beforeEach(async () => {
      // Seed multiple recipes for filtering/sorting tests with deterministic dates
      await Recipe.deleteMany({});
      await Recipe.create([
        {
          title: 'Soup',
          ingredients: [],
          steps: [],
          difficulty: 'Easy',
          estimatedIngredientCost: 5,
          timeEstimate: 10,
          authorUsername: 'tester',
          createdAt: new Date('2025-01-01'),
          isPublic: true,
        },
        {
          title: 'Burger',
          ingredients: [],
          steps: [],
          difficulty: 'Moderate',
          estimatedIngredientCost: 15,
          timeEstimate: 30,
          authorUsername: 'tester',
          createdAt: new Date('2025-01-02'),
          isPublic: true,
        },
        {
          title: 'Steak',
          ingredients: [],
          steps: [],
          difficulty: 'Hard',
          estimatedIngredientCost: 50,
          timeEstimate: 60,
          authorUsername: 'chef',
          createdAt: new Date('2025-01-03'),
          isPublic: true,
        },
      ]);
    });

    it('should get all recipes without auth', async () => {
      const req = { url: 'http://localhost/api/recipe' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(Array.isArray(body)).toBe(true);
      expect(body.length).toBe(3);
    });

    it('should get recipe by ID', async () => {
      const recipe = await Recipe.findOne({ title: 'Burger' });
      const req = {
        url: `http://localhost/api/recipe?id=${recipe!._id}`,
      } as any;

      const res = await GET(req);
      const body = await res.json();
      expect(body.title).toBe('Burger');
    });

    // ================================
    // Additional GET parameter tests
    // ================================
    it('should filter by search term in title', async () => {
      const req = { url: 'http://localhost/api/recipe?search=Soup' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).toBe(1);
      expect(body[0].title).toBe('Soup');
    });

    it('should filter by difficulty', async () => {
      const req = { url: 'http://localhost/api/recipe?difficulty=Hard' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).toBe(1);
      expect(body[0].title).toBe('Steak');
    });

    it('should filter by author', async () => {
      const req = { url: 'http://localhost/api/recipe?author=chef' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).toBe(1);
      expect(body[0].authorUsername).toBe('chef');
    });

    it('should filter by min_cost and max_cost', async () => {
      const req = {
        url: 'http://localhost/api/recipe?min_cost=10&max_cost=20',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).toBe(1);
      expect(body[0].title).toBe('Burger');
    });

    it('should filter by min_time and max_time', async () => {
      const req = {
        url: 'http://localhost/api/recipe?min_time=20&max_time=40',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).toBe(1);
      expect(body[0].title).toBe('Burger');
    });

    it('should sort by estimatedIngredientCost ascending', async () => {
      const req = {
        url: 'http://localhost/api/recipe?sortBy=estimatedIngredientCost&order=asc',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body[0].title).toBe('Soup');
      expect(body[1].title).toBe('Burger');
      expect(body[2].title).toBe('Steak');
    });

    it('should sort by timeEstimate descending', async () => {
      const req = {
        url: 'http://localhost/api/recipe?sortBy=timeEstimate&order=desc',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body[0].title).toBe('Steak');
      expect(body[1].title).toBe('Burger');
      expect(body[2].title).toBe('Soup');
    });
  });

  // ================================
  // PUT Tests
  // ================================
  describe('PUT /api/recipe', () => {
    it('should update recipe if owner', async () => {
      const recipe = await Recipe.create({
        title: 'Old Name',
        ingredients: [],
        steps: [],
        authorUsername: sessionUser.username,
        isPublic: true,
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
        json: async () => ({ title: 'New Name' }),
      } as any;

      const res = await PUT(req);
      const body = await res.json();
      expect(body.title).toBe('New Name');
    });

    it('should reject update if not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValue(null);

      const recipe = await Recipe.create({
        title: 'Old Name',
        ingredients: [],
        steps: [],
        authorUsername: sessionUser.username,
        isPublic: true,
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
        json: async () => ({ title: 'New Name' }),
      } as any;

      const res = await PUT(req);
      expect(res.status).toBe(401);
    });

    it('should reject update if not owner', async () => {
      const recipe = await Recipe.create({
        title: 'Old Name',
        ingredients: [],
        steps: [],
        authorUsername: 'otherUser',
        isPublic: true,
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
        json: async () => ({ title: 'New Name' }),
      } as any;

      const res = await PUT(req);
      expect(res.status).toBe(403);
    });
  });

  // ================================
  // DELETE Tests
  // ================================
  describe('DELETE /api/recipe', () => {
    it('should delete recipe if owner', async () => {
      const recipe = await Recipe.create({
        title: 'Temp',
        ingredients: [],
        steps: [],
        authorUsername: sessionUser.username,
        isPublic: true,
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
      } as any;
      const res = await DELETE(req);
      const body = await res.json();
      expect(body.success).toBe(true);
    });

    it('should reject delete if not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValue(null);

      const recipe = await Recipe.create({
        title: 'Temp',
        ingredients: [],
        steps: [],
        authorUsername: sessionUser.username,
        isPublic: true,
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
      } as any;
      const res = await DELETE(req);
      expect(res.status).toBe(401);
    });

    it('should reject delete if not owner', async () => {
      const recipe = await Recipe.create({
        title: 'Temp',
        ingredients: [],
        steps: [],
        authorUsername: 'otherUser',
        isPublic: true,
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
      } as any;
      const res = await DELETE(req);
      expect(res.status).toBe(403);
    });
  });

  // ================================
  // PATCH Tests
  // ================================
  describe('PATCH /api/recipe', () => {
    it('should like and unlike recipe', async () => {
      const recipe = await Recipe.create({
        title: 'Cake',
        ingredients: [],
        steps: [],
        isPublic: true,
      });

      // LIKE
      const likeReq = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=like&username=${sessionUser.username}`,
      } as any;
      const res1 = await PATCH(likeReq);
      const body1 = await res1.json();
      expect(body1.likes).toBe(1);

      // UNLIKE
      const unlikeReq = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=unlike&username=${sessionUser.username}`,
      } as any;
      const res2 = await PATCH(unlikeReq);
      const body2 = await res2.json();
      expect(body2.likes).toBe(0);
    });

    it('should reject invalid user', async () => {
      const recipe = await Recipe.create({
        title: 'Cake',
        ingredients: [],
        steps: [],
        isPublic: true,
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=like&username=unknownUser`,
      } as any;
      const res = await PATCH(req);
      expect(res.status).toBe(404);
    });
  });
});
