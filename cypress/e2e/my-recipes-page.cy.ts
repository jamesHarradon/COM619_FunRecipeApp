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

describe('My Recipes Page - Logged in', () => {
  const recipes = [
    {
      _id: 'r1',
      title: 'Pasta',
      isPublic: false,
      imagesData: [],
    },
    {
      _id: 'r2',
      title: 'Chocolate Cake',
      isPublic: true,
      imagesData: [],
    },
  ];

  beforeEach(() => {
    cy.intercept('GET', '/api/auth/session', {
      statusCode: 200,
      body: {
        user: { username: 'john_doe' },
        expires: '2099-01-01',
      },
    }).as('session');

    cy.intercept('GET', '/api/user**', {
      statusCode: 200,
      body: { username: 'john_doe' },
    }).as('fetchUser');

    cy.intercept('GET', '/api/recipe**', {
      statusCode: 200,
      body: recipes,
    }).as('fetchRecipes');

    cy.visit('/my-recipes');

    cy.wait('@session');
    cy.wait('@fetchUser');
    cy.wait('@fetchRecipes');
  });

  it('renders my recipes list', () => {
    cy.contains('Pasta').should('exist');
    cy.contains('Chocolate Cake').should('exist');
  });

  it('filters recipes via search', () => {
    cy.get("input[type='text']").type('pasta');
    cy.contains('Pasta').should('exist');
    cy.contains('Chocolate Cake').should('not.exist');
  });

  it('deletes a recipe', () => {
    cy.intercept('DELETE', `/api/recipe?id=r1&username=john_doe`, {
      statusCode: 200,
    }).as('deleteRecipe');

    cy.contains('Pasta')
      .closest('li')
      .find('button')
      .contains('Delete')
      .click();

    cy.wait('@deleteRecipe');
    cy.contains('Pasta').should('not.exist');
  });

  it('toggles visibility to public', () => {
    cy.intercept('PATCH', `/api/recipe?id=r1&username=john_doe&action=public`, {
      statusCode: 200,
    }).as('visibilityPublic');

    cy.intercept('GET', '/api/recipe**', {
      statusCode: 200,
      body: [{ ...recipes[0], isPublic: true }, recipes[1]],
    }).as('fetchUpdated');

    cy.contains('Pasta')
      .closest('li')
      .within(() => {
        cy.contains('button', 'Private').click();
      });

    cy.wait('@visibilityPublic');
    cy.wait('@fetchUpdated');

    cy.contains('Pasta').closest('li').contains('Public').should('exist');
  });

  it('toggles visibility back to private', () => {
    cy.intercept(
      'PATCH',
      `/api/recipe?id=r2&username=john_doe&action=private`,
      { statusCode: 200 },
    ).as('visibilityPrivate');

    cy.intercept('GET', '/api/recipe**', {
      statusCode: 200,
      body: [recipes[0], { ...recipes[1], isPublic: false }],
    }).as('fetchUpdated');

    cy.contains('Chocolate Cake')
      .closest('li')
      .within(() => {
        cy.contains('button', 'Public').click();
      });

    cy.wait('@visibilityPrivate');
    cy.wait('@fetchUpdated');

    cy.contains('Chocolate Cake')
      .closest('li')
      .contains('Private')
      .should('exist');
  });

  it('navigates to edit page', () => {
    cy.contains('Pasta').closest('li').find('a').contains('Edit').click();

    cy.url().should('include', '/recipe/r1/edit');
  });

  it('presses add new recipe', () => {
    cy.contains('Add New Recipe')
      .should('exist')
      .and('have.attr', 'href', '/recipe/add');
  });
});

describe('My Recipe Page - Logged Out', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/auth/session', {
      statusCode: 200,
      body: null,
    });
    cy.visit('/my-recipes');
  });

  it('shows login prompt', () => {
    cy.contains('Log in to add/view your recipes.').should('exist');
    cy.contains('Click here to go to the login page').should('exist');
  });

  it('login link navigates to /login', () => {
    cy.contains('Click here to go to the login page').click();
    cy.url().should('include', '/login');
  });
});
