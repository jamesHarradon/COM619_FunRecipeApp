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

import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../lib/mongoose';
import { Recipe, RecipeDocument } from '../../models/Recipe';
import { User, UserDocument } from '../../models/User';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

/**
 * @swagger
 * /api/recipe:
 *   get:
 *     summary: Get recipes with filtering and search
 *     description: Retrieve recipes with optional filtering by search term, difficulty, cost, time, and sorting options
 *     tags: [Recipes]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: string
 *         description: Get a specific recipe by ID
 *       - in: query
 *         name: username
 *         schema:
 *           type: string
 *         description: Username for accessing private recipes
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Text search on recipe title and author
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Filter by recipe author username
 *       - in: query
 *         name: difficulty
 *         schema:
 *           type: string
 *           enum: [Easy, Medium, Hard]
 *         description: Filter by difficulty level
 *       - in: query
 *         name: min_cost
 *         schema:
 *           type: number
 *         description: Minimum ingredient cost filter
 *       - in: query
 *         name: max_cost
 *         schema:
 *           type: number
 *         description: Maximum ingredient cost filter
 *       - in: query
 *         name: min_time
 *         schema:
 *           type: number
 *         description: Minimum cooking time filter (minutes)
 *       - in: query
 *         name: max_time
 *         schema:
 *           type: number
 *         description: Maximum cooking time filter (minutes)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [title, difficulty, estimatedIngredientCost, timeEstimate, createdAt, likes]
 *           default: createdAt
 *         description: Field to sort by
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *       - in: query
 *         name: showPrivate
 *         schema:
 *           type: string
 *         description: Include private recipes (requires authentication)
 *     responses:
 *       200:
 *         description: Successful response
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/Recipe'
 *                 - type: array
 *                   items:
 *                     $ref: '#/components/schemas/Recipe'
 *       403:
 *         description: Access denied to private recipe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Recipe not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function GET(req: Request) {
  // Connect to the database
  await connectToDatabase();

  // Set the parameters from the API call
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  const username = url.searchParams.get('username');
  const search = url.searchParams.get('search');
  const author = url.searchParams.get('author');
  const difficulty = url.searchParams.get('difficulty');
  const minCost = Number(url.searchParams.get('min_cost'));
  const maxCost = Number(url.searchParams.get('max_cost'));
  const minTime = Number(url.searchParams.get('min_time'));
  const maxTime = Number(url.searchParams.get('max_time'));
  const sortBy = url.searchParams.get('sortBy') || 'createdAt';
  const order = (url.searchParams.get('order') || 'desc').toLowerCase();

  const showPrivate = url.searchParams.get('showPrivate');

  // ---------- SINGLE RECIPE ----------
  if (id) {
    // If ID is provided, return only that recipe
    const recipe = (await Recipe.findById(id).lean()) as any;
    if (!recipe)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });

    if (!recipe.isPublic && recipe.authorUsername != username) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // collect usernames to fetch images - this includes the recipe author and comments by other users
    const usernamesSet = new Set<string>();
    if (recipe.authorUsername) usernamesSet.add(recipe.authorUsername);
    if (recipe.comments)
      recipe.comments.forEach((c: { username: string }) => {
        if (c.username) usernamesSet.add(c.username);
      });

    // Use the collected usernames to get the users
    let usersByUsername: Record<string, any> = {};
    if (usernamesSet.size) {
      const users = await User.find({
        username: { $in: Array.from(usernamesSet) },
      }).lean();
      usersByUsername = users.reduce((acc: any, u: any) => {
        acc[u.username] = u;
        return acc;
      }, {});
    }

    // Get the image data
    if (Array.isArray(recipe.imagesData)) {
      recipe.imagesData = recipe.imagesData
        .map((img: any) =>
          img && img.data
            ? {
                contentType: img.contentType,
                data: img.data.toString('base64'),
              }
            : undefined,
        )
        .filter(Boolean);
    }

    // Get recipe profile picture
    if (recipe.authorUsername && usersByUsername[recipe.authorUsername]) {
      const authorUser = usersByUsername[recipe.authorUsername];
      recipe.authorName = authorUser.username;
      if (authorUser.profileImage) {
        recipe.profileImage = {
          contentType: authorUser.profileImage.contentType,
          data: authorUser.profileImage.data.toString('base64'),
        };
      }
    }

    // Get comments profile picutre
    if (recipe.comments) {
      recipe.comments = recipe.comments.map((c: any) => {
        const cc = { ...c };
        const u = usersByUsername[cc.username];
        if (u?.profileImage)
          cc.profileImage = {
            contentType: u.profileImage.contentType,
            data: u.profileImage.data.toString('base64'),
          };
        return cc;
      });
    }

    // Get if this recipe was liked / favourited by the current logged in user
    if (username) {
      const user = await User.findOne({ username }).lean();
      const userTyped = user as unknown as { likes?: any[]; favorites?: any[] };
      recipe.likedByUser = !!userTyped?.likes?.some(
        (rid: any) => rid.toString() === id,
      );
      recipe.favouritedByUser = !!userTyped?.favorites?.some(
        (rid: any) => rid.toString() === id,
      );
    }

    return NextResponse.json(recipe);
  }

  // ---------- RECIPE LIST ----------
  const filter: any = {};

  if (!showPrivate) {
    // If showPrivate is false (default), only return public recipes
    filter.isPublic = true;
  } else if (username) {
    // return public recipes OR recipes authored by the current user
    filter.$or = [{ isPublic: true }, { authorUsername: username }];
  } else {
    filter.isPublic = true;
  }

  if (search) {
    const searchCondition = [
      { title: { $regex: search, $options: 'i' } },
      { authorUsername: { $regex: search, $options: 'i' } },
    ];

    // Combine with existing filter (if any, like isPublic/private access)
    if (filter.$or) {
      // If we already have an $or (for showPrivate and username), we need to AND the search conditions
      filter.$and = [
        { $or: filter.$or }, // Existing OR condition for visibility
        { $or: searchCondition }, // New OR condition for search terms
      ];
      delete filter.$or;
    } else {
      filter.$or = searchCondition;
    }
  }
  if (difficulty) filter.difficulty = difficulty;
  if (author) filter.authorUsername = author;

  const minCostNum = minCost && !isNaN(minCost) ? minCost : undefined;
  const maxCostNum = maxCost && !isNaN(maxCost) ? maxCost : undefined;
  if (minCostNum !== undefined || maxCostNum !== undefined) {
    filter.estimatedIngredientCost = {};
    if (minCostNum !== undefined)
      filter.estimatedIngredientCost.$gte = minCostNum;
    if (maxCostNum !== undefined)
      filter.estimatedIngredientCost.$lte = maxCostNum;
  }

  const minTimeNum = minTime && !isNaN(minTime) ? minTime : undefined;
  const maxTimeNum = maxTime && !isNaN(maxTime) ? maxTime : undefined;
  if (minTimeNum !== undefined || maxTimeNum !== undefined) {
    filter.timeEstimate = {};
    if (minTimeNum !== undefined) filter.timeEstimate.$gte = minTimeNum;
    if (maxTimeNum !== undefined) filter.timeEstimate.$lte = maxTimeNum;
  }

  const allowed = [
    'title',
    'difficulty',
    'estimatedIngredientCost',
    'timeEstimate',
    'createdAt',
    'likes',
  ];
  const sortOrder = order === 'asc' ? 1 : -1;
  const sort: any = allowed.includes(sortBy)
    ? { [sortBy]: sortOrder }
    : { createdAt: -1 };

  const recipes = await Recipe.find(filter).sort(sort).lean();

  // Preload user likes/favorites only once if username given
  let likedIds: Set<string> = new Set();
  let favouritedIds: Set<string> = new Set();
  if (username) {
    const user = await User.findOne(
      { username },
      { likes: 1, favorites: 1 },
    ).lean();
    const userTyped = user as unknown as { likes?: any[]; favorites?: any[] };
    if (userTyped?.likes)
      likedIds = new Set(userTyped.likes.map((r: any) => r.toString()));
    if (userTyped?.favorites)
      favouritedIds = new Set(
        userTyped.favorites.map((r: any) => r.toString()),
      );
  }

  const usernamesSet = new Set<string>();
  recipes.forEach((r) => {
    if (r.authorUsername) usernamesSet.add(r.authorUsername);
    if (r.comments)
      r.comments.forEach((c: { username: string }) => {
        if (c.username) usernamesSet.add(c.username);
      });
  });

  let usersByUsername: Record<string, any> = {};
  if (usernamesSet.size) {
    const users = await User.find({
      username: { $in: Array.from(usernamesSet) },
    }).lean();
    usersByUsername = users.reduce((acc: any, u: any) => {
      acc[u.username] = u;
      return acc;
    }, {});
  }

  const out = recipes.map((r) => {
    const copy: any = { ...r };

    if (Array.isArray(copy.imagesData)) {
      copy.imagesData = copy.imagesData
        .map((img: any) =>
          img && img.data
            ? {
                contentType: img.contentType,
                data: img.data.toString('base64'),
              }
            : undefined,
        )
        .filter(Boolean);
    }

    if (copy.authorUsername && usersByUsername[copy.authorUsername]) {
      const authorUser = usersByUsername[copy.authorUsername];
      copy.authorName = authorUser.username;
      if (authorUser.profileImage) {
        copy.profileImage = {
          contentType: authorUser.profileImage.contentType,
          data: authorUser.profileImage.data.toString('base64'),
        };
      }
    }

    if (copy.comments) {
      copy.comments = copy.comments.map((c: any) => {
        const cc = { ...c };
        const u = usersByUsername[cc.username];
        if (u?.profileImage)
          cc.profileImage = {
            contentType: u.profileImage.contentType,
            data: u.profileImage.data.toString('base64'),
          };
        return cc;
      });
    }

    // ✅ Add like/favourite flags per recipe (if username provided)
    copy.likedByUser = likedIds.has(String(r._id));
    copy.favouritedByUser = favouritedIds.has(String(r._id));

    return copy;
  });

  return NextResponse.json(out);
}

/**
 * @swagger
 * /api/recipe:
 *   post:
 *     summary: Create a new recipe
 *     description: Create a new recipe (requires authentication)
 *     tags: [Recipes]
 *     security:
 *       - SessionAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RecipeInput'
 *     responses:
 *       201:
 *         description: Recipe created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Recipe'
 *       400:
 *         description: Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(req: Request) {
  try {
    await connectToDatabase();

    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const data = await req.json();
    const username = (session.user as any).username;
    if (!username)
      return NextResponse.json({ error: 'Missing username' }, { status: 400 });

    const created = await Recipe.create({ ...data, authorUsername: username });
    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

/**
 * @swagger
 * /api/recipe:
 *   put:
 *     summary: Update recipe or add comment
 *     description: Update a recipe (author only) or add a comment (any authenticated user)
 *     tags: [Recipes]
 *     security:
 *       - SessionAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Recipe ID to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 title: Update Recipe
 *                 description: Update recipe content (author only)
 *                 properties:
 *                   title:
 *                     type: string
 *                     description: Recipe title
 *                   difficulty:
 *                     type: string
 *                     enum: [Easy, Medium, Hard]
 *                     description: Recipe difficulty level
 *                   estimatedIngredientCost:
 *                     type: number
 *                     minimum: 0
 *                     description: Estimated cost of ingredients
 *                   timeEstimate:
 *                     type: number
 *                     minimum: 1
 *                     description: Estimated cooking time in minutes
 *                   ingredients:
 *                     type: array
 *                     items:
 *                       type: string
 *                     description: List of ingredients
 *                   instructions:
 *                     type: array
 *                     items:
 *                       type: string
 *                     description: Cooking instructions
 *                   isPublic:
 *                     type: boolean
 *                     description: Whether recipe should be publicly visible
 *                   imagesData:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         contentType:
 *                           type: string
 *                           example: image/jpeg
 *                         data:
 *                           type: string
 *                           description: Base64 encoded image data
 *                           example: data:image/jpeg;base64,/9j/4AAQSkZJRg...
 *                     description: Recipe images
 *               - type: object
 *                 title: Add Comment
 *                 description: Add a comment to the recipe
 *                 required: [action, username, text]
 *                 properties:
 *                   action:
 *                     type: string
 *                     enum: [comment]
 *                     description: Action type for adding comment
 *                   username:
 *                     type: string
 *                     description: Username of commenter
 *                   text:
 *                     type: string
 *                     description: Comment text
 *                     minLength: 1
 *     responses:
 *       200:
 *         description: Recipe updated or comment added successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Recipe'
 *       400:
 *         description: Missing required parameters or invalid data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               missing_id:
 *                 value:
 *                   error: Missing id param
 *               missing_comment_data:
 *                 value:
 *                   error: Missing comment data
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Not authorized to update this recipe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Recipe not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function PUT(req: Request) {
  try {
    await connectToDatabase();

    const session = await getServerSession(authOptions);
    if (!session || !session.user)
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    const username = (session.user as any).username;
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id)
      return NextResponse.json({ error: 'Missing id param' }, { status: 400 });

    const recipe = await Recipe.findById(id);
    if (!recipe)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const data = await req.json();

    // Commenting allowed from any logged in user
    if (data.action === 'comment') {
      if (!data.text || !data.username) {
        return NextResponse.json(
          { error: 'Missing comment data' },
          { status: 400 },
        );
      }

      const comment = {
        username: data.username,
        text: data.text.trim(),
        createdAt: new Date(),
      };

      recipe.comments = recipe.comments || [];
      recipe.comments.push(comment);
      await recipe.save();
    }
    // Otherwise only author can update
    else if (recipe.authorUsername !== username) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    } else {
      delete data.authorUsername;

      // Convert base64 image data
      if (data.imagesData?.length) {
        data.imagesData = data.imagesData.map((img: any) => {
          if (typeof img.data === 'string' && img.data.startsWith('data:')) {
            const base64 = img.data.split(',')[1];
            return {
              contentType: img.contentType,
              data: Buffer.from(base64, 'base64'),
            };
          }
          return img;
        });
      }

      Object.assign(recipe, data);
      await recipe.save();
    }

    // Populate author + comment profile images
    const usernamesSet = new Set<string>();
    if (recipe.authorUsername) usernamesSet.add(recipe.authorUsername);
    if (recipe.comments)
      recipe.comments.forEach((c: { username: string }) =>
        usernamesSet.add(c.username),
      );

    const users = await User.find({
      username: { $in: Array.from(usernamesSet) },
    }).lean();
    const usersByUsername = Object.fromEntries(
      users.map((u) => [u.username, u]),
    );

    const updated = recipe.toObject();

    // Convert Buffers to base64
    if (updated.imagesData?.length) {
      updated.imagesData = updated.imagesData.map((img: any) => ({
        contentType: img.contentType,
        data: img.data.toString('base64'),
      }));
    }

    // Attach profile images
    if (updated.authorUsername && usersByUsername[updated.authorUsername]) {
      const u = usersByUsername[updated.authorUsername];
      if (u.profileImage) {
        updated.profileImage = {
          contentType: u.profileImage.contentType,
          data: u.profileImage.data.toString('base64'),
        };
      }
    }

    if (updated.comments?.length) {
      updated.comments = updated.comments.map((c: any) => {
        const u = usersByUsername[c.username];
        if (u?.profileImage) {
          c.profileImage = {
            contentType: u.profileImage.contentType,
            data: u.profileImage.data.toString('base64'),
          };
        }
        return c;
      });
    }

    return NextResponse.json(updated);
  } catch (err: any) {
    console.error('PUT error:', err);
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

/**
 * DELETE a recipe - must be signed in and owner
 */
