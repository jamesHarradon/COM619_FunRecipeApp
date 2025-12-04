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
              ? 'https://your-domain.com'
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
                description: 'Estimated cost of ingredients in USD',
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
                description: 'Estimated cost of ingredients in USD',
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
                default: true,
                description: 'Whether recipe should be publicly visible',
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
        {
          name: 'Authentication',
          description: 'Authentication endpoints',
        },
      ],
    },
  });
  return spec;
};
