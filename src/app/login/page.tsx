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

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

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

    router.push(result?.url ?? '/my-recipes');
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--login-bg)] text-[var(--foreground)]">
      <div className="w-full max-w-sm rounded-xl shadow-xl p-10 bg-[var(--colour1)]">
        <div className="flex flex-col items-center space-y-6">
          <h1 className="text-4xl font-serif italic tracking-wider text-[var(--foreground)]">
            FunRecipe
          </h1>

          <form className="w-full space-y-4" onSubmit={handleSubmit}>
            <input
              type="text"
              id="username"
              required
              className="block w-full px-4 py-3 border rounded-lg bg-[var(--colour1)] border-[var(--foreground)]"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <input
              type="password"
              id="password"
              required
              className="block w-full px-4 py-3 border rounded-lg bg-[var(--colour1)] border-[var(--foreground)]"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-green-500 text-white"
            >
              Login
            </button>
          </form>

          <p className="mt-4 text-sm">
            Do not have an account?{' '}
            <a href="/register" className="text-[var(--hyperLink)] font-medium">
              Create
            </a>
          </p>

          <a
            href="#"
            className="mt-4 text-sm"
            onClick={(e) => {
              e.preventDefault();
              router.push('/');
            }}
          >
            Continue as Guest →
          </a>
        </div>
      </div>
    </div>
  );
}