export async function DELETE(req: Request) {
  try {
    await connectToDatabase();

    const session = await getServerSession(authOptions);
    if (!session || !session.user)
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    const username = (session.user as any).username;
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id)
      return NextResponse.json({ error: 'Missing id param' }, { status: 400 });

    const recipe = await Recipe.findById(id);
    if (!recipe)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });

    if (recipe.authorUsername !== username)
      return NextResponse.json(
        { error: 'You are not authorized to delete this recipe' },
        { status: 403 },
      );

    await Recipe.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

/**
 * PATCH – Like/unlike, favourite/unfavourite or make private/public a recipe
 * Params:
 *  - id: recipe ID
 *  - username: user performing the action
 *  - action: one of ['like', 'unlike', 'favourite', 'unfavourite', 'private', 'public']
 *
 * Implementation uses atomic update operators to avoid VersionError when spam-clicking.
 */
export async function PATCH(req: Request) {
  await connectToDatabase();

  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  const username = url.searchParams.get('username');
  const action = url.searchParams.get('action');

  if (!id || !username || !action) {
    return NextResponse.json(
      { error: 'Missing id, username, or action param' },
      { status: 400 },
    );
  }

  // Ensure user exists
  const user = await User.findOne({ username });
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // Ensure recipe exists
  const recipe = await Recipe.findById(id);
  if (!recipe) {
    return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
  }

  try {
    // Use atomic updates to avoid VersionError when multiple concurrent updates happen
    switch (action) {
      case 'like': {
        // add to user.likes if not present, and increment recipe.likes only if added
        const userUpdate = await User.updateOne(
          { _id: user._id, likes: { $ne: id } },
          { $addToSet: { likes: id } },
        );

        if (userUpdate.matchedCount || userUpdate.modifiedCount) {
          // Only increment if we actually added
          await Recipe.updateOne({ _id: id }, { $inc: { likes: 1 } });
        }
        break;
      }

      case 'unlike': {
        // remove from user.likes if present, and decrement recipe.likes only if removed
        const userUpdate = await User.updateOne(
          { _id: user._id, likes: id },
          { $pull: { likes: id } },
        );

        if (userUpdate.matchedCount || userUpdate.modifiedCount) {
          // decrement but ensure non-negative on next read (we don't rely on DB to clamp)
          await Recipe.updateOne({ _id: id }, { $inc: { likes: -1 } });
        }
        break;
      }

      case 'favourite': {
        await User.updateOne(
          { _id: user._id },
          { $addToSet: { favorites: id } },
        );
        break;
      }

      case 'unfavourite': {
        await User.updateOne({ _id: user._id }, { $pull: { favorites: id } });
        break;
      }

      case 'private': {
        if (recipe.authorUsername !== username) {
          return NextResponse.json(
            { error: 'You are not authorized to make this private' },
            { status: 403 },
          );
        }
        await Recipe.updateOne({ _id: id }, { $set: { isPublic: false } });
        break;
      }

      case 'public': {
        if (recipe.authorUsername !== username) {
          return NextResponse.json(
            { error: 'You are not authorized to make this public' },
            { status: 403 },
          );
        }
        await Recipe.updateOne({ _id: id }, { $set: { isPublic: true } });
        break;
      }

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    // After updates, reload user and recipe to return fresh state
    const freshUser = await User.findById(user._id).lean<UserDocument | null>();
    const freshRecipe = await Recipe.findById(id).lean<RecipeDocument | null>();

    // Ensure likes never negative
    if (freshRecipe && freshRecipe.likes && freshRecipe.likes < 0) {
      await Recipe.findByIdAndUpdate(id, { likes: 0 });
      if (freshRecipe) freshRecipe.likes = 0;
    }

    return NextResponse.json({
      ...(freshRecipe || {}),
      likedByUser: !!(
        freshUser &&
        freshUser.likes &&
        freshUser.likes.find((rid: any) => rid.toString() === id)
      ),
      favouritedByUser: !!(
        freshUser &&
        freshUser.favorites &&
        freshUser.favorites.find((rid: any) => rid.toString() === id)
      ),
    });
  } catch (err: any) {
    console.error('PATCH recipe error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
