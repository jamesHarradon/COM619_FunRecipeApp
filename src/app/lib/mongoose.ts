import mongoose from 'mongoose';

declare global {
  var mongoosePromise: Promise<typeof mongoose> | undefined;
}

const isTest = process.env.NODE_ENV === 'test';
var MONGODB_URI: string | undefined = '';

if (process.env.NODE_ENV === 'production') {
  MONGODB_URI = process.env.MONGODB_URI_PROD;
} else {
  MONGODB_URI = process.env.MONGODB_URI_DEV;
}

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
