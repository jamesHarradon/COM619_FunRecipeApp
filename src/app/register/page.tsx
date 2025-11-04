'use client';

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
      const res = await fetch('/api/register', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        setError('Failed to register');
        toast.error('Registration failed');
        return;
      }

      toast.success('Account created');
      router.push('/login');
    } catch {
      toast.error('Something went wrong');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)] text-[var(--foreground)]">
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
