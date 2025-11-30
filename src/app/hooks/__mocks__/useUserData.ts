// Mock for useUserData hook used in Storybook stories
export const useUserData = () => ({
  userData: {
    name: 'John Doe',
    email: 'john.doe@example.com',
    profileImage: 'https://via.placeholder.com/40',
    theme: 'light',
  },
  loading: false,
  error: null,
});
