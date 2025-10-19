import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '../../lib/mongoose';
import { Recipe } from '../../models/Recipe';
import { User } from '../../models/User';

/**
 * Support GET Parameters
 * 1 - search: text search on title/author
 * 2 - difficulty: filter by difficulty string
 * 3 - sortBy: one of title,difficulty,estimatedIngredientCost,timeEstimate,createdAt,likes
 * 4 - order: asc or desc
 * 5 - id: Get a specific recipes ID
 */

export async function GET(req: Request) {
  await connectToDatabase();

  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  const search = url.searchParams.get('search');
  const author = url.searchParams.get('author');
  const difficulty = url.searchParams.get('difficulty');
  const sortBy = url.searchParams.get('sortBy') || 'createdAt';
  const order = (url.searchParams.get('order') || 'desc').toLowerCase();

  if (id) {
    const recipe = (await Recipe.findById(id).lean()) as any;
    if (!recipe)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const usernamesSet = new Set<string>();
    if (recipe.authorUsername) usernamesSet.add(recipe.authorUsername);
    if (recipe.comments)
      recipe.comments.forEach((c: { username: string }) => {
        if (c.username) usernamesSet.add(c.username);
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

    const copy: any = { ...recipe };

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

    return NextResponse.json(copy);
  }

  const filter: any = {};
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { authorUsername: { $regex: search, $options: 'i' } },
    ];
  }
  if (difficulty) filter.difficulty = difficulty;
  if (author) filter.authorUsername = author;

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

    return copy;
  });

  return NextResponse.json(out);
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const data = await req.json();
    const created = await Recipe.create(data);
    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id)
      return NextResponse.json({ error: 'Missing id param' }, { status: 400 });
    const data = await req.json();
    const updated = await Recipe.findByIdAndUpdate(id, data, {
      new: true,
    }).lean();
    if (!updated)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectToDatabase();
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id)
      return NextResponse.json({ error: 'Missing id param' }, { status: 400 });
    const deleted = await Recipe.findByIdAndDelete(id).lean();
    if (!deleted)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

/**
 * PATCH – Like/unlike or favourite/unfavourite recipe
 * Params:
 *  - id: recipe ID
 *  - username: user performing the action
 *  - action: one of ['like', 'unlike', 'favourite', 'unfavourite']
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

  const user = await User.findOne({ username });
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const recipe = await Recipe.findById(id);
  if (!recipe) {
    return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
  }

  const isLiked = user.likes.includes(id);
  const isFavourited = user.favorites.includes(id);

  // ------------------------
  // Handle actions
  // ------------------------
  switch (action) {
    case 'like':
      if (!isLiked) {
        user.likes.push(id);
        recipe.likes = (recipe.likes || 0) + 1;
      }
      break;

    case 'unlike':
      if (isLiked) {
        user.likes = user.likes.filter(
          (rid: { toString: () => string }) => rid.toString() !== id,
        );
        recipe.likes = Math.max(0, (recipe.likes || 0) - 1);
      }
      break;

    case 'favourite':
      if (!isFavourited) {
        user.favorites.push(id);
      }
      break;

    case 'unfavourite':
      if (isFavourited) {
        user.favorites = user.favorites.filter(
          (rid: { toString: () => string }) => rid.toString() !== id,
        );
      }
      break;

    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }

  await user.save();
  await recipe.save();

  return NextResponse.json({
    ...recipe.toObject(),
    likedByUser: user.likes.includes(id),
    favouritedByUser: user.favorites.includes(id),
  });
}
