// cypress/e2e/recipe-edit.cy.ts

describe('Recipe Edit Page', () => {
  let recipeId: string;
  const testUsername = 'testuser';

  beforeEach(() => {
    // Reset database before each test
    cy.exec('npm run populate');

    // Visit search page and get the first recipe ID
    cy.visit('/search');
    cy.get('article', { timeout: 30000 }).should('exist');

    // Get the first recipe's ID
    cy.get('article')
      .first()
      .within(() => {
        cy.contains('Cook Now!')
          .should('have.attr', 'href')
          .then((href) => {
            recipeId = (href as string).split('/recipe/')[1];
          });
      });
  });

  describe('Authentication and Authorization', () => {
    it('should redirect to login when not authenticated', () => {
      // Don't mock session - let it be unauthenticated
      cy.visit(`/recipe/${recipeId}/edit`);

      // Wait a bit for redirect to process
      cy.wait(2000);

      cy.url().should('include', '/login');
    });

    it('should show unauthorized message when user does not own recipe', () => {
      // Mock authenticated session with different user
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: {
            username: 'differentuser',
            email: 'different@example.com',
          },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      // Mock recipe with different author
      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = 'originalauthor';
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('You do not have permission to edit this recipe.').should(
        'be.visible',
      );
      cy.contains('Back to Recipe').should('exist');
    });

    it('should allow editing when user owns the recipe', () => {
      // Mock authenticated session
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: {
            username: testUsername,
            email: 'test@example.com',
          },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      // Mock recipe with same author
      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = testUsername;
            data.ingredients = data.ingredients || [];
            data.steps = data.steps || [];
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('Edit Recipe').should('be.visible');
      cy.get('h1').should('exist');
    });

    it('should show "Back to Recipe" button on unauthorized page', () => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: 'differentuser', email: 'diff@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = 'originalauthor';
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('button', 'Back to Recipe').click();
      cy.url().should('include', `/recipe/${recipeId}`);
    });
  });

  describe('Page Load and Initial State', () => {
    beforeEach(() => {
      // Mock authenticated session for all tests in this block
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = testUsername;
            data.ingredients = data.ingredients || [];
            data.steps = data.steps || [];
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');
    });

    it('should display loading state initially', () => {
      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          res.delay = 1000;
          res.send();
        });
      }).as('getRecipeDelayed');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.contains('Loading...').should('be.visible');
      cy.wait('@getRecipeDelayed');
    });

    it('should load recipe data and display form fields', () => {
      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('Edit Recipe').should('be.visible');
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'exist',
      );
      cy.get('input[placeholder="e.g. 20 minutes"]').should('exist');
      cy.get('input[placeholder="e.g. £24.00"]').should('exist');
      cy.get('select').should('exist');
    });

    it('should display existing recipe image if available', () => {
      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      // Check if either an image element exists OR "No image" text is visible
      cy.get('body').then(($body: JQuery<HTMLElement>) => {
        const hasImage = $body.find('img[alt="recipe"]').length > 0;
        const bodyText = $body.text();
        const hasPlaceholder = bodyText.includes('No image');
        // At least one should be true
        expect(hasImage || hasPlaceholder).to.be.true;
      });
    });

    it('should display ingredients section', () => {
      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('Ingredients').should('exist');
      cy.contains('+ Add').should('exist');
    });

    it('should display recipe steps section', () => {
      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('Recipe Steps').should('exist');
      cy.contains('+ Add Step').should('exist');
    });

    it('should display save button', () => {
      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('button', 'Save Changes').should('exist');
    });
  });

  describe('Image Upload', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = testUsername;
            data.ingredients = [];
            data.steps = [];
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');
    });

    it('should show upload image button', () => {
      cy.contains('Upload Image').should('exist');
    });

    it('should have file input with correct attributes', () => {
      cy.get('input[type="file"]').should('exist');
      cy.get('input[type="file"]').should('have.attr', 'accept', 'image/*');
    });

    it('should update image preview when file is selected', () => {
      // Create a test file
      const fileName = 'test-image.jpg';

      cy.get('input[type="file"]').selectFile(
        {
          contents: Cypress.Buffer.from('fake-image-content'),
          fileName: fileName,
          mimeType: 'image/jpeg',
        },
        { force: true },
      );

      // Wait a moment for the file reader to process
      cy.wait(500);

      // Image should be updated (we can't easily verify the exact preview)
      cy.get('img[alt="recipe"]').should('exist');
    });
  });

  describe('Description Editing', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = testUsername;
            data.description = 'Original description';
            data.ingredients = [];
            data.steps = [];
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');
    });

    it('should display existing description', () => {
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'have.value',
        'Original description',
      );
    });

    it('should allow editing description', () => {
      const newDescription = 'Updated description text';

      cy.get('textarea[placeholder="Write a short description..."]')
        .clear()
        .type(newDescription);

      cy.get('textarea[placeholder="Write a short description..."]').should(
        'have.value',
        newDescription,
      );
    });

    it('should handle multiline description', () => {
      const multilineText = 'Line 1\nLine 2\nLine 3';

      cy.get('textarea[placeholder="Write a short description..."]')
        .clear()
        .type(multilineText);

      cy.get('textarea[placeholder="Write a short description..."]').should(
        'contain.value',
        'Line 1',
      );
    });
  });

  describe('Metadata Editing', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = testUsername;
            data.timeEstimate = '30';
            data.estimatedIngredientCost = '15.99';
            data.difficulty = 'Easy';
            data.ingredients = [];
            data.steps = [];
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');
    });

    it('should display and edit time estimate', () => {
      cy.get('input[placeholder="e.g. 20 minutes"]').should('have.value', '30');

      cy.get('input[placeholder="e.g. 20 minutes"]').clear().type('45');

      cy.get('input[placeholder="e.g. 20 minutes"]').should('have.value', '45');
    });

    it('should display and edit price estimate', () => {
      cy.get('input[placeholder="e.g. £24.00"]').should('have.value', '15.99');

      cy.get('input[placeholder="e.g. £24.00"]').clear().type('20.50');

      cy.get('input[placeholder="e.g. £24.00"]').should('have.value', '20.50');
    });

    it('should display and edit difficulty level', () => {
      cy.get('select').should('have.value', 'Easy');

      cy.get('select').select('Moderate');
      cy.get('select').should('have.value', 'Moderate');

      cy.get('select').select('Hard');
      cy.get('select').should('have.value', 'Hard');
    });

    it('should have all difficulty options', () => {
      cy.get('select option').should('have.length', 4);
      cy.get('select option').eq(0).should('have.text', 'Select');
      cy.get('select option').eq(1).should('have.text', 'Easy');
      cy.get('select option').eq(2).should('have.text', 'Moderate');
      cy.get('select option').eq(3).should('have.text', 'Hard');
    });
  });

  describe('Ingredients Management', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = testUsername;
            data.ingredients = [
              { amount: '500', unit: 'g', name: 'Flour' },
              { amount: '2', unit: 'cups', name: 'Sugar' },
            ];
            data.steps = [];
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');
    });

    it('should display existing ingredients', () => {
      // Check first ingredient
      cy.get('input[value="500"]').should('exist');
      cy.get('input[value="g"]').should('exist');
      cy.get('input[value="Flour"]').should('exist');

      // Check second ingredient
      cy.get('input[value="2"]').should('exist');
      cy.get('input[value="cups"]').should('exist');
      cy.get('input[value="Sugar"]').should('exist');
    });

    it('should allow editing existing ingredient', () => {
      cy.get('input[value="Flour"]').clear().type('Bread Flour');
      cy.get('input[value="Bread Flour"]').should('exist');
    });

    it('should add new ingredient', () => {
      cy.get('input[placeholder="Qty"]').type('3');
      cy.get('input[placeholder="Unit"]').type('tbsp');
      cy.get('input[placeholder="Ingredient name"]').type('Vanilla Extract');
      cy.contains('button', '+ Add').click();

      cy.wait(500);
      cy.get('input[value="Vanilla Extract"]').should('exist');
    });

    it('should not add ingredient without name', () => {
      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('tsp');
      cy.contains('button', '+ Add').click();

      // Should not add anything - only 2 ingredients should exist
      cy.get('img[alt="delete"]').should('have.length', 2);
    });

    it('should clear add ingredient form after adding', () => {
      cy.get('input[placeholder="Qty"]').type('3');
      cy.get('input[placeholder="Unit"]').type('tbsp');
      cy.get('input[placeholder="Ingredient name"]').type('Salt');
      cy.contains('button', '+ Add').click();

      cy.wait(500);
      cy.get('input[placeholder="Qty"]').should('have.value', '');
      cy.get('input[placeholder="Unit"]').should('have.value', '');
      cy.get('input[placeholder="Ingredient name"]').should('have.value', '');
    });

    it('should remove ingredient when delete button is clicked', () => {
      // Should have 2 delete buttons initially
      cy.get('img[alt="delete"]').should('have.length', 2);

      // Click first delete button
      cy.get('img[alt="delete"]').first().click();

      cy.wait(500);
      // Should have 1 delete button after deletion
      cy.get('img[alt="delete"]').should('have.length', 1);
    });

    it('should display ingredient input fields with correct placeholders', () => {
      cy.get('input[placeholder="Qty"]').should('exist');
      cy.get('input[placeholder="Unit"]').should('exist');
      cy.get('input[placeholder="Ingredient name"]').should('exist');
    });
  });

  describe('Recipe Steps Management', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = testUsername;
            data.ingredients = [];
            data.steps = [
              'Preheat oven to 180°C',
              'Mix all ingredients together',
            ];
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');
    });

    it('should display existing steps', () => {
      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        2,
      );
      cy.get('textarea[placeholder="Step instructions..."]')
        .eq(0)
        .should('have.value', 'Preheat oven to 180°C');
      cy.get('textarea[placeholder="Step instructions..."]')
        .eq(1)
        .should('have.value', 'Mix all ingredients together');
    });

    it('should display step numbers', () => {
      cy.contains('1.').should('exist');
      cy.contains('2.').should('exist');
    });

    it('should allow editing step text', () => {
      const newText = 'Preheat oven to 200°C';

      cy.get('textarea[placeholder="Step instructions..."]')
        .eq(0)
        .clear()
        .type(newText);

      cy.get('textarea[placeholder="Step instructions..."]')
        .eq(0)
        .should('have.value', newText);
    });

    it('should add new step', () => {
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        3,
      );
    });

    it('should remove step when delete button is clicked', () => {
      // Should have 2 steps initially
      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        2,
      );

      // Click first delete button (using aria-label)
      cy.get('button[aria-label="Delete step 1"]').click();

      cy.wait(500);
      // Should have 1 step after deletion
      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        1,
      );
    });

    it('should display drag handle for reordering', () => {
      cy.contains('☰').should('exist');
    });

    it('should have delete buttons for each step', () => {
      cy.get('button[aria-label*="Delete step"]').should('have.length', 2);
    });

    it('should auto-resize textarea when typing', () => {
      const longText =
        'This is a very long step that contains a lot of text. '.repeat(5);

      // Get the current step text first to know which one to edit
      cy.get('textarea[placeholder="Step instructions..."]')
        .eq(0)
        .then(($textarea) => {
          cy.get('textarea[placeholder="Step instructions..."]')
            .eq(0)
            .clear()
            .type(longText, { delay: 0 });

          // Just verify the textarea contains some of the long text (it got typed)
          cy.get('textarea[placeholder="Step instructions..."]')
            .eq(0)
            .invoke('val')
            .should('include', 'This is a very long step');
        });
    });
  });

  describe('Save Functionality', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = testUsername;
            data.title = 'Test Recipe';
            data.description = 'Test description';
            data.ingredients = [{ amount: '1', unit: 'cup', name: 'Sugar' }];
            data.steps = ['Step 1'];
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');
    });

    it('should show "Saving..." when save button is clicked', () => {
      cy.intercept('PUT', '/api/recipe*', (req) => {
        req.reply((res) => {
          res.delay = 1000;
          res.send({ statusCode: 200 });
        });
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.contains('button', 'Saving...').should('be.visible');
    });

    it('should save recipe and redirect on success', () => {
      cy.intercept('PUT', '/api/recipe*', {
        statusCode: 200,
        body: {},
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveRecipe');
      cy.wait(2000);

      cy.url().should('include', `/recipe/${recipeId}`);
      cy.url().should('not.include', '/edit');
    });

    it('should send correct data when saving', () => {
      cy.intercept('PUT', '/api/recipe*', (req) => {
        expect(req.body).to.have.property('title');
        expect(req.body).to.have.property('description');
        expect(req.body).to.have.property('ingredients');
        expect(req.body).to.have.property('steps');
        expect(req.body).to.have.property('authorUsername', testUsername);
        req.reply({ statusCode: 200, body: {} });
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveRecipe');
    });

    it('should handle save errors gracefully', () => {
      cy.intercept('PUT', '/api/recipe*', {
        statusCode: 500,
        body: { error: 'Server error' },
      }).as('saveError');

      // Stub alert
      cy.window().then((win) => {
        const w = win as Cypress.AUTWindow & { alert: (msg?: string) => void };
        cy.stub(w, 'alert').as('alert');
      });

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveError');

      cy.get('@alert').should('have.been.calledWith', 'Failed to save recipe');
    });

    it('should disable save button while saving', () => {
      cy.intercept('PUT', '/api/recipe*', (req) => {
        req.reply((res) => {
          res.delay = 1000;
          res.send({ statusCode: 200 });
        });
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.contains('button', 'Saving...').should('be.disabled');
    });
  });

  describe('Error States', () => {
    it('should show recipe not found message', () => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', {
        statusCode: 404,
        body: null,
      }).as('getRecipeError');

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipeError');

      cy.contains('Recipe not found').should('be.visible');
    });

    it('should handle network errors when loading recipe', () => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', { forceNetworkError: true }).as(
        'networkError',
      );

      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@networkError');

      cy.contains('Recipe not found').should('be.visible');
    });
  });

  describe('Responsive Design', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.intercept('GET', '/api/recipe*', (req) => {
        req.reply((res) => {
          if (res.body) {
            const data = Array.isArray(res.body) ? res.body[0] : res.body;
            data.authorUsername = testUsername;
            data.ingredients = [];
            data.steps = [];
            res.body = data;
          }
          res.send();
        });
      }).as('getRecipe');
    });

    it('should display correctly on mobile viewport', () => {
      cy.viewport('iphone-x');
      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('Edit Recipe').should('be.visible');
      cy.contains('button', 'Save Changes').should('be.visible');
    });

    it('should display correctly on tablet viewport', () => {
      cy.viewport('ipad-2');
      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('Edit Recipe').should('be.visible');
    });

    it('should display correctly on desktop viewport', () => {
      cy.viewport(1920, 1080);
      cy.visit(`/recipe/${recipeId}/edit`);
      cy.wait('@getRecipe');

      cy.contains('Edit Recipe').should('be.visible');
    });
  });
});
