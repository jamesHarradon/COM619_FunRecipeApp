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

/// <reference types="cypress" />

/**
 * Custom Cypress commands for recipe website testing
 */

// Login command
Cypress.Commands.add('login', (username: string, password: string) => {
  cy.session([username, password], () => {
    cy.visit('/login');
    cy.get('input[name="username"]').type(username);
    cy.get('input[name="password"]').type(password);
    cy.get('button[type="submit"]').click();
    cy.url().should('not.include', '/login');
  });
});

// Reset database command
Cypress.Commands.add('resetDatabase', () => {
  cy.exec('npm run populate', { timeout: 30000 });
});

// Visit search page and wait for recipes
Cypress.Commands.add('visitSearchPage', () => {
  cy.visit('/search');
  cy.get('article', { timeout: 30000 }).should('exist');
});

// Apply search filter
Cypress.Commands.add('searchRecipes', (searchTerm: string) => {
  cy.get('input[type="search"]').clear().type(searchTerm);
  cy.wait(500); // Wait for debounce
});

// Apply difficulty filter
Cypress.Commands.add(
  'filterByDifficulty',
  (difficulty: 'Easy' | 'Moderate' | 'Hard' | '') => {
    cy.get('select').eq(0).select(difficulty);
    cy.wait(500);
  },
);

// Apply cost filter
Cypress.Commands.add(
  'filterByCost',
  (costRange: '5-10' | '10-30' | '30-50' | '60+' | '') => {
    cy.get('select').eq(1).select(costRange);
    cy.wait(500);
  },
);

// Apply time filter
Cypress.Commands.add(
  'filterByTime',
  (timeRange: '5-10' | '10-30' | '30-60' | '60+' | '') => {
    cy.get('select').eq(2).select(timeRange);
    cy.wait(500);
  },
);

// Apply sorting
Cypress.Commands.add(
  'sortBy',
  (
    sortField:
      | 'createdAt'
      | 'likes'
      | 'title'
      | 'estimatedIngredientCost'
      | 'timeEstimate',
  ) => {
    cy.get('select').eq(3).select(sortField);
    cy.wait(500);
  },
);

// Toggle sort order
Cypress.Commands.add('toggleSortOrder', () => {
  cy.get('button').contains(/↓|↑/).click();
  cy.wait(500);
});

// Check if recipes exist or show "No recipes found"
Cypress.Commands.add('checkRecipeResults', () => {
  cy.get('body').then(($body: JQuery<HTMLElement>) => {
    const articles = $body.find('article');
    if (articles.length > 0) {
      return cy.wrap('hasRecipes');
    } else {
      cy.contains('No recipes found.').should('be.visible');
      return cy.wrap('noRecipes');
    }
  });
});

// Validate recipe card structure
Cypress.Commands.add('validateRecipeCard', () => {
  cy.get('article')
    .first()
    .within(() => {
      cy.get('h2').should('exist');
      cy.contains('Time Estimate:').should('exist');
      cy.contains('Difficulty Level:').should('exist');
      cy.contains('Estimated Cost:').should('exist');
      cy.contains('Cook Now!').should('exist');
    });
});

// Extract cost from recipe card
Cypress.Commands.add('getRecipeCost', { prevSubject: 'element' }, (subject) => {
  return cy.wrap(subject).within(() => {
    return cy
      .contains('Estimated Cost:')
      .parent()
      .invoke('text')
      .then((text: string) => {
        const match = text.match(/£([\d.]+)/);
        return match ? parseFloat(match[1]) : 0;
      });
  });
});

// Extract time from recipe card
Cypress.Commands.add('getRecipeTime', { prevSubject: 'element' }, (subject) => {
  return cy.wrap(subject).within(() => {
    return cy
      .contains('Time Estimate:')
      .parent()
      .invoke('text')
      .then((text: string) => {
        const match = text.match(/([\d.]+)\s*minutes?/);
        return match ? parseFloat(match[1]) : 0;
      });
  });
});

