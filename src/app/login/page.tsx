'use client';

import { signIn } from 'next-auth/react';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = await signIn<'credentials'>('credentials', {
      redirect: false,
      username,
      password,
    });

    if (result?.error) {
      setError('Invalid username or password');
      toast.error('Login failed');
    } else {
      window.location.href = '/my-recipes';
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--login-bg)] text-[var(--foreground)]">
      <div className="w-full max-w-sm rounded-xl shadow-xl p-10 bg-[var(--colour1)]">
        <div className="flex flex-col items-center space-y-6">
          <h1 className="text-4xl font-serif italic tracking-wider text-[var(--foreground)]">
            FunRecipe
          </h1>

          <form className="w-full space-y-4" onSubmit={handleSubmit}>
            <div>
              <input
                type="text"
                id="username"
                required
                className="block w-full px-4 py-3 border rounded-lg placeholder:text-[var(--foreground)] text-sm bg-[var(--colour1)] border-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div>
              <input
                type="password"
                id="password"
                required
                className="block w-full px-4 py-3 border rounded-lg placeholder:text-[var(--foreground)] text-sm bg-[var(--colour1)] border-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="text-right">
              <a href="#" className="text-xs text-[var(--hyperLink)]">
                Forgotten Password?
              </a>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition"
            >
              Login
            </button>
          </form>

          <p className="mt-4 text-sm text-[var(--foreground)]">
            Do not have an account?{' '}
            <a href="/register" className="text-[var(--hyperLink)] font-medium">
              Create
            </a>
          </p>

          <a
            href="#"
            className="flex items-center text-sm text-[var(--foreground)] hover:text-gray-900 transition mt-4"
            onClick={(e) => {
              e.preventDefault();
              router.push('/');
            }}
          >
            Continue as Guest
            <span className="ml-1 text-lg leading-none">&rarr;</span>
          </a>
        </div>
      </div>
    </div>
  );
}
