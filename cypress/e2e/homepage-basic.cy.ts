/// <reference types="cypress" />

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

  it('should display the hero image', () => {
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

  it('should navigate to login page when button is clicked', () => {
    cy.get('#find-out-more').click();
    cy.url().should('include', '/login');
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