// Extract difficulty from recipe card
Cypress.Commands.add(
  'getRecipeDifficulty',
  { prevSubject: 'element' },
  (subject) => {
    return cy.wrap(subject).within(() => {
      return cy
        .contains('Difficulty Level:')
        .parent()
        .invoke('text')
        .then((text: string) => {
          return text.replace('Difficulty Level:', '').trim();
        });
    });
  },
);

// Like a recipe (first article)
Cypress.Commands.add('likeRecipe', () => {
  cy.get('article')
    .first()
    .within(() => {
      cy.get('button').first().click();
    });
});

// Favourite a recipe (first article)
Cypress.Commands.add('favouriteRecipe', () => {
  cy.get('article')
    .first()
    .within(() => {
      cy.get('button').eq(1).click();
    });
});

// Clear all filters
Cypress.Commands.add('clearAllFilters', () => {
  cy.get('input[type="search"]').clear();
  cy.get('select').eq(0).select('');
  cy.get('select').eq(1).select('');
  cy.get('select').eq(2).select('');
  cy.wait(500);
});

// Intercept recipe API with custom response
Cypress.Commands.add('interceptRecipes', (response: any, statusCode = 200) => {
  cy.intercept('GET', '/api/recipe*', {
    statusCode,
    body: response,
  }).as('getRecipes');
});

// Intercept recipe API with delay
Cypress.Commands.add('interceptRecipesWithDelay', (delay: number) => {
  cy.intercept('GET', '/api/recipe*', (req) => {
    req.reply((res) => {
      res.delay = delay;
      res.send();
    });
  }).as('getRecipes');
});

// Visit recipe page by ID
Cypress.Commands.add('visitRecipePage', (recipeId: string) => {
  cy.visit(`/recipe/${recipeId}`);
  cy.contains('Loading recipe...').should('not.exist');
});

// Get recipe ID from search page
Cypress.Commands.add('getFirstRecipeId', () => {
  cy.visit('/search');
  cy.get('article', { timeout: 30000 }).should('exist');

  return cy
    .get('article')
    .first()
    .within(() => {
      return cy
        .contains('Cook Now!')
        .should('have.attr', 'href')
        .then((href) => {
          return (href as string).split('/recipe/')[1];
        });
    });
});

// Mock authenticated session
Cypress.Commands.add(
  'mockAuthSession',
  (username = 'testuser', preferredUnits?: 'metric' | 'imperial') => {
    cy.intercept('GET', '/api/auth/session', {
      statusCode: 200,
      body: {
        user: {
          username,
          email: `${username}@example.com`,
          ...(preferredUnits && { preferredUnits }),
        },
        expires: '2099-01-01T00:00:00.000Z',
      },
    }).as('session');
  },
);

// Like recipe on view page
Cypress.Commands.add('likeRecipeOnView', () => {
  cy.get('div').contains('🤍').click();
  cy.wait(2000);
});

// Unlike recipe on view page
Cypress.Commands.add('unlikeRecipeOnView', () => {
  cy.get('div').contains('❤️').click();
  cy.wait(2000);
});

// Favourite recipe on view page
Cypress.Commands.add('favouriteRecipeOnView', () => {
  cy.get('div').contains('☆').click();
  cy.wait(2000);
});

// Unfavourite recipe on view page
Cypress.Commands.add('unfavouriteRecipeOnView', () => {
  cy.get('div').contains('★').click();
  cy.wait(2000);
});

// Post comment on recipe
Cypress.Commands.add('postComment', (commentText: string) => {
  cy.get('input[placeholder="Write a comment..."]').type(commentText);
  cy.contains('button', 'Post').click();
  cy.wait(2000);
});

// Validate recipe view page structure
Cypress.Commands.add('validateRecipeViewPage', () => {
  cy.get('h1').should('exist').and('not.be.empty');
  cy.contains('Ingredients').should('exist');
  cy.contains('Recipe').should('exist');
  cy.get('input[placeholder="Write a comment..."]').should('exist');
  cy.contains('button', 'Post').should('exist');
});

