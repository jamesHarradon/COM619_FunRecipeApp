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
