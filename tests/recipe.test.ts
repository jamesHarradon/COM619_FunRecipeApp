/**
 * Manual testing examples:
 *
 * Create recipe:
 * curl -X POST http://localhost:3000/api/recipe -H "Content-Type: application/json" \
 *  -d '{"title":"Pasta","ingredients":[{"amount":1,"unit":"cup","name":"flour"}],"steps":["Mix","Cook"]}'
 *
 * Get all recipes:
 * curl http://localhost:3000/api/recipe
 *
 *
 * Update recipe:
 * curl -X PUT "http://localhost:3000/api/recipe?id=<RECIPE_ID>" \
 *  -H "Content-Type: application/json" -d '{"title":"Updated Pasta"}'
 *
 *
 * Delete recipe:
 * curl -X DELETE "http://localhost:3000/api/recipe?id=<RECIPE_ID>"
 *
 * Like recipe:
 * curl -X PATCH "http://localhost:3000/api/recipe?id=<RECIPE_ID>&action=like"
 */

import { POST, GET, PUT, DELETE, PATCH } from '../src/app/api/recipe/route';
import { Recipe } from '../src/app/models/Recipe';

describe('Recipe API', () => {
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

  it('should get recipes', async () => {
    await Recipe.create({ title: 'Soup', ingredients: [], steps: [] });
    const req = { url: 'http://localhost/api/recipe' } as any;
    const res = await GET(req);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body[0].title).toBe('Soup');
  });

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

  it('should delete recipe', async () => {
    const recipe = await Recipe.create({
      title: 'Temp',
      ingredients: [],
      steps: [],
    });
    const req = { url: `http://localhost/api/recipe?id=${recipe._id}` } as any;
    const res = await DELETE(req);
    const body = await res.json();
    expect(body.success).toBe(true);
  });

  it('should like and unlike recipe', async () => {
    const recipe = await Recipe.create({
      title: 'Cake',
      ingredients: [],
      steps: [],
    });
    const likeReq = {
      url: `http://localhost/api/recipe?id=${recipe._id}&action=like`,
    } as any;
    const res1 = await PATCH(likeReq);
    const body1 = await res1.json();
    expect(body1.likes).toBe(1);

    const unlikeReq = {
      url: `http://localhost/api/recipe?id=${recipe._id}&action=unlike`,
    } as any;
    const res2 = await PATCH(unlikeReq);
    const body2 = await res2.json();
    expect(body2.likes).toBe(0);
  });
});