// Mock recipe API with custom data
Cypress.Commands.add('mockRecipeData', (recipeData: any) => {
  cy.intercept('GET', '/api/recipe*', {
    statusCode: 200,
    body: recipeData,
  }).as('getRecipe');
});

// Mock like/unlike API
Cypress.Commands.add('mockLikeAPI', (liked: boolean, likeCount: number) => {
  cy.intercept('PATCH', `/api/recipe*action=${liked ? 'like' : 'unlike'}*`, {
    statusCode: 200,
    body: {
      likes: likeCount,
      likedByUser: liked,
    },
  }).as(liked ? 'likeRecipe' : 'unlikeRecipe');
});

// Mock favourite/unfavourite API
Cypress.Commands.add('mockFavouriteAPI', (favourited: boolean) => {
  cy.intercept(
    'PATCH',
    `/api/recipe*action=${favourited ? 'favourite' : 'unfavourite'}*`,
    {
      statusCode: 200,
      body: {
        favouritedByUser: favourited,
      },
    },
  ).as(favourited ? 'favouriteRecipe' : 'unfavouriteRecipe');
});

// Mock comment API
Cypress.Commands.add('mockCommentAPI', (comments: any[]) => {
  cy.intercept('PUT', `/api/recipe*`, {
    statusCode: 200,
    body: { comments },
  }).as('postComment');
});

// Visit recipe edit page
Cypress.Commands.add(
  'visitRecipeEditPage',
  (recipeId: string, username = 'testuser') => {
    // Mock authenticated session
    cy.intercept('GET', '/api/auth/session', {
      statusCode: 200,
      body: {
        user: { username, email: `${username}@example.com` },
        expires: '2099-01-01T00:00:00.000Z',
      },
    }).as('session');

    // Mock recipe with matching author
    cy.intercept('GET', '/api/recipe*', (req) => {
      req.reply((res) => {
        if (res.body) {
          const data = Array.isArray(res.body) ? res.body[0] : res.body;
          data.authorUsername = username;
          data.ingredients = data.ingredients || [];
          data.steps = data.steps || [];
          res.body = data;
        }
        res.send();
      });
    }).as('getRecipe');

    cy.visit(`/recipe/${recipeId}/edit`);
    cy.wait('@getRecipe');
  },
);

// Add ingredient on edit page
Cypress.Commands.add(
  'addIngredient',
  (amount: string, unit: string, name: string) => {
    cy.get('input[placeholder="Qty"]').type(amount);
    cy.get('input[placeholder="Unit"]').type(unit);
    cy.get('input[placeholder="Ingredient name"]').type(name);
    cy.contains('button', '+ Add').click();
    cy.wait(500);
  },
);

// Remove ingredient by index
Cypress.Commands.add('removeIngredient', (index: number) => {
  cy.get('img[alt="delete"]').eq(index).click();
  cy.wait(500);
});

// Add recipe step
Cypress.Commands.add('addRecipeStep', (text?: string) => {
  cy.contains('button', '+ Add Step').click();
  cy.wait(500);

  if (text) {
    cy.get('textarea[placeholder="Step instructions..."]').last().type(text);
  }
});

// Remove recipe step by index
Cypress.Commands.add('removeRecipeStep', (index: number) => {
  cy.get(`button[aria-label="Delete step ${index + 1}"]`).click();
  cy.wait(500);
});

// Save recipe edits
Cypress.Commands.add('saveRecipeEdits', () => {
  cy.intercept('PUT', '/api/recipe*', {
    statusCode: 200,
    body: {},
  }).as('saveRecipe');

  cy.contains('button', 'Save Changes').click();
  cy.wait('@saveRecipe');
  cy.wait(2000);
});

// Update recipe description
Cypress.Commands.add('updateDescription', (description: string) => {
  cy.get('textarea[placeholder="Write a short description..."]')
    .clear()
    .type(description);
});

