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
import { User } from '../../models/User';
import { Recipe } from '../../models/Recipe';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

/* ============================================
   Parse Base64 Image
============================================ */
function parseImageField(profileImage: any) {
  if (!profileImage) return undefined;

  if (typeof profileImage === 'string') {
    const match = profileImage.match(/^data:(.+);base64,(.+)$/);
    if (match) {
      return {
        contentType: match[1],
        data: Buffer.from(match[2], 'base64'),
      };
    }
    return undefined;
  }

  if (profileImage.data && profileImage.contentType) {
    return {
      data: Buffer.from(profileImage.data, 'base64'),
      contentType: profileImage.contentType,
    };
  }

  return undefined;
}

/* ============================================
   GET User Information
============================================ */
/**
 * @swagger
 * /api/user:
 *   get:
 *     summary: Get user information
 *     description: Get user profile information by username
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username to get profile for
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: User not found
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
  await connectToDatabase();
  const url = new URL(
    req.url,
    process.env.NEXTAUTH_URL || 'http://localhost:3000',
  );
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
  const safe = users.map((u) => {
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

/* ============================================
   POST - Register New User
============================================ */
/**
 * @swagger
 * /api/user:
 *   post:
 *     summary: Register a new user
 *     description: Create a new user account with username, password and optional profile settings
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 description: Unique username for the account
 *                 minLength: 1
 *                 example: johndoe
 *               password:
 *                 type: string
 *                 description: Password for the account
 *                 minLength: 6
 *                 example: mypassword123
 *               theme:
 *                 type: string
 *                 enum: [light, dark]
 *                 description: User's preferred theme
 *                 default: light
 *               preferredUnits:
 *                 type: string
 *                 enum: [metric, imperial]
 *                 description: User's preferred measurement units
 *                 default: metric
 *               profileImage:
 *                 type: string
 *                 description: Base64 encoded profile image data (data:image/type;base64,...)
 *                 example: data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABg...
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/User'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: User created successfully
 *       400:
 *         description: Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               missing_fields:
 *                 value:
 *                   error: username and password required
 *               user_exists:
 *                 value:
 *                   error: Username already exists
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
    const body = await req.json();
    const { username, password, theme, preferredUnits, profileImage } = body;

    if (!username || !password)
      throw new Error('username and password required');

    const exists = await User.findOne({ username });
    if (exists) throw new Error('Username already exists');

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(body.password, salt);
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

/* ============================================
   PUT - Update User Profile
============================================ */
/**
 * @swagger
 * /api/user:
 *   put:
 *     summary: Update user profile
 *     description: Update the authenticated user's profile information
 *     tags: [Users]
 *     security:
 *       - SessionAuth: []
 *     parameters:
 *       - in: query
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username of the user to update (must match authenticated user)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: User's display name
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User's email address
 *                 example: john.doe@example.com
 *               bio:
 *                 type: string
 *                 description: User's biography
 *                 example: I love cooking and sharing recipes!
 *               theme:
 *                 type: string
 *                 enum: [light, dark]
 *                 description: User's preferred theme
 *               preferredUnits:
 *                 type: string
 *                 enum: [metric, imperial]
 *                 description: User's preferred measurement units
 *               profileImage:
 *                 type: string
 *                 description: Base64 encoded profile image data
 *               password:
 *                 type: string
 *                 description: New password (if changing password)
 *                 minLength: 6
 *     responses:
 *       200:
 *         description: User profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/User'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: User updated successfully
 *       400:
 *         description: Invalid input or missing username parameter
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
 *       403:
 *         description: Cannot update another user's profile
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
    if (!session?.user?.username)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(
      req.url,
      process.env.NEXTAUTH_URL || 'http://localhost:3000',
    );
    const username = url.searchParams.get('username');
    if (!username)
      return NextResponse.json(
        { error: 'Missing username param' },
        { status: 400 },
      );

    // Only allow the logged-in user to update themselves
    if (session.user.username !== username)
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json();
    const update: any = { ...body };

    const oldUser = (await User.findOne({ username }).lean()) as any;
    if (!oldUser)
      return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const oldUsername = oldUser.username;

    // --- Password update ---
    if (body.password) {
      const salt = await bcrypt.genSalt(10);
      update.passwordHash = await bcrypt.hash(body.password, salt);
      delete update.password;
    }

    // --- Profile image ---
    if (body.profileImage)
      update.profileImage = parseImageField(body.profileImage);

    // --- Update the user ---
    const updated = await User.findOneAndUpdate({ username }, update, {
      new: true,
    }).lean();

    if (!updated)
      return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // ✅ If username changed, update *all recipes*
    if (body.username && body.username !== oldUsername) {
      // 1. Update recipe authors
      await Recipe.updateMany(
        { authorUsername: oldUsername },
        { $set: { authorUsername: body.username } },
      );

      // 2. Update comments authored by the user
      await Recipe.updateMany(
        { 'comments.username': oldUsername },
        {
          $set: {
            'comments.$[elem].username': body.username,
          },
        },
        { arrayFilters: [{ 'elem.username': oldUsername }] },
      );
    }

    const out: any = { ...updated };
    delete out.passwordHash;

    if (out.profileImage?.data)
      out.profileImage.data = out.profileImage.data.toString('base64');

    return NextResponse.json(out);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ============================================
   DELETE
============================================ */
export async function DELETE(req: Request) {
  try {
    await connectToDatabase();
    const session = await getServerSession(authOptions);

    if (!session?.user?.username)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(
      req.url,
      process.env.NEXTAUTH_URL || 'http://localhost:3000',
    );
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
