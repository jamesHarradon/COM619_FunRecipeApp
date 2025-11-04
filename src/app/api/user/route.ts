import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../lib/mongoose';
import { User } from '../../models/User';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth/next';

/**
 * Conver the Data URL (data:[<media-type>][;base64],<data>)
 * and return the data and content type.
 */

function parseImageField(profileImage: any) {
  if (!profileImage) return undefined;
  if (typeof profileImage === 'string') {
    const match = profileImage.match(/^data:(.+);base64,(.+)$/);
    if (match) {
      const contentType = match[1];
      const data = Buffer.from(match[2], 'base64');
      return { data, contentType };
    }
    return undefined;
  }
  if (profileImage.data && profileImage.contentType) {
    const data = Buffer.from(profileImage.data, 'base64');
    return { data, contentType: profileImage.contentType };
  }
  return undefined;
}

/**
 * Support GET Parameters
 * 1 - username: Get a user with a specific username
 */

export async function GET(req: Request) {
  await connectToDatabase();
  const url = new URL(req.url);
  const username = url.searchParams.get('username');

  if (username) {
    const user = await User.findOne({ username }).lean();
    if (!user)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const out: any = { ...user };
    delete out.passwordHash;
    if (out.profileImage?.data) {
      out.profileImage = {
        contentType: out.profileImage.contentType,
        data: out.profileImage.data.toString('base64'),
      };
    }
    return NextResponse.json(out);
  }

  const users = await User.find().sort({ createdAt: -1 }).lean();
  const safe = users.map((u: any) => {
    const copy: any = { ...u };
    delete copy.passwordHash;
    if (copy.profileImage?.data) {
      copy.profileImage = {
        contentType: copy.profileImage.contentType,
        data: copy.profileImage.data.toString('base64'),
      };
    }
    return copy;
  });
  return NextResponse.json(safe);
}

/**
 * Support POST Parameters
 * The entire JSON object
 */

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { username, password, theme, preferredUnits, profileImage } = body;
    if (!username || !password)
      throw new Error('username and password required');

    const exists = await User.findOne({ username });
    if (exists) throw new Error('Username already exists');

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    const image = parseImageField(profileImage);

    const created = await User.create({
      username,
      passwordHash: hash,
      theme,
      preferredUnits,
      profileImage: image,
    });

    const out: any = { ...created.toObject() };
    delete out.passwordHash;
    if (out.profileImage?.data)
      out.profileImage.data = out.profileImage.data.toString('base64');

    return NextResponse.json(out, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

/**
 * Support PUT Parameters
 * 1 - username: The username to update
 */

export async function PUT(req: Request) {
  try {
    await connectToDatabase();
    const session = await getServerSession();
    if (!session?.user?.username)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(req.url);
    const username = url.searchParams.get('username');
    if (!username)
      return NextResponse.json(
        { error: 'Missing username param' },
        { status: 400 },
      );

    if (session.user.username !== username)
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json();
    const update: any = { ...body };
    if (body.password) {
      const salt = await bcrypt.genSalt(10);
      update.passwordHash = await bcrypt.hash(body.password, salt);
      delete update.password;
    }
    if (body.profileImage)
      update.profileImage = parseImageField(body.profileImage);

    const updated = await User.findOneAndUpdate({ username }, update, {
      new: true,
    }).lean();
    if (!updated)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const out: any = { ...updated };
    delete out.passwordHash;
    if (out.profileImage?.data)
      out.profileImage.data = out.profileImage.data.toString('base64');

    return NextResponse.json(out);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

/**
 * Support DELETE Parameters
 * 1 - username: The username to delete
 */

export async function DELETE(req: Request) {
  try {
    await connectToDatabase();
    const session = await getServerSession();
    if (!session?.user?.username)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(req.url);
    const username = url.searchParams.get('username');
    if (!username)
      return NextResponse.json(
        { error: 'Missing username param' },
        { status: 400 },
      );

    if (session.user.username !== username)
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const deleted = await User.findOneAndDelete({ username }).lean();
    if (!deleted)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
