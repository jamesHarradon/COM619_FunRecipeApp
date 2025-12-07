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
