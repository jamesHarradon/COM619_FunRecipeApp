'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export const useUserData = () => {
  const { data: session, status } = useSession();
  const [userData, setUserData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (session?.user && (session.user as any)?.username) {
        setLoading(true);
        try {
          const response = await fetch(
            `/api/user?username=${encodeURIComponent((session.user as any).username)}`,
          );
          if (response.ok) {
            const userData = await response.json();
            if (userData.profileImage && userData.profileImage.data) {
              const imageUrl = `data:${userData.profileImage.contentType};base64,${userData.profileImage.data}`;
              userData.imageUrl = imageUrl;
              setUserData(userData);
            }
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    if (status === 'authenticated') {
      fetchUserData();
    }
  }, [session, status]);

  return { userData, loading, session };
};
