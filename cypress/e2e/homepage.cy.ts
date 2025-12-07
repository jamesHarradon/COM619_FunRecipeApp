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

describe('Homepage', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  describe('Homepage - Basic Tests', () => {
    beforeEach(() => {
      cy.visit('/');
    });

    it('should load the homepage successfully', () => {
      cy.get('h1').should('contain.text', 'Fun Recipes');
      cy.get('h2').should('contain.text', 'Welcome');
      cy.get('button').should('contain.text', 'Find out more');
    });

    it('should display the welcome message with correct styling', () => {
      cy.get('h2')
        .should('contain.text', 'Welcome')
        .should('have.class', 'text-green-600')
        .should('have.class', 'font-[family-name:var(--font-lobster)]');
    });

    it('should display the main heading with correct text', () => {
      cy.get('h1')
        .should('contain.text', 'Fun Recipes')
        .should('contain.text', 'for everyone, anytime');
    });

    it('should display the pizza image', () => {
      cy.get('img[alt="Sliced pizza on a board"]')
        .should('be.visible')
        .should('have.attr', 'src');
    });

    it('should have a working "Find out more" button', () => {
      cy.get('button')
        .should('be.visible')
        .should('contain.text', 'Find out more')
        .should('have.class', 'bg-green-600');
    });

    it('should have proper responsive layout classes', () => {
      cy.get('section').should('have.class', 'grid');
      cy.get('section').should('have.class', 'md:grid-cols-2');
    });

    it('should display correctly on mobile viewport', () => {
      cy.viewport(375, 667);

      cy.get('h1').should('be.visible');
      cy.get('h2').should('be.visible');
      cy.get('button').should('be.visible');
      cy.get('img').should('be.visible');
    });

    it('should display correctly on tablet viewport', () => {
      cy.viewport(768, 1024);

      cy.get('h1').should('be.visible');
      cy.get('button').should('be.visible');
    });

    it('should have proper button focus styles', () => {
      cy.get('#find-out-more')
        .focus()
        .should('have.focus')
        .should('have.class', 'focus:ring-2')
        .should('have.class', 'focus:ring-green-600');
    });

    it('should have accessible image alt text', () => {
      cy.get('img').should('have.attr', 'alt', 'Sliced pizza on a board');
    });

    it('should have proper button icon with aria-hidden', () => {
      cy.get('button svg').should('have.attr', 'aria-hidden', 'true');
    });

    it('should maintain layout structure', () => {
      cy.get('main').should('exist');
      cy.get('section > div').should('have.length', 2);
    });
  });

  describe('Layout and Visual Elements', () => {
    it('should have correct page layout structure', () => {
      // Check main container
      cy.get('main').should('exist');

      // Check two-column grid layout
      cy.get('section').should('have.class', 'grid');
      cy.get('section').should('have.class', 'md:grid-cols-2');

      // Check left and right panels exist
      cy.get('section > div').should('have.length', 2);
    });

    it('should have proper responsive design classes', () => {
      // Check responsive text sizing
      cy.get('h1').should('have.class', 'text-4xl');
      cy.get('h1').should('have.class', 'sm:text-7xl');

      // Check responsive padding
      cy.get('section > div').first().should('have.class', 'px-8');
      cy.get('section > div').first().should('have.class', 'sm:px-12');
    });
  });

  describe('Find Out More Button', () => {
    it('should display the "Find out more" button with correct styling', () => {
      cy.get('button').should('contain.text', 'Find out more');
      cy.get('button').should('have.class', 'bg-green-600');
      cy.get('button').should('have.class', 'hover:bg-green-700');
      cy.get('button').should('be.visible');
    });

    it('should have an arrow icon in the button', () => {
      cy.get('button svg').should('exist');
      cy.get('button svg').should('have.attr', 'aria-hidden', 'true');
      cy.get('button svg path').should('have.attr', 'fill-rule', 'evenodd');
    });

    it('should navigate to login page when clicked', () => {
      cy.get('#find-out-more').click();
      cy.url().should('include', '/login');
    });

    it('should have proper button accessibility attributes', () => {
      cy.get('button')
        .should('have.class', 'focus:outline-none')
        .should('have.class', 'focus:ring-2')
        .should('have.class', 'focus:ring-green-600');
    });
  });

  describe('Styling and Theme', () => {
    it('should use the Lobster font for the welcome text', () => {
      cy.get('h2').should(
        'have.class',
        'font-[family-name:var(--font-lobster)]',
      );
    });

    it('should have proper color scheme', () => {
      // Check green accent color usage
      cy.get('h2').should('have.class', 'text-green-600');
      cy.get('button').should('have.class', 'bg-green-600');
    });
  });

  describe('Page Performance and Loading', () => {
    it('should load the page without errors', () => {
      cy.url().should('eq', Cypress.config().baseUrl + '/');
      cy.get('body').should('be.visible');
    });
  });

  describe('Viewport Responsiveness', () => {
    it('should display correctly on mobile devices', () => {
      cy.viewport(375, 667); // iPhone SE

      cy.get('h1').should('be.visible');
      cy.get('h2').should('be.visible');
      cy.get('button').should('be.visible');
      cy.get('img').should('be.visible');
    });

    it('should display correctly on tablet devices', () => {
      cy.viewport(768, 1024); // iPad

      cy.get('section').should('have.class', 'md:grid-cols-2');
      cy.get('h1').should('be.visible');
      cy.get('button').should('be.visible');
    });

    it('should display correctly on desktop devices', () => {
      cy.viewport(1280, 720); // Desktop

      cy.get('section').should('have.class', 'md:grid-cols-2');
      cy.get('h1').should('be.visible');
      cy.get('button').should('be.visible');
    });
  });

  describe('User Interactions', () => {
    it('should handle button click multiple times without errors', () => {
      // Click button multiple times to ensure no JS errors
      cy.get('#find-out-more').click();
      cy.url().should('include', '/login');

      // Go back and click again
      cy.go('back');
      cy.get('#find-out-more').click();
      cy.url().should('include', '/login');
    });
  });

  describe('SEO and Accessibility', () => {
    it('should have proper image alt text', () => {
      cy.get('img').should('have.attr', 'alt', 'Sliced pizza on a board');
    });

    it('should have proper heading hierarchy', () => {
      // h2 should come before h1 in this design (welcome before main title)
      cy.get('h2').should('exist');
      cy.get('h1').should('exist');
    });

    it('should have proper button text for screen readers', () => {
      cy.get('button').should('contain.text', 'Find out more');
      // SVG should have aria-hidden
      cy.get('button svg').should('have.attr', 'aria-hidden', 'true');
    });

    it('should have proper focus management', () => {
      cy.get('#find-out-more').focus().should('have.focus');
    });
  });

  describe('Navigation', () => {
    it('should navigate properly from homepage to login', () => {
      // Start at homepage
      cy.url().should('eq', Cypress.config().baseUrl + '/');

      // Click the button
      cy.get('#find-out-more').click();
      cy.wait(500);

      // Should be at login page
      cy.url().should('include', '/login');

      // Should have login form elements
      cy.get('input[id="username"]').should('exist');
      cy.get('input[id="password"]').should('exist');
    });

    it('should maintain state when navigating back', () => {
      // Go to login
      cy.get('#find-out-more').click();
      cy.url().should('include', '/login');

      // Go back
      cy.go('back');

      // Should be back at homepage with all elements present
      cy.get('h1').should('contain.text', 'Fun Recipes');
      cy.get('button').should('contain.text', 'Find out more');
      cy.get('img[alt="Sliced pizza on a board"]').should('be.visible');
    });
  });

  describe('Error Handling', () => {
    it('should handle missing image gracefully', () => {
      // Intercept image request and make it fail
      cy.intercept('GET', '/images/pizza.jpg', { statusCode: 404 });

      cy.visit('/');

      // Page should still load other content
      cy.get('h1').should('be.visible');
      cy.get('button').should('be.visible');
    });
  });
});
