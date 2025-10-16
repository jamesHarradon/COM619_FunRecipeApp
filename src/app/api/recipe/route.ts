import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../lib/mongoose';
import { Recipe } from '../../models/Recipe';
import { User } from '../../models/User';

/**
 * Support GET Parameters
 * 1 - search: text search on title/author
 * 2 - difficulty: filter by difficulty string
 * 3 - sortBy: one of title,difficulty,estimatedIngredientCost,timeEstimate,createdAt,likes
 * 4 - order - asc or desc
 */

export async function GET(req: Request) {
  // Connect to the database
  await connectToDatabase();

  // Set the parameters from the API call
  const url = new URL(req.url);
  const search = url.searchParams.get('search');
  const author = url.searchParams.get('author');
  const difficulty = url.searchParams.get('difficulty');
  const sortBy = url.searchParams.get('sortBy') || 'createdAt';
  const order = (url.searchParams.get('order') || 'desc').toLowerCase();

  // Build MongoDB filter object
  const filter: any = {};
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { authorUsername: { $regex: search, $options: 'i' } },
    ];
  }
  if (difficulty) filter.difficulty = difficulty;
  if (author) filter.authorUsername = author;

  // Ensure valid fields are entered for sorting
  const allowed = [
    'title',
    'difficulty',
    'estimatedIngredientCost',
    'timeEstimate',
    'createdAt',
    'likes',
  ];
  const sortOrder = order === 'asc' ? 1 : -1; // 1 = ascending, -1 = descending
  const sort: any = allowed.includes(sortBy)
    ? { [sortBy]: sortOrder }
    : { createdAt: -1 };

  // Query the database, based on the filter and sort
  const recipes = await Recipe.find(filter).sort(sort).lean();

  // Collect all usernames referenced in authorUsername and comments.
  // This is needed to then retrieve other info about users e.g. profile pictures.
  const usernamesSet = new Set<string>();
  recipes.forEach((r) => {
    if (r.authorUsername) usernamesSet.add(r.authorUsername);
    if (r.comments)
      r.comments.forEach((c: { username: string }) => {
        if (c.username) usernamesSet.add(c.username);
      });
  });

  // Fetch the required users data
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

    // Convert recipe image buffers into base64 (same logic as user API)
    if (Array.isArray(copy.imagesData)) {
      copy.imagesData = copy.imagesData
        .map((img: any) => {
          if (img && img.data) {
            // Only return raw base64 data (no data:image/... prefix)
            return {
              contentType: img.contentType,
              data: img.data.toString('base64'),
            };
          }
          return undefined;
        })
        .filter(Boolean);
    }

    // Attach authorName and profileImage
    if (copy.authorUsername && usersByUsername[copy.authorUsername]) {
      const authorUser = usersByUsername[copy.authorUsername];
      copy.authorName = authorUser.username;
      const profileImage = {
        contentType: authorUser.profileImage.contentType,
        data: authorUser.profileImage.data.toString('base64'),
      };
      if (profileImage) copy.profileImage = profileImage;
    }

    // Attach comment user profile images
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

  // Send the JSON response to the client
  return NextResponse.json(out);
}

/**
 * Support POST Parameters
 * The entire JSON object
 */

export async function POST(req: Request) {
  try {
    // Connect to the database
    await connectToDatabase();

    // Create new receipe, if successful return 201, else return 400
    const data = await req.json();
    const created = await Recipe.create(data);
    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

/**
 * Support PUT Parameters
 * 1 - id: The ID of the recipe to create
 */

export async function PUT(req: Request) {
  try {
    // Connect to the database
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

/**
 * Support DELETE Parameters
 * 1 - id: The ID of the recipe to delete
 */

export async function DELETE(req: Request) {
  try {
    // Connect to the database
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
 * Support PATHC Parameters
 * 1 - id: The ID of the recipe to patch
 * 2 - action: Can be either like or unlike. Like increments, unlike decrements it.
 */

export async function PATCH(req: Request) {
  try {
    // Connect to the database
    await connectToDatabase();
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    const action = url.searchParams.get('action');
    if (!id)
      return NextResponse.json({ error: 'Missing id param' }, { status: 400 });

    if (action === 'like' || action === 'unlike') {
      const increment = action === 'like' ? 1 : -1;
      const updated = await Recipe.findByIdAndUpdate(
        id,
        { $inc: { likes: increment } },
        { new: true },
      ).lean();
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
