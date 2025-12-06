import { SessionProvider } from 'next-auth/react';

/** @type { import('@storybook/nextjs-vite').Preview } */
const preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },

    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/',
        query: {},
      },
    },
  },

  decorators: [
    (Story, context) => {
      // Default session for stories
      const defaultSession = {
        user: {
          id: '1',
          name: 'John Doe',
          email: 'john.doe@example.com',
          image: 'https://via.placeholder.com/40',
        },
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };

      return (
        <SessionProvider session={context.parameters.session || defaultSession}>
          <Story />
        </SessionProvider>
      );
    },
  ],
};

export default preview;
