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
