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
