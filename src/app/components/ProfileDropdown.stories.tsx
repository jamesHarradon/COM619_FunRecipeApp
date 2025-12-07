/*
 * Copyright (C) 2024 FunRecipe
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

// eslint-disable-next-line storybook/no-renderer-packages
import type { Meta, StoryObj } from '@storybook/react';
import ProfileDropdown from './ProfileDropdown';

// Mock session data for different states
const mockSessionLoggedOut = null;

const mockSessionLoggedIn = {
  user: {
    id: '1',
    username: 'johndoe',
    name: 'John Doe',
    email: 'john.doe@example.com',
    image: 'https://via.placeholder.com/48',
  },
  expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
};

const mockSessionWithLongName = {
  user: {
    id: '2',
    username: 'verylongusernamethatmightoverflow',
    name: 'Very Long Username That Might Overflow',
    email: 'verylongusername@example.com',
    image: 'https://via.placeholder.com/48',
  },
  expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
};

const mockSessionNoImage = {
  user: {
    id: '3',
    username: 'noimage',
    name: 'No Image User',
    email: 'noimage@example.com',
    image: null,
  },
  expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
};

const meta: Meta<typeof ProfileDropdown> = {
  title: 'Components/ProfileDropdown',
  component: ProfileDropdown,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A dropdown component that displays user profile information and navigation options. Shows different states based on authentication status.',
      },
    },
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {},
  decorators: [
    (Story: any) => (
      <div
        style={{
          minHeight: '300px',
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '20px',
          background: 'var(--background, #ffffff)',
        }}
      >
        <div style={{ position: 'relative' }}>
          <Story />
        </div>
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

// Story: Dropdown Open
export const DropdownOpen: Story = {
  name: 'Dropdown Open',
  parameters: {
    session: mockSessionLoggedIn,
    docs: {
      description: {
        story:
          'ProfileDropdown with dropdown menu open, showing user info and navigation options.',
      },
    },
  },
  play: async ({ canvasElement }: { canvasElement: any }) => {
    // Auto-click to open dropdown for demonstration
    const avatar = canvasElement.querySelector('img');
    if (avatar) {
      setTimeout(() => {
        (avatar as HTMLElement).click();
      }, 100);
    }
  },
};

// Story: Long Username
export const LongUsername: Story = {
  name: 'Long Username',
  parameters: {
    session: mockSessionWithLongName,
    docs: {
      description: {
        story:
          'ProfileDropdown with a very long username to test text overflow handling.',
      },
    },
  },
  play: async ({ canvasElement }: { canvasElement: any }) => {
    const avatar = canvasElement.querySelector('img');
    if (avatar) {
      setTimeout(() => {
        (avatar as HTMLElement).click();
      }, 100);
    }
  },
};

// Story: Dark Theme
export const DarkTheme: Story = {
  name: 'Dark Theme',
  decorators: [
    (Story: any) => (
      <div
        style={
          {
            minHeight: '300px',
            display: 'flex',
            justifyContent: 'flex-end',
            padding: '20px',
            background: '#1a1a1a',
            color: '#ffffff',
            '--background': '#1a1a1a',
            '--foreground': '#ffffff',
            '--background-elevated': '#2a2a2a',
            '--default-font-color': '#ffffff',
          } as React.CSSProperties
        }
      >
        <div style={{ position: 'relative' }}>
          <Story />
        </div>
      </div>
    ),
  ],
  parameters: {
    session: mockSessionLoggedIn,
    docs: {
      description: {
        story: 'ProfileDropdown with dark theme styling.',
      },
    },
  },
  play: async ({ canvasElement }: { canvasElement: any }) => {
    const avatar = canvasElement.querySelector('img');
    if (avatar) {
      setTimeout(() => {
        (avatar as HTMLElement).click();
      }, 100);
    }
  },
};

// Story: Mobile View
export const Mobile: Story = {
  name: 'Mobile View',
  decorators: [
    (Story: any) => (
      <div
        style={{
          minHeight: '250px',
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '10px',
          background: 'var(--background, #ffffff)',
          maxWidth: '375px',
          margin: '0 auto',
        }}
      >
        <div style={{ position: 'relative' }}>
          <Story />
        </div>
      </div>
    ),
  ],
  parameters: {
    session: mockSessionLoggedIn,
    viewport: {
      defaultViewport: 'mobile1',
    },
    docs: {
      description: {
        story:
          'ProfileDropdown optimized for mobile viewport. Tests responsive behavior.',
      },
    },
  },
  play: async ({ canvasElement }: { canvasElement: any }) => {
    const avatar = canvasElement.querySelector('img');
    if (avatar) {
      setTimeout(() => {
        (avatar as HTMLElement).click();
      }, 100);
    }
  },
};

// Story: Custom Styling Demo
export const CustomStyling: Story = {
  name: 'Custom Styling',
  decorators: [
    (Story: any) => (
      <div
        style={
          {
            minHeight: '300px',
            display: 'flex',
            justifyContent: 'flex-end',
            padding: '20px',
            background: '#2c3e50',
            color: '#ecf0f1',
            '--background': '#34495e',
            '--foreground': '#ecf0f1',
            '--background-elevated': '#3498db',
            '--default-font-color': '#ecf0f1',
          } as React.CSSProperties
        }
      >
        <div style={{ position: 'relative' }}>
          <Story />
        </div>
      </div>
    ),
  ],
  parameters: {
    session: mockSessionLoggedIn,
    docs: {
      description: {
        story:
          'ProfileDropdown with custom CSS variables demonstrating theming capabilities.',
      },
    },
  },
  play: async ({ canvasElement }: { canvasElement: any }) => {
    const avatar = canvasElement.querySelector('img');
    if (avatar) {
      setTimeout(() => {
        (avatar as HTMLElement).click();
      }, 100);
    }
  },
};
