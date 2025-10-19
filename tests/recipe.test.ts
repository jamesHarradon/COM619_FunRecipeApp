import { POST, GET, PUT, DELETE, PATCH } from '../src/app/api/recipe/route';
import { Recipe } from '../src/app/models/Recipe';
import { User, UserDocument } from '../src/app/models/User';

// ================================
// Recipe API Tests
// ================================
describe('Recipe API', () => {
  // ================================
  // POST Tests
  // ================================
  describe('POST /api/recipe', () => {
    it('should create a recipe', async () => {
      const req = {
        json: async () => ({
          title: 'Pizza',
          ingredients: [{ amount: 2, unit: 'cups', name: 'flour' }],
          steps: ['Mix', 'Bake'],
        }),
      } as any;

      const res = await POST(req);
      const body = await res.json();
      expect(res.status).toBe(201);
      expect(body.title).toBe('Pizza');
    });
  });

  // ================================
  // GET Tests
  // ================================
  describe('GET /api/recipe', () => {
    it('should get all recipes', async () => {
      await Recipe.create({ title: 'Soup', ingredients: [], steps: [] });
      const req = { url: 'http://localhost/api/recipe' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(Array.isArray(body)).toBe(true);
      expect(body.some((r: any) => r.title === 'Soup')).toBe(true);
    });

    it('should get recipe by ID', async () => {
      const recipe = await Recipe.create({
        title: 'Burger',
        ingredients: [],
        steps: [],
      });
      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.title).toBe('Burger');
    });

    it('should return 404 for non-existent recipe ID', async () => {
      const req = {
        url: 'http://localhost/api/recipe?id=000000000000000000000000',
      } as any;
      const res = await GET(req);
      expect(res.status).toBe(404);
    });

    it('should filter recipes by difficulty', async () => {
      await Recipe.create({ title: 'Easy Cake', difficulty: 'easy' });
      await Recipe.create({ title: 'Hard Pie', difficulty: 'hard' });
      const req = {
        url: 'http://localhost/api/recipe?difficulty=easy',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.every((r: any) => r.difficulty === 'easy')).toBe(true);
    });

    it('should sort recipes by title ascending', async () => {
      await Recipe.create({ title: 'Banana Bread' });
      await Recipe.create({ title: 'Apple Pie' });
      const req = {
        url: 'http://localhost/api/recipe?sortBy=title&order=asc',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body[0].title.localeCompare(body[1].title)).toBeLessThanOrEqual(0);
    });

    it('should search recipes by title', async () => {
      await Recipe.create({ title: 'Pasta Bolognese' });
      const req = { url: 'http://localhost/api/recipe?search=pasta' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).toBeGreaterThan(0);
      expect(body[0].title.toLowerCase()).toContain('pasta');
    });

    it('should search recipes by author name', async () => {
      await Recipe.create({
        title: 'Hard Lasagna',
        authorUsername: 'Bob',
      });
      const req = { url: 'http://localhost/api/recipe?search=bob' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body).toHaveLength(1);
      expect(body[0].authorUsername).toBe('Bob');
    });
  });

  // ================================
  // PUT Tests
  // ================================
  describe('PUT /api/recipe', () => {
    it('should update recipe title', async () => {
      const created = await Recipe.create({
        title: 'Old Name',
        ingredients: [],
        steps: [],
      });
      const req = {
        url: `http://localhost/api/recipe?id=${created._id}`,
        json: async () => ({ title: 'New Name' }),
      } as any;
      const res = await PUT(req);
      const body = await res.json();
      expect(body.title).toBe('New Name');
    });

    it('should return 404 when updating non-existent recipe', async () => {
      const req = {
        url: 'http://localhost/api/recipe?id=000000000000000000000000',
        json: async () => ({ title: 'Ghost Recipe' }),
      } as any;
      const res = await PUT(req);
      expect(res.status).toBe(404);
    });
  });

  // ================================
  // DELETE Tests
  // ================================
  describe('DELETE /api/recipe', () => {
    it('should delete a recipe', async () => {
      const recipe = await Recipe.create({
        title: 'Temp',
        ingredients: [],
        steps: [],
      });
      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
      } as any;
      const res = await DELETE(req);
      const body = await res.json();
      expect(body.success).toBe(true);
    });

    it('should return 404 when deleting non-existent recipe', async () => {
      const req = {
        url: 'http://localhost/api/recipe?id=000000000000000000000000',
      } as any;
      const res = await DELETE(req);
      expect(res.status).toBe(404);
    });
  });

  // ================================
  // PATCH Tests
  // ================================
  describe('PATCH /api/recipe', () => {
    let user: any;

    beforeEach(async () => {
      user = await User.create({
        username: 'tester',
        passwordHash: 'hash',
        likes: [],
        favorites: [],
      });
    });

    it('should like and unlike recipe and update user likes', async () => {
      const recipe = await Recipe.create({
        title: 'Cake',
        ingredients: [],
        steps: [],
      });

      // LIKE request
      const likeReq = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=like&username=${user.username}`,
      } as any;

      const res1 = await PATCH(likeReq);
      expect(res1.status).toBe(200);
      const body1 = await res1.json();
      expect(body1.likes).toBe(1);

      const updatedUser1 = (await User.findOne({
        username: user.username,
      }).lean()) as UserDocument | null;
      expect(updatedUser1?.likes).toContain(recipe._id.toString());

      // UNLIKE request
      const unlikeReq = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=unlike&username=${user.username}`,
      } as any;

      const res2 = await PATCH(unlikeReq);
      expect(res2.status).toBe(200);
      const body2 = await res2.json();
      expect(body2.likes).toBe(0);

      const updatedUser2 = (await User.findOne({
        username: user.username,
      }).lean()) as UserDocument | null;
      expect(updatedUser2?.likes).not.toContain(recipe._id.toString());
    });

    it('should favourite and unfavourite recipe and update user favourites', async () => {
      const recipe = await Recipe.create({
        title: 'Brownie',
        ingredients: [],
        steps: [],
      });

      // FAVOURITE request
      const favReq = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=favourite&username=${user.username}`,
      } as any;

      const res1 = await PATCH(favReq);
      expect(res1.status).toBe(200);
      const body1 = await res1.json();
      expect(body1.favouritedByUser).toBe(true);

      const updatedUser1 = (await User.findOne({
        username: user.username,
      }).lean()) as UserDocument | null;
      expect(updatedUser1?.favorites).toContain(recipe._id.toString());

      // UNFAVOURITE request
      const unfavReq = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=unfavourite&username=${user.username}`,
      } as any;

      const res2 = await PATCH(unfavReq);
      expect(res2.status).toBe(200);
      const body2 = await res2.json();
      expect(body2.favouritedByUser).toBe(false);

      const updatedUser2 = (await User.findOne({
        username: user.username,
      }).lean()) as UserDocument | null;
      expect(updatedUser2?.favorites).not.toContain(recipe._id.toString());
    });

    it('should return 404 when liking non-existent recipe', async () => {
      const req = {
        url: `http://localhost/api/recipe?id=000000000000000000000000&action=like&username=${user.username}`,
      } as any;
      const res = await PATCH(req);
      expect(res.status).toBe(404);
    });

    it('should return 400 when missing action parameter', async () => {
      const recipe = await Recipe.create({
        title: 'Toast',
        ingredients: [],
        steps: [],
      });
      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}&username=${user.username}`,
      } as any;
      const res = await PATCH(req);
      expect(res.status).toBe(400);
    });

    it('should return 400 when missing username parameter', async () => {
      const recipe = await Recipe.create({
        title: 'Pie',
        ingredients: [],
        steps: [],
      });
      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=like`,
      } as any;
      const res = await PATCH(req);
      expect(res.status).toBe(400);
    });
  });
});
