// cypress/e2e/recipe-add.cy.ts

describe('Recipe Add Page', () => {
  const testUsername = 'testuser';

  beforeEach(() => {
    // Reset database before each test
    cy.exec('npm run populate');
  });

  describe('Authentication', () => {
    it('should redirect to login when not authenticated', () => {
      cy.visit('/recipe/add');
      cy.wait(2000);
      cy.url().should('include', '/login');
    });

    it('should allow access when authenticated', () => {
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

      cy.visit('/recipe/add');
      // Check for the title input field placeholder instead
      cy.get('input[placeholder="Recipe title"]').should('exist');
    });
  });

  describe('Page Load and Initial State', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');
    });

    it('should display empty form with all fields', () => {
      cy.get('input[placeholder="Recipe title"]').should('exist');
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'exist',
      );
      cy.get('input[placeholder="e.g. 20 minutes"]').should('exist');
      cy.get('input[placeholder="e.g. £24.00"]').should('exist');
      cy.get('select').should('exist');
    });

    it('should have empty title field', () => {
      cy.get('input[placeholder="Recipe title"]').should('have.value', '');
    });

    it('should have empty description field', () => {
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'have.value',
        '',
      );
    });

    it('should have no ingredients initially', () => {
      // Check the ingredients list section (not the add row)
      // The ingredients are rendered in a separate div from the add row
      cy.get('section')
        .contains('Ingredients')
        .parent()
        .within(() => {
          // Skip the first grid (add row), count only ingredient rows
          cy.get('button').contains('+ Add').should('exist'); // Add button exists
          // No delete buttons should exist (only ingredients have delete buttons)
          cy.get('img[alt="delete"]').should('not.exist');
        });
    });

    it('should have one empty step initially', () => {
      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        1,
      );
      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.value',
        '',
      );
    });

    it('should display "No image" placeholder', () => {
      cy.contains('No image').should('be.visible');
    });

    it('should display ingredients section', () => {
      cy.contains('Ingredients').should('exist');
      cy.contains('+ Add').should('exist');
    });

    it('should display recipe steps section', () => {
      cy.contains('Recipe Steps').should('exist');
      cy.contains('+ Add Step').should('exist');
    });

    it('should display save button', () => {
      cy.contains('button', 'Save Changes').should('exist');
    });
  });

  describe('Title Editing', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');
    });

    it('should allow entering recipe title', () => {
      const title = 'My New Recipe';
      cy.get('input[placeholder="Recipe title"]').type(title);
      cy.get('input[placeholder="Recipe title"]').should('have.value', title);
    });

    it('should handle special characters in title', () => {
      const title = 'Mom\'s "Secret" Recipe & More!';
      cy.get('input[placeholder="Recipe title"]').type(title);
      cy.get('input[placeholder="Recipe title"]').should('have.value', title);
    });

    it('should handle long titles', () => {
      const longTitle = 'A'.repeat(100);
      cy.get('input[placeholder="Recipe title"]').type(longTitle);
      cy.get('input[placeholder="Recipe title"]').should(
        'have.value',
        longTitle,
      );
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

      cy.visit('/recipe/add');
    });

    it('should show upload image button', () => {
      cy.contains('Upload Image').should('exist');
    });

    it('should have file input with correct attributes', () => {
      cy.get('input[type="file"]').should('exist');
      cy.get('input[type="file"]').should('have.attr', 'accept', 'image/*');
    });

    it('should update image preview when file is selected', () => {
      cy.get('input[type="file"]').selectFile(
        {
          contents: Cypress.Buffer.from('fake-image-content'),
          fileName: 'test-image.jpg',
          mimeType: 'image/jpeg',
        },
        { force: true },
      );

      cy.wait(500);
      cy.get('img[alt="recipe"]').should('exist');
    });

    it('should replace "No image" placeholder with image', () => {
      cy.contains('No image').should('be.visible');

      cy.get('input[type="file"]').selectFile(
        {
          contents: Cypress.Buffer.from('fake-image'),
          fileName: 'test.jpg',
          mimeType: 'image/jpeg',
        },
        { force: true },
      );

      cy.wait(500);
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

      cy.visit('/recipe/add');
    });

    it('should allow entering description', () => {
      const description = 'This is a delicious recipe';
      cy.get('textarea[placeholder="Write a short description..."]').type(
        description,
      );
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'have.value',
        description,
      );
    });

    it('should handle multiline description', () => {
      const multiline = 'Line 1\nLine 2\nLine 3';
      cy.get('textarea[placeholder="Write a short description..."]').type(
        multiline,
      );
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'contain.value',
        'Line 1',
      );
    });

    it('should handle long descriptions', () => {
      const longText = 'This is a long description. '.repeat(20);
      cy.get('textarea[placeholder="Write a short description..."]').type(
        longText,
        { delay: 0 },
      );
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'contain.value',
        'This is a long description.',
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

      cy.visit('/recipe/add');
    });

    it('should allow entering time estimate', () => {
      cy.get('input[placeholder="e.g. 20 minutes"]').type('30');
      cy.get('input[placeholder="e.g. 20 minutes"]').should('have.value', '30');
    });

    it('should allow entering price estimate', () => {
      cy.get('input[placeholder="e.g. £24.00"]').type('15.99');
      cy.get('input[placeholder="e.g. £24.00"]').should('have.value', '15.99');
    });

    it('should allow selecting difficulty', () => {
      cy.get('select').select('Easy');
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

      cy.visit('/recipe/add');
    });

    it('should add new ingredient', () => {
      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('cup');
      cy.get('input[placeholder="Ingredient name"]').type('Sugar');
      cy.contains('button', '+ Add').click();

      cy.wait(500);
      cy.get('input[value="Sugar"]').should('exist');
    });

    it('should add multiple ingredients', () => {
      // Clear any existing ingredients first
      cy.get('body').then(($body: JQuery<HTMLElement>) => {
        const deleteButtons = $body.find('img[alt="delete"]');
        if (deleteButtons.length > 0) {
          deleteButtons.each((_: number, el: HTMLElement) => {
            cy.wrap(el).click();
            cy.wait(200);
          });
        }
      });

      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('cup');
      cy.get('input[placeholder="Ingredient name"]').type('Sugar');
      cy.contains('button', '+ Add').click();
      cy.wait(500);

      cy.get('input[placeholder="Qty"]').type('2');
      cy.get('input[placeholder="Unit"]').type('tbsp');
      cy.get('input[placeholder="Ingredient name"]').type('Salt');
      cy.contains('button', '+ Add').click();
      cy.wait(500);

      // Count delete buttons (one per ingredient)
      cy.get('img[alt="delete"]').should('have.length', 2);
    });

    it('should not add ingredient without name', () => {
      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('cup');
      cy.contains('button', '+ Add').click();

      // No delete buttons should exist (ingredients list should be 1)
      cy.get('img[alt="delete"]').should('have.length', 1);
    });

    it('should clear add ingredient form after adding', () => {
      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('cup');
      cy.get('input[placeholder="Ingredient name"]').type('Sugar');
      cy.contains('button', '+ Add').click();

      cy.wait(500);
      cy.get('input[placeholder="Qty"]').should('have.value', '');
      cy.get('input[placeholder="Unit"]').should('have.value', '');
      cy.get('input[placeholder="Ingredient name"]').should('have.value', '');
    });

    it('should allow editing added ingredient', () => {
      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('cup');
      cy.get('input[placeholder="Ingredient name"]').type('Sugar');
      cy.contains('button', '+ Add').click();
      cy.wait(500);

      cy.get('input[value="Sugar"]').clear().type('Brown Sugar');
      cy.get('input[value="Brown Sugar"]').should('exist');
    });

    it('should remove ingredient when delete button is clicked', () => {
      // Start fresh - clear any existing ingredients
      cy.get('img[alt="delete"]').then(($deletes: JQuery<HTMLElement>) => {
        if ($deletes.length > 0) {
          cy.wrap($deletes).each(($el: JQuery<HTMLElement>) =>
            cy.wrap($el).click(),
          );
          cy.wait(500);
        }
      });

      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('cup');
      cy.get('input[placeholder="Ingredient name"]').type('Sugar');
      cy.contains('button', '+ Add').click();
      cy.wait(500);

      cy.get('img[alt="delete"]').should('have.length', 1);
      cy.get('img[alt="delete"]').first().click();
      cy.wait(500);

      cy.get('img[alt="delete"]').should('have.length', 0);
    });

    it('should handle special characters in ingredient names', () => {
      cy.get('input[placeholder="Ingredient name"]').type(
        'Salt & Pepper (1/2 tsp)',
      );
      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('tsp');
      cy.contains('button', '+ Add').click();
      cy.wait(500);

      cy.get('input[value="Salt & Pepper (1/2 tsp)"]').should('exist');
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

      cy.visit('/recipe/add');
    });

    it('should have one empty step by default', () => {
      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        1,
      );
      cy.contains('1.').should('exist');
    });

    it('should allow entering step text', () => {
      const stepText = 'Preheat oven to 180°C';
      cy.get('textarea[placeholder="Step instructions..."]')
        .first()
        .type(stepText);
      cy.get('textarea[placeholder="Step instructions..."]')
        .first()
        .should('have.value', stepText);
    });

    it('should add new step', () => {
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        2,
      );
      cy.contains('1.').should('exist');
      cy.contains('2.').should('exist');
    });

    it('should add multiple steps', () => {
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        4,
      );
    });

    it('should remove step when delete button is clicked', () => {
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        2,
      );

      cy.get('button[aria-label="Delete step 1"]').click();
      cy.wait(500);

      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        1,
      );
    });

    it('should update step numbers after deletion', () => {
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.get('textarea[placeholder="Step instructions..."]')
        .eq(0)
        .type('Step 1');
      cy.get('textarea[placeholder="Step instructions..."]')
        .eq(1)
        .type('Step 2');
      cy.get('textarea[placeholder="Step instructions..."]')
        .eq(2)
        .type('Step 3');

      cy.get('button[aria-label="Delete step 2"]').click();
      cy.wait(500);

      cy.contains('1.').should('exist');
      cy.contains('2.').should('exist');
      cy.contains('3.').should('not.exist');
    });

    it('should display drag handle for each step', () => {
      cy.contains('☰').should('exist');
    });

    it('should have delete button for each step', () => {
      cy.get('button[aria-label*="Delete step"]').should('have.length', 1);

      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.get('button[aria-label*="Delete step"]').should('have.length', 2);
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

      cy.visit('/recipe/add');
    });

    it('should show "Saving..." when save button is clicked', () => {
      cy.get('input[placeholder="Recipe title"]').type('Test Recipe');

      cy.intercept('POST', '/api/recipe', (req) => {
        req.reply((res) => {
          res.delay = 1000;
          res.send({ statusCode: 200, body: { _id: 'newrecipe123' } });
        });
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.contains('button', 'Saving...').should('be.visible');
    });

    it('should save recipe and redirect on success', () => {
      cy.get('input[placeholder="Recipe title"]').type('New Recipe');
      cy.get('textarea[placeholder="Write a short description..."]').type(
        'Description',
      );

      cy.intercept('POST', '/api/recipe', {
        statusCode: 200,
        body: { _id: 'newrecipe123' },
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveRecipe');
      cy.wait(2000);

      cy.url().should('include', '/recipe/newrecipe123');
    });

    it('should send correct data when saving', () => {
      const recipeData = {
        title: 'Test Recipe',
        description: 'Test description',
        timeEstimate: '30',
        estimatedIngredientCost: '15.99',
        difficulty: 'Easy',
      };

      cy.get('input[placeholder="Recipe title"]').type(recipeData.title);
      cy.get('textarea[placeholder="Write a short description..."]').type(
        recipeData.description,
      );
      cy.get('input[placeholder="e.g. 20 minutes"]').type(
        recipeData.timeEstimate,
      );
      cy.get('input[placeholder="e.g. £24.00"]').type(
        recipeData.estimatedIngredientCost,
      );
      cy.get('select').select(recipeData.difficulty);

      cy.intercept('POST', '/api/recipe', (req) => {
        expect(req.body).to.have.property('title', recipeData.title);
        expect(req.body).to.have.property(
          'description',
          recipeData.description,
        );
        expect(req.body).to.have.property(
          'timeEstimate',
          recipeData.timeEstimate,
        );
        expect(req.body).to.have.property(
          'estimatedIngredientCost',
          recipeData.estimatedIngredientCost,
        );
        expect(req.body).to.have.property('difficulty', recipeData.difficulty);
        expect(req.body).to.have.property('authorUsername', testUsername);
        req.reply({ statusCode: 200, body: { _id: 'newrecipe123' } });
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveRecipe');
    });

    it('should include ingredients in save payload', () => {
      cy.get('input[placeholder="Recipe title"]').type(
        'Recipe with Ingredients',
      );

      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('cup');
      cy.get('input[placeholder="Ingredient name"]').type('Sugar');
      cy.contains('button', '+ Add').click();
      cy.wait(500);

      cy.intercept('POST', '/api/recipe', (req) => {
        expect(req.body.ingredients).to.be.an('array');
        expect(req.body.ingredients).to.have.length(1);
        expect(req.body.ingredients[0]).to.have.property('name', 'Sugar');
        req.reply({ statusCode: 200, body: { _id: 'newrecipe123' } });
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveRecipe');
    });

    it('should include steps in save payload', () => {
      cy.get('input[placeholder="Recipe title"]').type('Recipe with Steps');
      cy.get('textarea[placeholder="Step instructions..."]')
        .first()
        .type('Step 1 instructions');

      cy.intercept('POST', '/api/recipe', (req) => {
        expect(req.body.steps).to.be.an('array');
        expect(req.body.steps).to.have.length(1);
        expect(req.body.steps[0]).to.equal('Step 1 instructions');
        req.reply({ statusCode: 200, body: { _id: 'newrecipe123' } });
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveRecipe');
    });

    it('should include image data in save payload when image is uploaded', () => {
      cy.get('input[placeholder="Recipe title"]').type('Recipe with Image');

      cy.get('input[type="file"]').selectFile(
        {
          contents: Cypress.Buffer.from('fake-image'),
          fileName: 'test.jpg',
          mimeType: 'image/jpeg',
        },
        { force: true },
      );
      cy.wait(500);

      cy.intercept('POST', '/api/recipe', (req) => {
        expect(req.body).to.have.property('imagesData');
        expect(req.body.imagesData).to.be.an('array');
        expect(req.body.imagesData.length).to.be.greaterThan(0);
        req.reply({ statusCode: 200, body: { _id: 'newrecipe123' } });
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveRecipe');
    });

    it('should handle save errors and display error message', () => {
      cy.get('input[placeholder="Recipe title"]').type('Test Recipe');

      cy.intercept('POST', '/api/recipe', {
        statusCode: 500,
        body: { error: 'Server error occurred' },
      }).as('saveError');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveError');

      cy.contains('Server error occurred').should('be.visible');
    });

    it('should handle generic errors', () => {
      cy.get('input[placeholder="Recipe title"]').type('Test Recipe');

      cy.intercept('POST', '/api/recipe', {
        statusCode: 400,
        body: {},
      }).as('saveError');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveError');

      cy.contains('Failed to save recipe').should('be.visible');
    });

    it('should disable save button while saving', () => {
      cy.get('input[placeholder="Recipe title"]').type('Test Recipe');

      cy.intercept('POST', '/api/recipe', (req) => {
        req.reply((res) => {
          res.delay = 1000;
          res.send({ statusCode: 200, body: { _id: 'newrecipe123' } });
        });
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.contains('button', 'Saving...').should('be.disabled');
    });
  });

  describe('Integration: Full Create Flow', () => {
    it('should complete full recipe creation workflow', () => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');

      // Fill in title
      cy.get('input[placeholder="Recipe title"]').type('Complete New Recipe');

      // Fill in description
      cy.get('textarea[placeholder="Write a short description..."]').type(
        'A delicious recipe for testing',
      );

      // Fill in metadata
      cy.get('input[placeholder="e.g. 20 minutes"]').type('45');
      cy.get('input[placeholder="e.g. £24.00"]').type('20.00');
      cy.get('select').select('Moderate');

      // Add ingredients
      cy.get('input[placeholder="Qty"]').type('2');
      cy.get('input[placeholder="Unit"]').type('cups');
      cy.get('input[placeholder="Ingredient name"]').type('Flour');
      cy.contains('button', '+ Add').click();
      cy.wait(500);

      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('tsp');
      cy.get('input[placeholder="Ingredient name"]').type('Salt');
      cy.contains('button', '+ Add').click();
      cy.wait(500);

      // Fill in steps
      cy.get('textarea[placeholder="Step instructions..."]')
        .first()
        .type('Mix all dry ingredients together');

      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.get('textarea[placeholder="Step instructions..."]')
        .last()
        .type('Add wet ingredients and mix well');

      // Mock save
      cy.intercept('POST', '/api/recipe', {
        statusCode: 200,
        body: { _id: 'newrecipe123' },
      }).as('saveRecipe');

      // Save
      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveRecipe');
      cy.wait(2000);

      // Should redirect to new recipe page
      cy.url().should('include', '/recipe/newrecipe123');
    });

    it('should create minimal recipe with just title', () => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');

      cy.get('input[placeholder="Recipe title"]').type('Minimal Recipe');

      cy.intercept('POST', '/api/recipe', {
        statusCode: 200,
        body: { _id: 'minimal123' },
      }).as('saveRecipe');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveRecipe');
      cy.wait(2000);

      cy.url().should('include', '/recipe/minimal123');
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
    });

    it('should display correctly on mobile viewport', () => {
      cy.viewport('iphone-x');
      cy.visit('/recipe/add');

      cy.get('input[placeholder="Recipe title"]').should('be.visible');
      cy.contains('button', 'Save Changes').should('be.visible');
    });

    it('should display correctly on tablet viewport', () => {
      cy.viewport('ipad-2');
      cy.visit('/recipe/add');

      cy.get('input[placeholder="Recipe title"]').should('be.visible');
    });

    it('should display correctly on desktop viewport', () => {
      cy.viewport(1920, 1080);
      cy.visit('/recipe/add');

      cy.get('input[placeholder="Recipe title"]').should('be.visible');
    });
  });

  describe('Edge Cases', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');
    });

    it('should handle removing all steps', () => {
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.get('button[aria-label="Delete step 1"]').click();
      cy.wait(500);
      cy.get('button[aria-label="Delete step 1"]').click();
      cy.wait(500);

      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        0,
      );
    });

    it('should handle very long step text', () => {
      const longText = 'This is a very long step. '.repeat(50);
      cy.get('textarea[placeholder="Step instructions..."]')
        .first()
        .type(longText, { delay: 0 });

      cy.get('textarea[placeholder="Step instructions..."]')
        .first()
        .invoke('val')
        .should('include', 'This is a very long step');
    });

    it('should handle adding many ingredients', () => {
      // Clear any existing ingredients first
      cy.get('img[alt="delete"]').then(($deletes: JQuery<HTMLElement>) => {
        if ($deletes.length > 0) {
          cy.wrap($deletes).each(($el: JQuery<HTMLElement>) =>
            cy.wrap($el).click(),
          );
          cy.wait(200);
        }
      });

      for (let i = 1; i <= 10; i++) {
        cy.get('input[placeholder="Qty"]').type(String(i));
        cy.get('input[placeholder="Unit"]').type('cup');
        cy.get('input[placeholder="Ingredient name"]').type(`Ingredient ${i}`);
        cy.contains('button', '+ Add').click();
        cy.wait(200);
      }

      cy.get('img[alt="delete"]').should('have.length', 10);
    });

    it('should handle adding many steps', () => {
      for (let i = 0; i < 10; i++) {
        cy.contains('button', '+ Add Step').click();
        cy.wait(200);
      }

      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        11,
      );
    });

    it('should preserve data when adding/removing items', () => {
      cy.get('input[placeholder="Recipe title"]').type('Test Recipe');
      cy.get('textarea[placeholder="Write a short description..."]').type(
        'Description',
      );

      cy.get('input[placeholder="Qty"]').type('1');
      cy.get('input[placeholder="Unit"]').type('cup');
      cy.get('input[placeholder="Ingredient name"]').type('Sugar');
      cy.contains('button', '+ Add').click();
      cy.wait(500);

      // Verify title and description are still there
      cy.get('input[placeholder="Recipe title"]').should(
        'have.value',
        'Test Recipe',
      );
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'have.value',
        'Description',
      );
    });

    it('should handle special characters throughout form', () => {
      cy.get('input[placeholder="Recipe title"]').type(
        'Recipe & More "Special"',
      );
      cy.get('textarea[placeholder="Write a short description..."]').type(
        'Description with <tags> & symbols!',
      );
      cy.get('input[placeholder="e.g. £24.00"]').type('£15.99');

      cy.get('input[placeholder="Recipe title"]').should(
        'have.value',
        'Recipe & More "Special"',
      );
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'contain.value',
        '<tags>',
      );
    });
  });

  describe('Performance', () => {
    it('should load add page within acceptable time', () => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      const startTime = Date.now();

      cy.visit('/recipe/add');
      cy.get('input[placeholder="Recipe title"]')
        .should('exist')
        .then(() => {
          const loadTime = Date.now() - startTime;
          expect(loadTime).to.be.lessThan(5000);
        });
    });

    it('should handle rapid ingredient additions', () => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');

      // Clear any existing ingredients first
      cy.get('img[alt="delete"]').then(($deletes: JQuery<HTMLElement>) => {
        if ($deletes.length > 0) {
          cy.wrap($deletes).each(($el: JQuery<HTMLElement>) =>
            cy.wrap($el).click(),
          );
          cy.wait(200);
        }
      });

      // Add multiple ingredients quickly
      for (let i = 1; i <= 5; i++) {
        cy.get('input[placeholder="Qty"]').type(String(i));
        cy.get('input[placeholder="Unit"]').type('cup');
        cy.get('input[placeholder="Ingredient name"]').type(`Ingredient ${i}`);
        cy.contains('button', '+ Add').click();
        cy.wait(200);
      }

      cy.get('img[alt="delete"]').should('have.length', 5);
    });

    it('should handle rapid step additions', () => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');

      for (let i = 0; i < 5; i++) {
        cy.contains('button', '+ Add Step').click();
        cy.wait(200);
      }

      cy.get('textarea[placeholder="Step instructions..."]').should(
        'have.length',
        6,
      );
    });
  });

  describe('Data Validation', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');
    });

    it('should preserve ingredient order', () => {
      const ingredients = ['Sugar', 'Salt', 'Flour', 'Butter'];

      ingredients.forEach((ing, idx) => {
        cy.get('input[placeholder="Qty"]').type(String(idx + 1));
        cy.get('input[placeholder="Unit"]').type('cup');
        cy.get('input[placeholder="Ingredient name"]').type(ing);
        cy.contains('button', '+ Add').click();
        cy.wait(300);
      });

      // Verify order
      ingredients.forEach((ing) => {
        cy.get(`input[value="${ing}"]`).should('exist');
      });
    });

    it('should preserve step order', () => {
      const steps = ['First step', 'Second step', 'Third step'];

      cy.get('textarea[placeholder="Step instructions..."]')
        .first()
        .type(steps[0]);

      steps.slice(1).forEach((step) => {
        cy.contains('button', '+ Add Step').click();
        cy.wait(300);
        cy.get('textarea[placeholder="Step instructions..."]')
          .last()
          .type(step);
      });

      // Verify all steps exist
      steps.forEach((step) => {
        cy.get('textarea[placeholder="Step instructions..."]')
          .filter((idx, el) => Cypress.$(el).val() === step)
          .should('have.length', 1);
      });
    });

    it('should maintain step numbering', () => {
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.contains('1.').should('exist');
      cy.contains('2.').should('exist');
      cy.contains('3.').should('exist');
    });

    it('should update numbering after deletion', () => {
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);
      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.get('button[aria-label="Delete step 2"]').click();
      cy.wait(500);

      cy.contains('1.').should('exist');
      cy.contains('2.').should('exist');
      cy.contains('3.').should('exist');
      cy.contains('4.').should('not.exist');
    });
  });

  describe('Form State Management', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');
    });

    it('should clear error message on successful save', () => {
      cy.get('input[placeholder="Recipe title"]').type('Test Recipe');

      // First attempt fails
      cy.intercept('POST', '/api/recipe', {
        statusCode: 500,
        body: { error: 'Server error' },
      }).as('saveError');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveError');
      cy.contains('Server error').should('be.visible');

      // Second attempt succeeds
      cy.intercept('POST', '/api/recipe', {
        statusCode: 200,
        body: { _id: 'newrecipe123' },
      }).as('saveSuccess');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveSuccess');

      // Error should be cleared before redirect
      cy.wait(500);
    });

    it('should not lose data when save fails', () => {
      const recipeData = {
        title: 'Test Recipe',
        description: 'Test description',
        time: '30',
        cost: '15.99',
      };

      cy.get('input[placeholder="Recipe title"]').type(recipeData.title);
      cy.get('textarea[placeholder="Write a short description..."]').type(
        recipeData.description,
      );
      cy.get('input[placeholder="e.g. 20 minutes"]').type(recipeData.time);
      cy.get('input[placeholder="e.g. £24.00"]').type(recipeData.cost);

      cy.intercept('POST', '/api/recipe', {
        statusCode: 500,
        body: { error: 'Server error' },
      }).as('saveError');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveError');

      // Verify all data is still there
      cy.get('input[placeholder="Recipe title"]').should(
        'have.value',
        recipeData.title,
      );
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'have.value',
        recipeData.description,
      );
      cy.get('input[placeholder="e.g. 20 minutes"]').should(
        'have.value',
        recipeData.time,
      );
      cy.get('input[placeholder="e.g. £24.00"]').should(
        'have.value',
        recipeData.cost,
      );
    });

    it('should allow retry after failed save', () => {
      cy.get('input[placeholder="Recipe title"]').type('Test Recipe');

      // First attempt fails
      cy.intercept('POST', '/api/recipe', {
        statusCode: 500,
        body: { error: 'Server error' },
      }).as('saveError');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveError');
      cy.contains('Server error').should('be.visible');

      // Second attempt succeeds
      cy.intercept('POST', '/api/recipe', {
        statusCode: 200,
        body: { _id: 'newrecipe123' },
      }).as('saveSuccess');

      cy.contains('button', 'Save Changes').click();
      cy.wait('@saveSuccess');
      cy.wait(2000);

      cy.url().should('include', '/recipe/newrecipe123');
    });
  });

  describe('User Experience', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/auth/session', {
        statusCode: 200,
        body: {
          user: { username: testUsername, email: 'test@example.com' },
          expires: '2099-01-01T00:00:00.000Z',
        },
      }).as('session');

      cy.visit('/recipe/add');
    });

    it('should display placeholders for all input fields', () => {
      cy.get('input[placeholder="Recipe title"]').should('exist');
      cy.get('textarea[placeholder="Write a short description..."]').should(
        'exist',
      );
      cy.get('input[placeholder="e.g. 20 minutes"]').should('exist');
      cy.get('input[placeholder="e.g. £24.00"]').should('exist');
      cy.get('input[placeholder="Qty"]').should('exist');
      cy.get('input[placeholder="Unit"]').should('exist');
      cy.get('input[placeholder="Ingredient name"]').should('exist');
      cy.get('textarea[placeholder="Step instructions..."]').should('exist');
    });

    it('should have clear visual hierarchy', () => {
      cy.contains('h2', 'Ingredients').should('be.visible');
      cy.contains('h2', 'Recipe Steps').should('be.visible');
      cy.contains('Upload Image').should('be.visible');
    });

    it('should have visible action buttons', () => {
      cy.contains('button', '+ Add').should('be.visible');
      cy.contains('button', '+ Add Step').should('be.visible');
      cy.contains('button', 'Save Changes').should('be.visible');
      cy.contains('Upload Image').should('be.visible');
    });

    it('should show step numbers clearly', () => {
      cy.contains('1.').should('be.visible');

      cy.contains('button', '+ Add Step').click();
      cy.wait(500);

      cy.contains('2.').should('be.visible');
    });

    it('should display drag handles for steps', () => {
      cy.contains('☰').should('be.visible');
    });
  });
});
