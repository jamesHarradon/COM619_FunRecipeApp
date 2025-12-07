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
