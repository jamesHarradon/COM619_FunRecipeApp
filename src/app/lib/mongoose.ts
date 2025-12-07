/*
 * Copyright (C) 2024 FunRecipe
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import mongoose from 'mongoose';

declare global {
  var mongoosePromise: Promise<typeof mongoose> | undefined;
}

const isTest = process.env.NODE_ENV === 'test';
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI && !isTest) {
  throw new Error(
    'Please define the MONGODB_URI environment variable in .env.local',
  );
}

/**
 * Connect to the MongoDB database.
 * - In production/dev: uses real MongoDB URI
 * - In tests: uses an in-memory MongoDB server (handled in test setup)
 */
export async function connectToDatabase(uri?: string) {
  // If already connected, return the existing connection
  if (mongoose.connection.readyState >= 1) {
    return mongoose;
  }

  // Use URI provided (for tests) or from environment
  const mongoUri = uri || MONGODB_URI;

  if (!mongoUri) {
    if (isTest) {
      throw new Error('No MongoDB URI provided for test environment');
    }
    throw new Error('Missing MongoDB URI');
  }

  if (process.env.NODE_ENV === 'development') {
    if (!global.mongoosePromise) {
      global.mongoosePromise = mongoose.connect(mongoUri, {
        bufferCommands: true,
      });
    }
    await global.mongoosePromise;
  } else {
    await mongoose.connect(mongoUri);
  }

  return mongoose;
}
