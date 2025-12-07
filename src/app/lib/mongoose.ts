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
