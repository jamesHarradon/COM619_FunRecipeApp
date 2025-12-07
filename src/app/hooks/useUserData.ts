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

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export const useUserData = () => {
  const { data: session, status, update } = useSession();
  const [userData, setUserData] = useState<any>({});
  const [loading, setLoading] = useState(false);

  // ----------------------------------------------------------
  // Fetch user data on login
  // ----------------------------------------------------------
  const fetchUserData = useCallback(async () => {
    if (session?.user && (session.user as any)?.username) {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/user?username=${encodeURIComponent((session.user as any).username)}`,
        );

        if (response.ok) {
          const data = await response.json();

          // Build image URL if present
          if (data.profileImage?.data) {
            data.imageUrl = `data:${data.profileImage.contentType};base64,${data.profileImage.data}`;
          }

          setUserData(data);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    }
  }, [session]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchUserData();
    }
  }, [status, fetchUserData]);

  // ----------------------------------------------------------
  // Update user data + update session
  // ----------------------------------------------------------
  const updateUserData = useCallback(
    async (updated: any) => {
      if (!session?.user) return null;
      setLoading(true);

      try {
        // 1. Hit your API route to update the DB
        const res = await fetch('/api/user', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updated),
        });

        if (!res.ok) {
          console.error('Failed to update user in backend');
          return null;
        }

        const newData = await res.json();

        // Build new image URL
        const newImageUrl = newData.profileImage?.data
          ? `data:${newData.profileImage.contentType};base64,${newData.profileImage.data}`
          : userData.imageUrl;

        // 2. Update local state
        setUserData({ ...newData, imageUrl: newImageUrl });

        // 3. Update session
        const sessionUpdate = await update({
          username: newData.username,
          theme: newData.theme,
          preferredUnits: newData.preferredUnits,
        });

        return sessionUpdate;
      } catch (err) {
        console.error('Error updating user:', err);
      } finally {
        setLoading(false);
      }
    },
    [session, update, userData],
  );

  return {
    userData,
    loading,
    session,
    updateUserData,
  };
};
