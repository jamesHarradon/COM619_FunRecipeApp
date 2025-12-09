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

describe('Favourites Page', () => {
  const mockUser = {
    username: 'testuser',
    favorites: ['recipe1', 'recipe2'],
    likes: ['recipe1'],
  };

  const mockRecipes = {
    recipe1: {
      _id: 'recipe1',
      title: 'Pasta Carbonara',
      likes: 10,
      imagesData: [],
    },
    recipe2: {
      _id: 'recipe2',
      title: 'Chicken Curry',
      likes: 4,
      imagesData: [
        {
          contentType: 'image/png',
          data: 'iVBORw0KGgoAAAANSUhEUgAAAAUA', // small fake base64
        },
      ],
    },
  };

  beforeEach(() => {
    // Mock /api/user
    cy.intercept('GET', '/api/user?username=testuser', {
      statusCode: 200,
      body: mockUser,
    }).as('fetchUser');

    // Mock recipe fetches
    cy.intercept('GET', '/api/recipe?id=recipe1', {
      statusCode: 200,
      body: mockRecipes.recipe1,
    }).as('fetchRecipe1');

    cy.intercept('GET', '/api/recipe?id=recipe2', {
      statusCode: 200,
      body: mockRecipes.recipe2,
    }).as('fetchRecipe2');

    // Mock NextAuth session
    cy.intercept('/api/auth/session', {
      statusCode: 200,
      body: {
        user: { username: 'testuser' },
        expires: '2099-12-31T23:59:59Z',
      },
    });

    cy.visit('/favourites');
  });

  it('shows loading state first', () => {
    cy.contains('Fetching favourites...');
  });

  it('renders the favourites list once loaded', () => {
    cy.wait('@fetchUser');
    cy.wait('@fetchRecipe1');
    cy.wait('@fetchRecipe2');

    cy.contains('Pasta Carbonara').should('exist');
    cy.contains('Chicken Curry').should('exist');
  });

  it('uses a placeholder image when no image exists', () => {
    cy.wait('@fetchUser');
    cy.wait('@fetchRecipe1');

    // The first recipe has no imagesData, so should render placeholder
    // Select the item by title then find the image within that list item
    cy.contains('Pasta Carbonara')
      .closest('li')
      .find('img')
      .should('have.attr', 'src')
      .and('include', 'recipe_placeholder.svg');
  });

  it('filters recipes via search bar', () => {
    cy.wait('@fetchUser');

    cy.get('input[type="text"]').type('pasta');

    cy.contains('Pasta Carbonara').should('exist');
    cy.contains('Chicken Curry').should('not.exist');
  });

  it('shows empty message if search result is 0', () => {
    cy.wait('@fetchUser');

    cy.get('input[type="text"]').type('zzz');

    cy.contains('No recipes found matching your search.').should('exist');
  });

  it('allows liking and unliking a recipe', () => {
    // Mock recipe already liked
    cy.intercept('GET', '/api/recipe?id=recipe1', {
      statusCode: 200,
      body: {
        _id: 'recipe1',
        title: 'Pasta Carbonara',
        likes: 10,
        likedByUser: true, // already liked
        favouritedByUser: true,
        imagesData: [],
      },
    }).as('fetchRecipe1');

    // Mock second recipe
    cy.intercept('GET', '/api/recipe?id=recipe2', {
      statusCode: 200,
      body: {
        _id: 'recipe2',
        title: 'Chicken Curry',
        likes: 5,
        likedByUser: false,
        favouritedByUser: true,
        imagesData: [],
      },
    }).as('fetchRecipe2');

    // Mock user favourites
    cy.intercept('GET', '/api/user?username=testuser', {
      statusCode: 200,
      body: {
        favorites: ['recipe1', 'recipe2'],
        likes: ['recipe1'], // user has liked recipe1
      },
    }).as('fetchUser');

    cy.wait('@fetchUser');
    cy.wait('@fetchRecipe1');
    cy.wait('@fetchRecipe2');

    // Mock UNLIKE action
    cy.intercept('PATCH', '**/api/recipe?id=recipe1*&action=unlike', {
      statusCode: 200,
      body: { likes: 9, likedByUser: false },
    }).as('unlikeRecipe1');

    cy.contains('Pasta Carbonara')
      .closest('li')
      .find('button[title="Unlike"]') // because already liked
      .click();

    cy.wait('@unlikeRecipe1');

    cy.contains('9'); // likes count updated
  });

  it('removes a recipe from favourites and updates the UI correctly', () => {
    // Mock initial user WITH recipe1 in favourites
    cy.intercept('GET', '/api/recipe?id=recipe1', {
      statusCode: 200,
      body: {
        _id: 'recipe1',
        title: 'Pasta Carbonara',
        likes: 10,
        likedByUser: false,
        favouritedByUser: true,
        imagesData: [],
      },
    }).as('fetchRecipe1');

    // Mock user favourites
    cy.intercept('GET', '/api/user?username=testuser', {
      statusCode: 200,
      body: {
        favorites: ['recipe1'], // user has favourited recipe1
        likes: [],
      },
    }).as('fetchUser');

    cy.wait('@fetchUser');
    cy.wait('@fetchRecipe1'); // recipe1 details loaded

    // Confirm the recipe is visible in favourites
    cy.contains('Pasta Carbonara').should('exist');

    // Mock UNFAVOURITE action
    cy.intercept('PATCH', '/api/recipe?id=recipe1*action=unfavourite', {
      statusCode: 200,
      body: { favouritedByUser: false },
    }).as('unfavouriteRecipe1');

    // Mock user AFTER removing favourite
    cy.intercept('GET', '/api/user?username=testuser', {
      statusCode: 200,
      body: {
        username: 'testuser',
        favourites: [], // now empty
        likes: [],
      },
    }).as('fetchUserAfterUnfavourite');

    // Click REMOVE FROM FAVOURITES
    cy.contains('Pasta Carbonara')
      .closest('li')
      .find('button[title="Remove from favourites"]')
      .click();

    cy.wait('@unfavouriteRecipe1');
    cy.wait('@fetchUserAfterUnfavourite');

    // Confirm it has been removed
    cy.contains('Pasta Carbonara').should('not.exist');

    cy.contains('Your favourites list is currently empty.').should('exist');
  });

  it('user without account tries to access favourites page', () => {
    // Mock NextAuth session as logged out
    cy.intercept('GET', '/api/auth/session', {
      statusCode: 200,
      body: null,
    }).as('mockLoggedOutSession');

    // Visit the favourites page
    cy.visit('/favourites');

    cy.wait('@mockLoggedOutSession');

    // Expect the page to show the login-required message
    cy.contains('Please Login or Create an account to add favourites').should(
      'exist',
    );
  });
});
