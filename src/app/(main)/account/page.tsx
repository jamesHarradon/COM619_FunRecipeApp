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

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import toast, { Toaster } from 'react-hot-toast';
import { useTheme } from '../../theme';
import Image from 'next/image';
import { useUserData } from '../../hooks/useUserData';

interface ProfileImage {
  data: string;
  contentType: string;
}

interface UserResponse {
  username: string;
  profileImage?: ProfileImage;
  theme?: 'light' | 'dark' | 'default';
  preferredUnits?: 'metric' | 'imperial' | 'default';
}

/* Convert File -> Base64 (data URL) */
const fileToDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, update } = useSession();
  const { setTheme: setAppTheme, applyTheme } = useTheme();
  const { userData, loading: hookLoading } = useUserData();

  // ============================
  // State
  // ============================
  const [user, setUser] = useState<UserResponse | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark' | 'default'>('default');
  const [units, setUnits] = useState<'metric' | 'imperial' | 'default'>(
    'default',
  );

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarData, setAvatarData] = useState<string | null>(null);
  const [avatarName, setAvatarName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // ============================
  // Load user data on mount (via hook)
  // ============================
  useEffect(() => {
    // If hook hasn't provided userData yet, do nothing.
    if (!userData || !userData.username) return;

    const data = userData as unknown as UserResponse;
    setUser(data);
    setUsername(data.username);

    const userTheme = data.theme ?? 'default';
    setTheme(userTheme);
    setUnits(data.preferredUnits ?? 'default');

    if ((data as any).imageUrl) {
      setAvatarPreview((data as any).imageUrl);
    } else if (data.profileImage?.data) {
      const url = `data:${data.profileImage.contentType};base64,${data.profileImage.data}`;
      setAvatarPreview(url);
    }
  }, [userData]);

  // ============================
  // Preview theme changes immediately (before saving)
  // ============================
  useEffect(() => {
    setAppTheme(theme);
  }, [theme, setAppTheme]);

  // ============================
  // Upload avatar handler
  // ============================
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const dataUrl = await fileToDataURL(file);
    setAvatarPreview(dataUrl);
    setAvatarData(dataUrl);

    // Truncate long file names
    const maxLength = 20;
    let name = file.name;
    if (name.length > maxLength) {
      name = name.slice(0, maxLength - 3) + '...';
    }
    setAvatarName(name);
  };

  // ============================
  // Save handler
  // ============================
  const handleSave = async () => {
    if (!session?.user?.username) return;

    if (password && password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }

    setSaving(true);

    // Build the request body
    const body: any = {
      username,
      theme,
      preferredUnits: units,
    };

    if (password) body.password = password;
    if (avatarData) body.profileImage = avatarData;

    try {
      // NOTE: exact endpoint & query param kept (no shortcut)
      const res = await fetch(
        `/api/user?username=${encodeURIComponent(session.user.username)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      );

      if (!res.ok) {
        const error = await res.json().catch(() => null);
        console.error('Save failed:', error);
        toast.error('Failed to save changes');
        setSaving(false);
        return;
      }

      const updated: UserResponse & { profileImage?: ProfileImage } =
        await res.json();
      console.log('Updated user:', updated);

      // Keep local copy of user
      setUser(updated);

      // Update local state
      const savedTheme = updated.theme ?? 'default';
      setTheme(savedTheme);
      setUnits(updated.preferredUnits ?? 'default');

      // Update avatar preview (in case backend transformed image)
      if (updated.profileImage?.data) {
        const url = `data:${updated.profileImage.contentType};base64,${updated.profileImage.data}`;
        setAvatarPreview(url);
      }

      // -------------------------
      // Update session (exact same behaviour as original page)
      // -------------------------
      const sessionUpdate = await update({
        username: updated.username,
        theme: updated.theme,
        preferredUnits: updated.preferredUnits,
      });

      console.log('Session updated:', sessionUpdate);

      // Force apply theme after a small delay to ensure session is propagated
      setTimeout(() => {
        applyTheme(savedTheme);
        console.log('Theme applied:', savedTheme);
      }, 100);

      toast.success('Profile updated');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  // ============================
  // Sign out handler
  // ============================
  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push('/login');
  };

  // ============================
  // Loading states
  // ============================
  if (!session) {
    return (
      <div className="p-10 text-center text-xl text-[var(--foreground)]">
        Loading session...
      </div>
    );
  }

  if (hookLoading || !user) {
    return (
      <div className="p-10 text-center text-xl text-[var(--foreground)]">
        Loading profile...
      </div>
    );
  }

  // ============================
  // UI
  // ============================
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-10">Account Settings</h1>

        <div className="grid md:grid-cols-2 gap-10">
          {/* LEFT COLUMN */}
          <div>
            <label className="block text-sm mb-2">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md border px-3 py-2 bg-[var(--colour1)] text-[var(--foreground)]"
            />

            <div className="mt-6">
              <label className="block text-sm mb-2">Change Password</label>
              <input
                type="password"
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border mb-3 px-3 py-2 bg-[var(--colour1)] text-[var(--foreground)]"
              />
              <input
                type="password"
                placeholder="Confirm password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-md border px-3 py-2 bg-[var(--colour1)] text-[var(--foreground)]"
              />
            </div>

            <div className="mt-6">
              <label className="block text-sm mb-2">Profile Image</label>
              <div className="flex items-center gap-4">
                <Image
                  src={avatarPreview || '/images/default-avatar.png'}
                  alt="User avatar"
                  width={64}
                  height={64}
                  className="h-16 w-16 rounded-full object-cover border"
                />
                <label className="relative inline-block cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute left-0 top-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleUpload}
                  />
                  <div className="bg-[#78C047] text-white px-4 py-2 rounded-md hover:bg-[#6daa3d]">
                    Upload
                  </div>
                </label>

                {avatarName && (
                  <span className="ml-2 max-w-[120px] truncate">
                    {avatarName}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div>
            <div className="mb-8">
              <label className="block text-sm mb-3">Theme</label>
              <div className="flex gap-6">
                {['default', 'light', 'dark'].map((t) => (
                  <label
                    key={t}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      id={t}
                      type="radio"
                      name="theme"
                      checked={theme === t}
                      onChange={() => setTheme(t as any)}
                      className="h-4 w-4 border-gray-300 focus:ring-[#78C047] accent-[#78C047]"
                    />
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </label>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-sm mb-3">Preferred Units</label>
              <div className="flex gap-6">
                {['metric', 'imperial', 'default'].map((u) => (
                  <label
                    key={u}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      id={u}
                      type="radio"
                      name="units"
                      checked={units === u}
                      onChange={() => setUnits(u as any)}
                      className="h-4 w-4 border-gray-300 focus:ring-[#78C047] accent-[#78C047]"
                    />
                    {u.charAt(0).toUpperCase() + u.slice(1)}
                  </label>
                ))}
              </div>
            </div>

            <button
              id="signout"
              onClick={handleSignOut}
              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-md"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="mt-12 flex justify-end">
          <button
            id="save"
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 text-white font-semibold rounded-lg shadow"
            style={{ backgroundColor: '#78C047' }}
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
      <Toaster
        position="bottom-center"
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{}}
        toasterId="default"
        toastOptions={{
          // Define default options
          className: '',
          duration: 5000,
          removeDelay: 1000,
          style: {
            background: '#363636',
            color: '#fff',
          },

          // Default options for specific types
          success: {
            duration: 3000,
            iconTheme: {
              primary: 'green',
              secondary: 'black',
            },
          },
        }}
      />
    </div>
  );
}
