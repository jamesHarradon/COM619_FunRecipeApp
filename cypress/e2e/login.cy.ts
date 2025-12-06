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
