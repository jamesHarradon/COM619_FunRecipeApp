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

'use client';

import { signIn } from 'next-auth/react';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirm, setConfirm] = useState<string>('');
  const [error, setError] = useState<string>('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (password !== confirm) {
      setError('Passwords do not match');
      toast.error('Passwords do not match');
      return;
    }

    try {
      // Replace with your own registration endpoint
      const res = await fetch('/api/user', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        setError('Failed to register');
        toast.error('Registration failed');
        return;
      }

      toast.success('Account created');

      const result = await signIn('credentials', {
        redirect: false,
        username,
        password,
      });

      if (result?.error) {
        setError('Invalid username or password');
        toast.error('Login failed');
        return;
      }

      router.push('/');
    } catch {
      toast.error('Something went wrong');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--login-bg)] text-[var(--foreground)]">
      <div className="w-full max-w-sm rounded-xl shadow-xl p-10 bg-[var(--colour1)]">
        <div className="flex flex-col items-center space-y-6">
          {/* Back Arrow */}
          <button
            className="self-start text-xl mb-2 hover:opacity-80"
            onClick={() => router.back()}
          >
            ←
          </button>

          <h1 className="text-4xl font-serif italic tracking-wider text-[var(--foreground)]">
            FunRecipe
          </h1>

          <form className="w-full space-y-4" onSubmit={handleSubmit}>
            <div>
              <input
                type="text"
                id="username"
                required
                placeholder="Username"
                className="block w-full px-4 py-3 border rounded-lg placeholder:text-[var(--foreground)] text-sm bg-[var(--colour1)] border-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div>
              <input
                type="password"
                id="password"
                required
                placeholder="Password"
                className="block w-full px-4 py-3 border rounded-lg placeholder:text-[var(--foreground)] text-sm bg-[var(--colour1)] border-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <input
                type="password"
                id="confirm-password"
                required
                placeholder="Re-enter Password"
                className="block w-full px-4 py-3 border rounded-lg placeholder:text-[var(--foreground)] text-sm bg-[var(--colour1)] border-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition"
            >
              Register
            </button>
          </form>

          <p className="mt-4 text-sm text-[var(--foreground)]">
            Already have an account?{' '}
            <a href="/login" className="text-[var(--hyperLink)] font-medium">
              Login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
