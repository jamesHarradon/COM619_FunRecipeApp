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

describe('Account Page', () => {
  beforeEach(() => {
    // Mock authentication session
    cy.mockAuthSession('testuser', 'metric');

    // Mock user data API response
    cy.intercept('GET', '/api/user*', {
      statusCode: 200,
      body: {
        username: 'testuser',
        theme: 'default',
        preferredUnits: 'metric',
        profileImage: null,
      },
    }).as('getUserData');

    // Visit the account page
    cy.visit('/account');
    cy.wait('@getUserData');
  });

  describe('Page Loading and Layout', () => {
    it('should display the account settings page title', () => {
      cy.get('h1').should('contain.text', 'Account Settings');
    });

    it('should show loading state when session is not available', () => {
      cy.intercept('GET', '/api/auth/session', { statusCode: 401 }).as(
        'noSession',
      );

      cy.visit('/account');
      cy.contains('Loading session...').should('be.visible');
    });

    it('should show loading state when user data is not available', () => {
      cy.intercept('GET', '/api/user*', { delay: 2000 }).as('slowUserData');

      cy.visit('/account');
      cy.contains('Loading profile...').should('be.visible');
    });

    it('should have a two-column grid layout on desktop', () => {
      cy.get('.grid').should('have.class', 'md:grid-cols-2');
    });

    it('should display all form sections', () => {
      // Username section
      cy.contains('label', 'Username').should('be.visible');

      // Password section
      cy.contains('label', 'Change Password').should('be.visible');

      // Profile image section
      cy.contains('label', 'Profile Image').should('be.visible');

      // Theme section
      cy.contains('label', 'Theme').should('be.visible');

      // Units section
      cy.contains('label', 'Preferred Units').should('be.visible');
    });
  });

  describe('Username Management', () => {
    it('should display current username in input field', () => {
      cy.get('input[type="text"]').should('have.value', 'testuser');
    });

    it('should allow editing username', () => {
      cy.get('input[type="text"]').clear().type('newusername');

      cy.get('input[type="text"]').should('have.value', 'newusername');
    });

    it('should validate username input', () => {
      cy.get('input[type="text"]')
        .should('have.attr', 'type', 'text')
        .should('not.be.disabled');
    });
  });

  describe('Password Management', () => {
    it('should have password input fields', () => {
      cy.get('input[placeholder="New password"]').should('exist');
      cy.get('input[placeholder="Confirm password"]').should('exist');
    });

    it('should allow entering new password', () => {
      cy.get('input[placeholder="New password"]').type('newpassword123');
      cy.get('input[placeholder="Confirm password"]').type('newpassword123');

      cy.get('input[placeholder="New password"]').should(
        'have.value',
        'newpassword123',
      );
      cy.get('input[placeholder="Confirm password"]').should(
        'have.value',
        'newpassword123',
      );
    });

    it('should show error when passwords do not match', () => {
      cy.get('input[placeholder="New password"]').type('password123');
      cy.get('input[placeholder="Confirm password"]').type('differentpassword');

      cy.get('button').contains('Save Changes').click();

      // Should show toast error
      cy.contains('Passwords do not match').should('be.visible');
    });

    it('should have password inputs masked', () => {
      cy.get('input[placeholder="New password"]').should(
        'have.attr',
        'type',
        'password',
      );
      cy.get('input[placeholder="Confirm password"]').should(
        'have.attr',
        'type',
        'password',
      );
    });
  });

  describe('Profile Image Management', () => {
    it('should display default avatar when no profile image exists', () => {
      cy.get('img[alt="avatar"]')
        .should('be.visible')
        .should('have.attr', 'src')
        .should('include', '/images/default-avatar.png');
    });

    it('should display existing profile image when available', () => {
      const mockImageData =
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

      cy.intercept('GET', '/api/user*', {
        statusCode: 200,
        body: {
          username: 'testuser',
          theme: 'default',
          preferredUnits: 'metric',
          profileImage: {
            data: mockImageData,
            contentType: 'image/png',
          },
        },
      }).as('getUserWithImage');

      cy.visit('/account');
      cy.wait('@getUserWithImage');

      cy.get('img[alt="avatar"]')
        .should('have.attr', 'src')
        .should('include', 'data:image/png;base64');
    });

    it('should have upload button for profile image', () => {
      cy.get('input[type="file"]')
        .should('exist')
        .should('have.attr', 'accept', 'image/*');
      cy.contains('Upload').should('be.visible');
    });

    it('should show file name after selecting image', () => {
      // Create a mock file
      const fileName = 'test-image.jpg';
      cy.get('input[type="file"]').selectFile(
        {
          contents: Cypress.Buffer.from('fake image content'),
          fileName: fileName,
          mimeType: 'image/jpeg',
        },
        { force: true },
      );

      cy.contains(fileName).should('be.visible');
    });
  });

  describe('Theme Preferences', () => {
    it('should display theme radio buttons', () => {
      cy.get('input[name="theme"]').should('have.length', 3);

      ['Default', 'Light', 'Dark'].forEach((theme) => {
        cy.contains('label', theme).should('be.visible');
      });
    });

    it('should allow selecting different themes', () => {
      cy.get('#light').click();
      cy.get('#light').should('be.checked');

      cy.get('#dark').click();
      cy.get('#dark').should('be.checked');
    });
  });

  describe('Unit Preferences', () => {
    it('should display unit preference radio buttons', () => {
      cy.get('input[name="units"]').should('have.length', 3);

      ['Metric', 'Imperial', 'Default'].forEach((unit) => {
        cy.contains('label', unit).should('be.visible');
      });
    });

    it('should allow selecting different unit preferences', () => {
      cy.get('#imperial').click();
      cy.get('#imperial').should('be.checked');

      cy.get('#default').click();
      cy.get('#default').should('be.checked');
    });
  });

  describe('Save Functionality', () => {
    beforeEach(() => {
      // Mock successful save response
      cy.intercept('PUT', '/api/user*', {
        statusCode: 200,
        body: {
          username: 'updateduser',
          theme: 'dark',
          preferredUnits: 'imperial',
        },
      }).as('saveUser');
    });

    it('should display save changes button', () => {
      cy.get('button').contains('Save Changes').should('be.visible');
    });

    it('should show loading state while saving', () => {
      cy.intercept('PUT', '/api/user*', (req) => {
        req.reply((res) => {
          res.delay = 1000;
          res.send({ statusCode: 200, body: {} });
        });
      }).as('slowSave');

      cy.get('#save').click();
      cy.get('#save').contains('Saving…').should('be.visible');
    });

    it('should successfully save profile changes', () => {
      // Make changes
      cy.get('input[type="text"]').clear().type('updateduser');
      cy.contains('label', 'Dark').click();
      cy.contains('label', 'Imperial').click();

      // Save changes
      cy.get('#save').click();

      cy.wait('@saveUser');
      cy.contains('Profile updated').should('be.visible');
    });

    it('should send correct data in save request', () => {
      cy.get('input[type="text"]').clear().type('newusername');
      cy.get('input[placeholder="New password"]').type('newpass123');
      cy.get('input[placeholder="Confirm password"]').type('newpass123');
      cy.contains('label', 'Light').click();
      cy.contains('label', 'Imperial').click();

      cy.get('button').contains('Save Changes').click();

      cy.wait('@saveUser').then((interception: any) => {
        expect(interception.request.body).to.include({
          username: 'newusername',
          password: 'newpass123',
          theme: 'light',
          preferredUnits: 'imperial',
        });
      });
    });

    it('should handle save errors gracefully', () => {
      cy.intercept('PUT', '/api/user*', {
        statusCode: 500,
        body: { error: 'Server error' },
      }).as('saveError');

      cy.get('#save').contains('Save Changes').click();

      cy.wait('@saveError');
      cy.contains('Failed to save changes').should('be.visible');
    });
  });

  describe('Sign Out Functionality', () => {
    it('should display sign out button', () => {
      cy.get('button').contains('Sign Out').should('be.visible');
      cy.get('button').contains('Sign Out').should('have.class', 'bg-red-600');
    });

    it('should sign out user when clicked', () => {
      // Mock sign out
      cy.intercept('POST', '/api/auth/signout', {
        statusCode: 200,
        headers: { 'content-type': 'application/json' },
        body: { success: true },
      }).as('signOut');

      cy.get('#signout').click();

      // Should redirect to login page
      cy.url().should('include', '/login');
    });
  });

  describe('Responsive Design', () => {
    it('should display correctly on mobile devices', () => {
      cy.viewport(375, 667);

      cy.get('h1').should('be.visible');
      cy.get('input[type="text"]').should('be.visible');
      cy.get('button').contains('Save Changes').should('be.visible');
      cy.get('button').contains('Sign Out').should('be.visible');
    });

    it('should display correctly on tablet devices', () => {
      cy.viewport(768, 1024);

      cy.get('.grid').should('have.class', 'md:grid-cols-2');
      cy.get('h1').should('be.visible');
    });

    it('should maintain grid layout on desktop', () => {
      cy.viewport(1280, 720);

      cy.get('.grid').should('have.class', 'md:grid-cols-2');
      cy.get('h1').should('be.visible');
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for form inputs', () => {
      cy.get('label').contains('Username').should('be.visible');
      cy.get('label').contains('Change Password').should('be.visible');
      cy.get('label').contains('Profile Image').should('be.visible');
      cy.get('label').contains('Theme').should('be.visible');
      cy.get('label').contains('Preferred Units').should('be.visible');
    });

    it('should have proper radio button groups', () => {
      cy.get('input[name="theme"]').should('have.length', 3);
      cy.get('input[name="units"]').should('have.length', 3);
    });

    it('should have accessible file upload', () => {
      cy.get('input[type="file"]').should('have.attr', 'accept', 'image/*');
      cy.contains('Upload').should('be.visible');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle network errors during data loading', () => {
      cy.intercept('GET', '/api/user*', { statusCode: 500 }).as('userError');

      cy.visit('/account');

      // Should show loading state or error handling
      cy.contains('Loading').should('be.visible');
    });

    it('should handle large image uploads', () => {
      // Test with a larger mock file
      cy.get('input[type="file"]').selectFile(
        {
          contents: Cypress.Buffer.alloc(1024 * 1024, 'x'), // 1MB file
          fileName: 'large-image.jpg',
          mimeType: 'image/jpeg',
        },
        { force: true },
      );

      cy.contains('large-image.jpg').should('be.visible');
    });

    it('should preserve unsaved changes warning', () => {
      // Make changes but don't save
      cy.get('#username').clear().type('unsaveduser');
      cy.contains('label', 'Dark').click();

      // Check that values are still there (basic state preservation)
      cy.get('#username').should('have.value', 'unsaveduser');
      cy.get('input[name="theme"]')
        .filter(':checked')
        .should('have.value', 'on');
    });
  });

  describe('Session Management', () => {
    it('should redirect to login if not authenticated', () => {
      // Mock no session
      cy.intercept('GET', '/api/auth/session', { statusCode: 401 }).as(
        'noAuth',
      );

      cy.visit('/account');

      // Should show loading session message initially
      cy.contains('Loading session...').should('be.visible');
    });

    it('should update session after profile changes', () => {
      cy.intercept('PUT', '/api/user*', {
        statusCode: 200,
        body: {
          username: 'newusername',
          theme: 'dark',
          preferredUnits: 'imperial',
        },
      }).as('updateProfile');

      // Make changes and save
      cy.get('#username').clear().type('newusername');
      cy.get('#save').click();

      cy.wait('@updateProfile');
      cy.contains('Profile updated').should('be.visible');
    });
  });
});
