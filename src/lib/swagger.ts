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

import { createSwaggerSpec } from 'next-swagger-doc';

export const getApiDocs = async () => {
  const spec = createSwaggerSpec({
    apiFolder: 'src/app/api', // define api folder under app folder
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'Fun Recipe App API',
        version: '1.0.0',
        description:
          'API documentation for the Fun Recipe App - a platform for sharing and discovering recipes',
      },
      servers: [
        {
          url:
            process.env.NODE_ENV === 'production'
              ? 'https://com619-funrecipeapp.onrender.com/'
              : 'http://localhost:3000',
          description:
            process.env.NODE_ENV === 'production'
              ? 'Production'
              : 'Development',
        },
      ],
      components: {
        securitySchemes: {
          BearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
          SessionAuth: {
            type: 'apiKey',
            in: 'cookie',
            name: 'next-auth.session-token',
            description: 'NextAuth session cookie',
          },
        },
        schemas: {
          Recipe: {
            type: 'object',
            properties: {
              _id: { type: 'string', description: 'Recipe ID' },
              title: { type: 'string', description: 'Recipe title' },
              authorUsername: {
                type: 'string',
                description: 'Username of recipe author',
              },
              difficulty: {
                type: 'string',
                enum: ['Easy', 'Medium', 'Hard'],
                description: 'Recipe difficulty level',
              },
              estimatedIngredientCost: {
                type: 'number',
                description: 'Estimated cost of ingredients in GBP',
              },
              timeEstimate: {
                type: 'number',
                description: 'Estimated cooking time in minutes',
              },
              ingredients: {
                type: 'array',
                items: { type: 'string' },
                description: 'List of ingredients',
              },
              instructions: {
                type: 'array',
                items: { type: 'string' },
                description: 'Cooking instructions',
              },
              isPublic: {
                type: 'boolean',
                description: 'Whether recipe is publicly visible',
              },
              likes: {
                type: 'number',
                description: 'Number of likes',
              },
              createdAt: {
                type: 'string',
                format: 'date-time',
                description: 'Creation timestamp',
              },
              updatedAt: {
                type: 'string',
                format: 'date-time',
                description: 'Last update timestamp',
              },
            },
          },
          User: {
            type: 'object',
            properties: {
              _id: { type: 'string', description: 'User ID' },
              username: { type: 'string', description: 'Unique username' },
              email: {
                type: 'string',
                format: 'email',
                description: 'User email',
              },
              name: { type: 'string', description: 'Display name' },
              bio: { type: 'string', description: 'User biography' },
              profileImage: {
                type: 'string',
                description: 'Profile image URL',
              },
              theme: {
                type: 'string',
                enum: ['light', 'dark'],
                description: 'User theme preference',
              },
              createdAt: {
                type: 'string',
                format: 'date-time',
                description: 'Account creation timestamp',
              },
            },
          },
          Error: {
            type: 'object',
            properties: {
              error: { type: 'string', description: 'Error message' },
              details: {
                type: 'string',
                description: 'Additional error details',
              },
            },
          },
          UserInput: {
            type: 'object',
            required: ['username', 'password'],
            properties: {
              username: {
                type: 'string',
                description: 'Unique username for the account',
                minLength: 1,
                example: 'johndoe',
              },
              password: {
                type: 'string',
                description: 'Password for the account',
                minLength: 6,
                example: 'mypassword123',
              },
              email: {
                type: 'string',
                format: 'email',
                description: 'User email address',
                example: 'john.doe@example.com',
              },
              name: {
                type: 'string',
                description: 'Display name',
                example: 'John Doe',
              },
              bio: {
                type: 'string',
                description: 'User biography',
                example: 'I love cooking and sharing recipes!',
              },
              theme: {
                type: 'string',
                enum: ['light', 'dark'],
                description: 'User theme preference',
                default: 'light',
              },
              preferredUnits: {
                type: 'string',
                enum: ['metric', 'imperial'],
                description: 'Preferred measurement units',
                default: 'metric',
              },
              profileImage: {
                type: 'string',
                description: 'Base64 encoded profile image data',
                example: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABg...',
              },
            },
          },
          UserUpdateInput: {
            type: 'object',
            properties: {
              email: {
                type: 'string',
                format: 'email',
                description: 'User email address',
              },
              name: {
                type: 'string',
                description: 'Display name',
              },
              bio: {
                type: 'string',
                description: 'User biography',
              },
              theme: {
                type: 'string',
                enum: ['light', 'dark'],
                description: 'User theme preference',
              },
              preferredUnits: {
                type: 'string',
                enum: ['metric', 'imperial'],
                description: 'Preferred measurement units',
              },
              profileImage: {
                type: 'string',
                description: 'Base64 encoded profile image data',
              },
              password: {
                type: 'string',
                description: 'New password (if changing password)',
                minLength: 6,
              },
            },
          },
          RecipeInput: {
            type: 'object',
            required: ['title', 'ingredients', 'instructions', 'difficulty'],
            properties: {
              title: { type: 'string', description: 'Recipe title' },
              difficulty: {
                type: 'string',
                enum: ['Easy', 'Medium', 'Hard'],
                description: 'Recipe difficulty level',
              },
              estimatedIngredientCost: {
                type: 'number',
                minimum: 0,
                description: 'Estimated cost of ingredients in GBP',
              },
              timeEstimate: {
                type: 'number',
                minimum: 1,
                description: 'Estimated cooking time in minutes',
              },
              ingredients: {
                type: 'array',
                items: { type: 'string' },
                minItems: 1,
                description: 'List of ingredients',
              },
              instructions: {
                type: 'array',
                items: { type: 'string' },
                minItems: 1,
                description: 'Cooking instructions',
              },
              isPublic: {
                type: 'boolean',
                default: false,
                description: 'Whether recipe should be publicly visible',
              },
            },
          },
          RecipeUpdateInput: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Recipe title' },
              difficulty: {
                type: 'string',
                enum: ['Easy', 'Medium', 'Hard'],
                description: 'Recipe difficulty level',
              },
              estimatedIngredientCost: {
                type: 'number',
                minimum: 0,
                description: 'Estimated cost of ingredients in GBP',
              },
              timeEstimate: {
                type: 'number',
                minimum: 1,
                description: 'Estimated cooking time in minutes',
              },
              ingredients: {
                type: 'array',
                items: { type: 'string' },
                description: 'List of ingredients',
              },
              instructions: {
                type: 'array',
                items: { type: 'string' },
                description: 'Cooking instructions',
              },
              isPublic: {
                type: 'boolean',
                description: 'Whether recipe should be publicly visible',
              },
              imagesData: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    contentType: {
                      type: 'string',
                      example: 'image/jpeg',
                      description: 'MIME type of the image',
                    },
                    data: {
                      type: 'string',
                      description: 'Base64 encoded image data',
                      example: 'data:image/jpeg;base64,/9j/4AAQSkZJRg...',
                    },
                  },
                },
                description: 'Recipe images',
              },
            },
          },
          CommentInput: {
            type: 'object',
            required: ['action', 'username', 'text'],
            properties: {
              action: {
                type: 'string',
                enum: ['comment'],
                description: 'Action type for adding comment',
              },
              username: {
                type: 'string',
                description: 'Username of the commenter',
              },
              text: {
                type: 'string',
                minLength: 1,
                description: 'Comment text content',
              },
            },
          },
        },
      },
      tags: [
        {
          name: 'Recipes',
          description: 'Recipe management endpoints',
        },
        {
          name: 'Users',
          description: 'User management endpoints',
        },
      ],
    },
  });
  return spec;
};
