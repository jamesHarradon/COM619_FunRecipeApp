// app/profile/page.jsx (Next.js App Router)
// Pure JavaScript version (no TypeScript types)
// TailwindCSS required. Replace the avatar src with /public/avatar.jpg you add to your project.
'use client';
import Navbar from '../components/Navbar';
import { useUserData } from '../hooks/useUserData';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const router = useRouter();

  const { userData } = useUserData();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [theme, setTheme] = useState('light');
  const [units, setUnits] = useState('metric');

  // Update username when userData is loaded
  useEffect(() => {
    if (userData?.username) {
      setUsername(userData.username);
    }
  }, [userData]);

  const onUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAvatarUrl(url);
  };

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <main className="min-h-screen bg-white flex items-start">
        <section className="w-full max-w-6xl mx-auto px-6 sm:px-10 py-10">
          <h1 className="text-4xl sm:text-5xl font-semibold text-gray-900">
            Profile
          </h1>

          <div className="grid md:grid-cols-2 gap-10 mt-8">
            {/* Left column: identity & password */}
            <div>
              {/* Username */}
              <label className="block text-sm text-gray-700 mb-2">
                Username:
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
              />

              {/* Update Password */}
              <div className="mt-6">
                <label className="block text-sm text-gray-700 mb-2">
                  Update Password
                </label>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full mb-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
                />
                <input
                  type="password"
                  placeholder="Re-enter Password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
                />
              </div>

              {/* Avatar + Upload */}
              <div className="mt-8 flex items-center gap-4">
                <img
                  src={userData?.imageUrl || '/default-avatar.png'}
                  alt="Avatar preview"
                  className="h-16 w-16 rounded-full object-cover border border-gray-200"
                />

                <label className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 shadow-sm cursor-pointer hover:bg-gray-50">
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={onUpload}
                  />
                  <span className="text-sm">Upload</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="size-4 text-gray-700"
                  >
                    <path d="M12 16a1 1 0 0 0 1-1V8.41l1.3 1.3a1 1 0 1 0 1.4-1.42l-3-3a1 1 0 0 0-1.4 0l-3 3a1 1 0 0 0 1.4 1.42L11 8.4V15a1 1 0 0 0 1 1Z" />
                    <path d="M5 19a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2a1 1 0 0 1 .8.4l1.9 2.53A2 2 0 0 0 10.3 10h3.4a2 2 0 0 0 1.6-.8L17.1 7.4A1 1 0 0 1 17.9 7H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5Z" />
                  </svg>
                </label>
              </div>
            </div>

            {/* Right column: preferences & sign out */}
            <div className="grid grid-rows-[auto_1fr_auto]">
              {/* Theme */}
              <div className="mb-6">
                <p className="text-sm text-gray-700 mb-3">Theme:</p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <span className="h-3 w-3 rounded-full bg-green-600 inline-block" />
                    <input
                      type="radio"
                      name="theme"
                      className="sr-only"
                      checked={theme === 'light'}
                      onChange={() => setTheme('light')}
                    />
                    <span>Light Mode</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <span
                      className={`h-3 w-3 rounded-full ${theme === 'dark' ? 'bg-green-600' : 'bg-gray-300'}`}
                    />
                    <input
                      type="radio"
                      name="theme"
                      className="sr-only"
                      checked={theme === 'dark'}
                      onChange={() => setTheme('dark')}
                    />
                    <span>Dark Mode</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <span
                      className={`h-3 w-3 rounded-full ${theme === 'system' ? 'bg-green-600' : 'bg-gray-300'}`}
                    />
                    <input
                      type="radio"
                      name="theme"
                      className="sr-only"
                      checked={theme === 'system'}
                      onChange={() => setTheme('system')}
                    />
                    <span>Default</span>
                  </label>
                </div>
              </div>

              {/* Units */}
              <div>
                <p className="text-sm text-gray-700 mb-3">Preferred Units:</p>
                <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <span
                      className={`h-3 w-3 rounded-full ${units === 'metric' ? 'bg-green-600' : 'bg-gray-300'}`}
                    />
                    <input
                      type="radio"
                      name="units"
                      className="sr-only"
                      checked={units === 'metric'}
                      onChange={() => setUnits('metric')}
                    />
                    <span>Metric</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <span
                      className={`h-3 w-3 rounded-full ${units === 'imperial' ? 'bg-green-600' : 'bg-gray-300'}`}
                    />
                    <input
                      type="radio"
                      name="units"
                      className="sr-only"
                      checked={units === 'imperial'}
                      onChange={() => setUnits('imperial')}
                    />
                    <span>Imperial</span>
                  </label>
                </div>
              </div>

              {/* Sign out button */}
              <div className="mt-10 flex md:justify-end">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-md bg-red-600 px-5 py-2.5 text-white font-medium shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600"
                  onClick={async () => {
                    try {
                      await signOut({
                        callbackUrl: '/', // Redirect to home page after sign out
                        redirect: true,
                      });
                      toast.success('Logged out successfully');
                    } catch (error) {
                      toast.error('Error logging out');
                      console.error('Sign out error:', error);
                    }
                  }}
                >
                  Sign Out
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="size-5"
                  >
                    <path d="M13 5a1 1 0 1 0-2 0v6a1 1 0 0 0 1 1h6a1 1 0 1 0 0-2h-5V5Z" />
                    <path d="M7 4a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-1a1 1 0 1 0-2 0v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v1a1 1 0 1 0 2 0V7a3 3 0 0 0-3-3H7Z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
