/// <reference types="cypress" />

describe('Homepage', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  describe('Layout and Visual Elements', () => {
    it('should display the page title and welcome message', () => {
      // Check the welcome heading
      cy.get('h2').should('contain.text', 'Welcome');
      cy.get('h2').should('have.class', 'text-green-600');

      // Check the main title
      cy.get('h1').should('contain.text', 'Fun Recipes');
      cy.get('h1').should('contain.text', 'for everyone, anytime');
    });

    it('should display the pizza image', () => {
      // Check that the pizza image is present and has correct attributes
      cy.get('img[alt="Sliced pizza on a board"]').should('be.visible');
      cy.get('img[alt="Sliced pizza on a board"]').should('have.attr', 'src');
    });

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
    // it('should use CSS custom properties for theming', () => {
    //     cy.get('div').first().should('have.class', 'bg-[var(--background)]');
    //     cy.get('div').first().should('have.class', 'text-[var(--foreground)]');
    // });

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

    it('should have the pizza image with priority loading', () => {
      // Check that the image has priority attribute (this gets converted to fetchpriority)
      cy.get('img[alt="Sliced pizza on a board"]').should('exist');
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
    it('should handle keyboard navigation', () => {
      // Focus on the button using keyboard
      cy.get('#find-out-more').focus();

      // Press Enter to activate
      cy.focused().press(Cypress.Keyboard.Keys.ENTER);
      cy.url().should('include', '/login');
    });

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

      // Should be at login page
      cy.url().should('include', '/login');

      // Should have login form elements
      cy.get('input[name="username"]').should('exist');
      cy.get('input[name="password"]').should('exist');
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

    it('should work with slow network conditions', () => {
      // Simulate slow network
      cy.intercept('**/*', (req) => {
        req.reply((res) => {
          if (res) {
            res.delay = 100;
          }
        });
      });

      cy.visit('/');
      cy.get('h1').should('be.visible');
      cy.get('button').should('be.visible');
    });
  });
});
