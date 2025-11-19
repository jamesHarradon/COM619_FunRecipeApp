import { Schema, models, model, Document } from 'mongoose';

export interface ImageData {
  data: Buffer;
  contentType: string;
}

export type Theme = 'light' | 'dark' | 'default' | string;
export type Units = 'metric' | 'imperial' | 'default' | string;

export interface UserDocument extends Document {
  username: string;
  passwordHash: string;
  profileImage?: ImageData;
  theme?: Theme;
  preferredUnits?: Units;
  favorites: string[];
  likes: string[];
  createdRecipes: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ImageSchema = new Schema<ImageData>(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
  },
  { _id: false },
);

const UserSchema = new Schema<UserDocument>(
  {
    username: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    profileImage: { type: ImageSchema },
    theme: {
      type: String,
      enum: ['light', 'dark', 'default'],
      default: 'default',
    },
    preferredUnits: {
      type: String,
      enum: ['metric', 'imperial', 'default'],
      default: 'default',
    },
    favorites: { type: [String], default: [] }, // Store recipe _id
    likes: { type: [String], default: [] }, // Store recipe _id
    createdRecipes: { type: [String], default: [] }, // Store recipe _id
  },
  { timestamps: true },
);

export const User = models.User || model<UserDocument>('User', UserSchema);