// Update recipe metadata
Cypress.Commands.add(
  'updateRecipeMetadata',
  (time?: string, cost?: string, difficulty?: string) => {
    if (time) {
      cy.get('input[placeholder="e.g. 20 minutes"]').clear().type(time);
    }
    if (cost) {
      cy.get('input[placeholder="e.g. £24.00"]').clear().type(cost);
    }
    if (difficulty) {
      cy.get('select').select(difficulty);
    }
  },
);

// Mock recipe edit authorization
Cypress.Commands.add(
  'mockRecipeEditAuth',
  (recipeId: string, authorized: boolean, username = 'testuser') => {
    cy.intercept('GET', '/api/auth/session', {
      statusCode: 200,
      body: {
        user: { username, email: `${username}@example.com` },
        expires: '2099-01-01T00:00:00.000Z',
      },
    }).as('session');

    cy.intercept('GET', '/api/recipe*', (req) => {
      req.reply((res) => {
        if (res.body) {
          const data = Array.isArray(res.body) ? res.body[0] : res.body;
          data.authorUsername = authorized ? username : 'differentuser';
          data.ingredients = data.ingredients || [];
          data.steps = data.steps || [];
          res.body = data;
        }
        res.send();
      });
    }).as('getRecipe');
  },
);

// Visit recipe add page with authentication
Cypress.Commands.add('visitRecipeAddPage', (username = 'testuser') => {
  cy.intercept('GET', '/api/auth/session', {
    statusCode: 200,
    body: {
      user: { username, email: `${username}@example.com` },
      expires: '2099-01-01T00:00:00.000Z',
    },
  }).as('session');

  cy.visit('/recipe/add');
});

// Create complete recipe
Cypress.Commands.add(
  'createRecipe',
  (recipeData: {
    title: string;
    description?: string;
    timeEstimate?: string;
    cost?: string;
    difficulty?: string;
    ingredients?: Array<{ amount: string; unit: string; name: string }>;
    steps?: string[];
  }) => {
    // Fill in title
    cy.get('input[placeholder="Recipe title"]').type(recipeData.title);

    // Fill in optional fields
    if (recipeData.description) {
      cy.get('textarea[placeholder="Write a short description..."]').type(
        recipeData.description,
      );
    }
    if (recipeData.timeEstimate) {
      cy.get('input[placeholder="e.g. 20 minutes"]').type(
        recipeData.timeEstimate,
      );
    }
    if (recipeData.cost) {
      cy.get('input[placeholder="e.g. £24.00"]').type(recipeData.cost);
    }
    if (recipeData.difficulty) {
      cy.get('select').select(recipeData.difficulty);
    }

    // Add ingredients
    if (recipeData.ingredients) {
      recipeData.ingredients.forEach((ing) => {
        cy.addIngredient(ing.amount, ing.unit, ing.name);
      });
    }

    // Add steps
    if (recipeData.steps && recipeData.steps.length > 0) {
      cy.get('textarea[placeholder="Step instructions..."]')
        .first()
        .type(recipeData.steps[0]);

      recipeData.steps.slice(1).forEach((step) => {
        cy.addRecipeStep(step);
      });
    }
  },
);

// Save new recipe
Cypress.Commands.add(
  'saveNewRecipe',
  (recipeId = '507f1f77bcf86cd799439011') => {
    cy.intercept('POST', '/api/recipe', {
      statusCode: 200,
      body: { _id: recipeId },
    }).as('saveRecipe');

    cy.contains('button', 'Save Changes').click();
    cy.wait('@saveRecipe');
    cy.wait(2000);
  },
);

