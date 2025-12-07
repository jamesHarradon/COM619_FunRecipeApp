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

describe('Login Page', () => {
  beforeEach(() => {
    cy.visit('/login');
  });

  it('should redirect on successful login', () => {
    cy.intercept('POST', '/api/auth/callback/credentials', {
      statusCode: 200,
      body: {
        ok: true,
        error: null,
        status: 200,
        url: 'http://localhost:3000/my-recipes',
      },
    }).as('loginRequest');

    cy.get('#username').type('correct');
    cy.get('#password').type('secret');
    cy.get('button[type="submit"]').click();

    cy.wait('@loginRequest');

    cy.url().should('include', '/my-recipes');
  });

  it('should navigate to register page', () => {
    cy.contains('Create').click();
    cy.url().should('include', '/register');
  });

  it('should go back home as guest', () => {
    cy.contains('Continue as Guest').click();
    cy.url().should('include', '/');
  });
});
