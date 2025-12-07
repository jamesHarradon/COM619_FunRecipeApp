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

describe('Register Page', () => {
  beforeEach(() => {
    cy.visit('/register');
  });

  it('should show an error if passwords do not match', () => {
    cy.get('#username').type('newuser');
    cy.get('#password').type('pass1');
    cy.get('#confirm-password').type('pass2');
    cy.get('button[type="submit"]').click();

    cy.contains('Passwords do not match').should('be.visible');
  });

  it('should show an error if backend returns 400/500', () => {
    cy.intercept('POST', '/api/user', {
      statusCode: 500,
      body: {},
    }).as('registerRequest');

    cy.get('#username').type('newuser');
    cy.get('#password').type('pass');
    cy.get('#confirm-password').type('pass');
    cy.get('button[type="submit"]').click();

    cy.wait('@registerRequest');
    cy.contains('Failed to register').should('be.visible');
  });

  it('should redirect to login on success', () => {
    cy.intercept('POST', '/api/user', {
      statusCode: 200,
      body: { ok: true },
    }).as('registerRequest');

    cy.get('#username').type('newuser');
    cy.get('#password').type('pass123');
    cy.get('#confirm-password').type('pass123');
    cy.get('button[type="submit"]').click();

    cy.wait('@registerRequest');
    cy.url().should('include', '/login');
  });

  it('should navigate back with the arrow button', () => {
    cy.get('button').first().click();
    cy.url().should('not.include', '/register'); // basic check
  });
});