// Tab navigation command
Cypress.Commands.add('tab', { prevSubject: 'optional' }, (subject) => {
  return cy.wrap(subject).trigger('keydown', { key: 'Tab' });
});

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Login with username and password
       * @example cy.login('testuser', 'password123')
       */
      login(username: string, password: string): Chainable<void>;

      /**
       * Reset the database using npm run populate
       * @example cy.resetDatabase()
       */
      resetDatabase(): Chainable<void>;

      /**
       * Visit the search page and wait for recipes to load
       * @example cy.visitSearchPage()
       */
      visitSearchPage(): Chainable<void>;

      /**
       * Search for recipes with a search term
       * @example cy.searchRecipes('pasta')
       */
      searchRecipes(searchTerm: string): Chainable<void>;

      /**
       * Filter recipes by difficulty level
       * @example cy.filterByDifficulty('Easy')
       */
      filterByDifficulty(
        difficulty: 'Easy' | 'Moderate' | 'Hard' | '',
      ): Chainable<void>;

      /**
       * Filter recipes by cost range
       * @example cy.filterByCost('10-30')
       */
      filterByCost(
        costRange: '5-10' | '10-30' | '30-50' | '60+' | '',
      ): Chainable<void>;

      /**
       * Filter recipes by time range
       * @example cy.filterByTime('10-30')
       */
      filterByTime(
        timeRange: '5-10' | '10-30' | '30-60' | '60+' | '',
      ): Chainable<void>;

      /**
       * Sort recipes by field
       * @example cy.sortBy('likes')
       */
      sortBy(
        sortField:
          | 'createdAt'
          | 'likes'
          | 'title'
          | 'estimatedIngredientCost'
          | 'timeEstimate',
      ): Chainable<void>;

      /**
       * Toggle sort order between ascending and descending
       * @example cy.toggleSortOrder()
       */
      toggleSortOrder(): Chainable<void>;

      /**
       * Check if recipes exist or "No recipes found" is shown
       * @example cy.checkRecipeResults()
       */
      checkRecipeResults(): Chainable<string>;

      /**
       * Validate that a recipe card has all required elements
       * @example cy.validateRecipeCard()
       */
      validateRecipeCard(): Chainable<void>;

      /**
       * Get the cost value from a recipe card element
       * @example cy.get('article').first().getRecipeCost()
       */
      getRecipeCost(): Chainable<number>;

      /**
       * Get the time value from a recipe card element
       * @example cy.get('article').first().getRecipeTime()
       */
      getRecipeTime(): Chainable<number>;

      /**
       * Get the difficulty value from a recipe card element
       * @example cy.get('article').first().getRecipeDifficulty()
       */
      getRecipeDifficulty(): Chainable<string>;

      /**
       * Like the first recipe
       * @example cy.likeRecipe()
       */
      likeRecipe(): Chainable<void>;

      /**
       * Favourite the first recipe
       * @example cy.favouriteRecipe()
       */
      favouriteRecipe(): Chainable<void>;

      /**
       * Clear all search and filter selections
       * @example cy.clearAllFilters()
       */
      clearAllFilters(): Chainable<void>;

      /**
       * Intercept recipe API calls with custom response
       * @example cy.interceptRecipes([])
       */
      interceptRecipes(response: any, statusCode?: number): Chainable<void>;

      /**
       * Intercept recipe API calls with delay
       * @example cy.interceptRecipesWithDelay(1000)
       */
      interceptRecipesWithDelay(delay: number): Chainable<void>;

      /**
       * Visit recipe page by ID and wait for load
       * @example cy.visitRecipePage('recipe123')
       */
      visitRecipePage(recipeId: string): Chainable<void>;

      /**
       * Get the first recipe ID from search page
       * @example cy.getFirstRecipeId().then(id => ...)
       */
      getFirstRecipeId(): Chainable<string>;

      /**
       * Mock authenticated session with optional unit preference
       * @example cy.mockAuthSession('testuser', 'metric')
       */
      mockAuthSession(
        username?: string,
        preferredUnits?: 'metric' | 'imperial',
      ): Chainable<void>;

      /**
       * Like recipe on view page
       * @example cy.likeRecipeOnView()
       */
      likeRecipeOnView(): Chainable<void>;

      /**
       * Unlike recipe on view page
       * @example cy.unlikeRecipeOnView()
       */
      unlikeRecipeOnView(): Chainable<void>;

      /**
       * Favourite recipe on view page
       * @example cy.favouriteRecipeOnView()
       */
      favouriteRecipeOnView(): Chainable<void>;

      /**
       * Unfavourite recipe on view page
       * @example cy.unfavouriteRecipeOnView()
       */
      unfavouriteRecipeOnView(): Chainable<void>;

      /**
       * Post a comment on recipe
       * @example cy.postComment('Great recipe!')
       */
      postComment(commentText: string): Chainable<void>;

      /**
       * Validate recipe view page has all required elements
       * @example cy.validateRecipeViewPage()
       */
      validateRecipeViewPage(): Chainable<void>;

      /**
       * Mock recipe API with custom data
       * @example cy.mockRecipeData({ title: 'Test Recipe', ... })
       */
      mockRecipeData(recipeData: any): Chainable<void>;

      /**
       * Mock like/unlike API response
       * @example cy.mockLikeAPI(true, 5)
       */
      mockLikeAPI(liked: boolean, likeCount: number): Chainable<void>;

      /**
       * Mock favourite/unfavourite API response
       * @example cy.mockFavouriteAPI(true)
       */
      mockFavouriteAPI(favourited: boolean): Chainable<void>;

      /**
       * Mock comment API response
       * @example cy.mockCommentAPI([{ username: 'user1', text: 'Great!' }])
       */
      mockCommentAPI(comments: any[]): Chainable<void>;

      /**
       * Visit recipe edit page with authentication
       * @example cy.visitRecipeEditPage('recipe123', 'testuser')
       */
      visitRecipeEditPage(recipeId: string, username?: string): Chainable<void>;

      /**
       * Add ingredient on edit page
       * @example cy.addIngredient('1', 'cup', 'Sugar')
       */
      addIngredient(
        amount: string,
        unit: string,
        name: string,
      ): Chainable<void>;

      /**
       * Remove ingredient by index
       * @example cy.removeIngredient(0)
       */
      removeIngredient(index: number): Chainable<void>;

      /**
       * Add recipe step with optional text
       * @example cy.addRecipeStep('Mix ingredients')
       */
      addRecipeStep(text?: string): Chainable<void>;

      /**
       * Remove recipe step by index
       * @example cy.removeRecipeStep(0)
       */
      removeRecipeStep(index: number): Chainable<void>;

      /**
       * Save recipe edits and wait for completion
       * @example cy.saveRecipeEdits()
       */
      saveRecipeEdits(): Chainable<void>;

      /**
       * Update recipe description
       * @example cy.updateDescription('New description')
       */
      updateDescription(description: string): Chainable<void>;

      /**
       * Update recipe metadata (time, cost, difficulty)
       * @example cy.updateRecipeMetadata('30', '15.99', 'Easy')
       */
      updateRecipeMetadata(
        time?: string,
        cost?: string,
        difficulty?: string,
      ): Chainable<void>;

      /**
       * Mock recipe edit authorization
       * @example cy.mockRecipeEditAuth('recipe123', true, 'testuser')
       */
      mockRecipeEditAuth(
        recipeId: string,
        authorized: boolean,
        username?: string,
      ): Chainable<void>;

      /**
       * Visit recipe add page with authentication
       * @example cy.visitRecipeAddPage('testuser')
       */
      visitRecipeAddPage(username?: string): Chainable<void>;

      /**
       * Create complete recipe with all fields
       * @example cy.createRecipe({ title: 'Test', ingredients: [...], steps: [...] })
       */
      createRecipe(recipeData: {
        title: string;
        description?: string;
        timeEstimate?: string;
        cost?: string;
        difficulty?: string;
        ingredients?: Array<{ amount: string; unit: string; name: string }>;
        steps?: string[];
      }): Chainable<void>;

      /**
       * Save new recipe and wait for redirect
       * @example cy.saveNewRecipe('recipe123')
       */
      saveNewRecipe(recipeId?: string): Chainable<void>;

      /**
       * Tab to next focusable element
       * @example cy.get('body').tab()
       */
      tab(): Chainable<Element>;
    }
  }
}

export {};
