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

    router.push('/');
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
