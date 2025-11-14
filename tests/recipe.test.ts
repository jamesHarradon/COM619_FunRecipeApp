import { POST, GET, PUT, DELETE, PATCH } from '../src/app/api/recipe/route';
import { Recipe } from '../src/app/models/Recipe';
import { User } from '../src/app/models/User';
import { getServerSession } from 'next-auth/next';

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

      expect(res.status).to.equal(201);
      expect(body.title).to.equal('Pizza');
      expect(body.authorUsername).to.equal(sessionUser.username);
    });

    it('should reject creation when not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValue(null);

      const req = {
        json: async () => ({ title: 'Pizza', ingredients: [], steps: [] }),
      } as any;

      const res = await POST(req);
      expect(res.status).to.equal(401);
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
        },
      ]);
    });

    it('should get all recipes without auth', async () => {
      const req = { url: 'http://localhost/api/recipe' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(Array.isArray(body)).to.equal(true);
      expect(body.length).to.equal(3);
    });

    it('should get recipe by ID', async () => {
      const recipe = await Recipe.findOne({ title: 'Burger' });
      const req = {
        url: `http://localhost/api/recipe?id=${recipe!._id}`,
      } as any;

      const res = await GET(req);
      const body = await res.json();
      expect(body.title).to.equal('Burger');
    });

    // ================================
    // Additional GET parameter tests
    // ================================
    it('should filter by search term in title', async () => {
      const req = { url: 'http://localhost/api/recipe?search=Soup' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).to.equal(1);
      expect(body[0].title).to.equal('Soup');
    });

    it('should filter by difficulty', async () => {
      const req = { url: 'http://localhost/api/recipe?difficulty=Hard' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).to.equal(1);
      expect(body[0].title).to.equal('Steak');
    });

    it('should filter by author', async () => {
      const req = { url: 'http://localhost/api/recipe?author=chef' } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).to.equal(1);
      expect(body[0].authorUsername).to.equal('chef');
    });

    it('should filter by min_cost and max_cost', async () => {
      const req = {
        url: 'http://localhost/api/recipe?min_cost=10&max_cost=20',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).to.equal(1);
      expect(body[0].title).to.equal('Burger');
    });

    it('should filter by min_time and max_time', async () => {
      const req = {
        url: 'http://localhost/api/recipe?min_time=20&max_time=40',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body.length).to.equal(1);
      expect(body[0].title).to.equal('Burger');
    });

    it('should sort by estimatedIngredientCost ascending', async () => {
      const req = {
        url: 'http://localhost/api/recipe?sortBy=estimatedIngredientCost&order=asc',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body[0].title).to.equal('Soup');
      expect(body[1].title).to.equal('Burger');
      expect(body[2].title).to.equal('Steak');
    });

    it('should sort by timeEstimate descending', async () => {
      const req = {
        url: 'http://localhost/api/recipe?sortBy=timeEstimate&order=desc',
      } as any;
      const res = await GET(req);
      const body = await res.json();
      expect(body[0].title).to.equal('Steak');
      expect(body[1].title).to.equal('Burger');
      expect(body[2].title).to.equal('Soup');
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
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
        json: async () => ({ title: 'New Name' }),
      } as any;

      const res = await PUT(req);
      const body = await res.json();
      expect(body.title).to.equal('New Name');
    });

    it('should reject update if not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValue(null);

      const recipe = await Recipe.create({
        title: 'Old Name',
        ingredients: [],
        steps: [],
        authorUsername: sessionUser.username,
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
        json: async () => ({ title: 'New Name' }),
      } as any;

      const res = await PUT(req);
      expect(res.status).to.equal(401);
    });

    it('should reject update if not owner', async () => {
      const recipe = await Recipe.create({
        title: 'Old Name',
        ingredients: [],
        steps: [],
        authorUsername: 'otherUser',
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
        json: async () => ({ title: 'New Name' }),
      } as any;

      const res = await PUT(req);
      expect(res.status).to.equal(403);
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
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
      } as any;
      const res = await DELETE(req);
      const body = await res.json();
      expect(body.success).to.equal(true);
    });

    it('should reject delete if not authenticated', async () => {
      (getServerSession as jest.Mock).mockResolvedValue(null);

      const recipe = await Recipe.create({
        title: 'Temp',
        ingredients: [],
        steps: [],
        authorUsername: sessionUser.username,
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
      } as any;
      const res = await DELETE(req);
      expect(res.status).to.equal(401);
    });

    it('should reject delete if not owner', async () => {
      const recipe = await Recipe.create({
        title: 'Temp',
        ingredients: [],
        steps: [],
        authorUsername: 'otherUser',
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}`,
      } as any;
      const res = await DELETE(req);
      expect(res.status).to.equal(403);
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
      });

      // LIKE
      const likeReq = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=like&username=${sessionUser.username}`,
      } as any;
      const res1 = await PATCH(likeReq);
      const body1 = await res1.json();
      expect(body1.likes).to.equal(1);

      // UNLIKE
      const unlikeReq = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=unlike&username=${sessionUser.username}`,
      } as any;
      const res2 = await PATCH(unlikeReq);
      const body2 = await res2.json();
      expect(body2.likes).to.equal(0);
    });

    it('should reject invalid user', async () => {
      const recipe = await Recipe.create({
        title: 'Cake',
        ingredients: [],
        steps: [],
      });

      const req = {
        url: `http://localhost/api/recipe?id=${recipe._id}&action=like&username=unknownUser`,
      } as any;
      const res = await PATCH(req);
      expect(res.status).to.equal(404);
    });
  });
});
