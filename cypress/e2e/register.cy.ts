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
