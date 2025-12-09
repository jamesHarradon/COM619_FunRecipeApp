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

export interface Ingredient {
  amount: number;
  unit: string;
  name: string;
}

export interface Comment {
  username?: string;
  text: string;
  createdAt: Date;
}

export interface ImageData {
  data: Buffer;
  contentType: string;
}

export interface RecipeDocument extends Document {
  title: string;
  description?: string;
  imagesData?: ImageData[];
  timeEstimate?: number;
  difficulty?: 'Easy' | 'Moderate' | 'Hard' | string;
  estimatedIngredientCost?: number;
  ingredients: Ingredient[];
  steps: string[];
  comments: Comment[];
  authorUsername?: string;
  likes?: number;
  createdAt: Date;
  updatedAt: Date;
  profileImage?: { contentType: string; data: string };
  isPublic?: boolean;
}

const IngredientSchema = new Schema<Ingredient>(
  {
    amount: { type: Number, required: true, default: 1 },
    unit: { type: String, required: true },
    name: { type: String, required: true },
  },
  { _id: false },
);

const CommentSchema = new Schema<Comment>(
  {
    username: { type: String },
    text: { type: String, required: true },
    createdAt: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const ImageSchema = new Schema<ImageData>(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
  },
  { _id: false },
);

const RecipeSchema = new Schema<RecipeDocument>(
  {
    title: { type: String, required: true },
    description: { type: String },
    imagesData: { type: [ImageSchema], default: [] },
    timeEstimate: { type: Number },
    difficulty: { type: String },
    estimatedIngredientCost: { type: Number },
    ingredients: { type: [IngredientSchema], default: [] },
    steps: { type: [String], default: [] },
    comments: { type: [CommentSchema], default: [] },
    authorUsername: { type: String },
    likes: { type: Number, default: 0 },
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Recipe =
  models.Recipe || model<RecipeDocument>('Recipe', RecipeSchema);
