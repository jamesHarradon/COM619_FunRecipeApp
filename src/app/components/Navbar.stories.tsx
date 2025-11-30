// eslint-disable-next-line storybook/no-renderer-packages
import type { Meta, StoryObj } from '@storybook/react';
import Navbar from './Navbar';

// Mock session data for different states
const mockSessionLoggedOut = null;

const mockSessionLoggedIn = {
  user: {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    image: 'https://via.placeholder.com/40',
  },
  expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
};

const mockSessionAdminUser = {
  user: {
    id: '2',
    name: 'Admin User',
    email: 'admin@example.com',
    image: 'https://via.placeholder.com/40',
  },
  expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
};

// Mock user data hook - handled by Storybook parameters instead

const meta: Meta<typeof Navbar> = {
  title: 'Components/Navbar',
  component: Navbar,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The main navigation bar component that provides site navigation and user profile access.',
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
  argTypes: {
    // Add any props if your Navbar component accepts them
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Story: Logged Out User
export const LoggedOut: Story = {
  name: 'Logged Out State',
  parameters: {
    session: null,
    docs: {
      description: {
        story:
          'Navbar appearance when no user is logged in. Shows login/register options in ProfileDropdown.',
      },
    },
  },
};

// Story: Logged In User
export const LoggedIn: Story = {
  name: 'Logged In State',
  parameters: {
    session: mockSessionLoggedIn,
    docs: {
      description: {
        story:
          'Navbar appearance when a regular user is logged in. Shows user profile and account options.',
      },
    },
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
            background: '#1a1a1a',
            color: '#ffffff',
            '--background': '#1a1a1a',
            '--foreground': '#ffffff',
          } as React.CSSProperties
        }
      >
        <Story />
      </div>
    ),
  ],
  parameters: {
    session: mockSessionLoggedIn,
    docs: {
      description: {
        story: 'Navbar appearance with dark theme styling.',
      },
    },
  },
};

// Story: Mobile Responsive (Narrow Viewport)
export const Mobile: Story = {
  name: 'Mobile View',
  decorators: [
    (Story: any) => (
      <div style={{ maxWidth: '375px', margin: '0 auto' }}>
        <Story />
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
        story: 'Navbar appearance on mobile devices with narrow viewport.',
      },
    },
  },
};
