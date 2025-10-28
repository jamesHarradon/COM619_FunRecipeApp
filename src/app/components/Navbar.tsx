'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useUserData } from '../hooks/useUserData';
import { useSession } from 'next-auth/react';

const Navbar: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { userData } = useUserData();

  return (
    <nav
      style={{
        background: '#333232',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.5rem 2rem',
        height: '70px',
      }}
    >
      {/* Left Side - Logo */}
      <div
        onClick={() => router.push('/dashboard')}
        style={{
          color: '#FFF',
          fontFamily: 'jsMath-cmti10, serif',
          fontSize: '48px',
          fontStyle: 'normal',
          fontWeight: 500,
          lineHeight: 'normal',
          cursor: 'pointer',
        }}
      >
        <em>FunRecipe</em>
      </div>

      {/* Center - Navigation Buttons */}
      <div
        style={{
          display: 'flex',
          gap: '2rem',
          alignItems: 'center',
        }}
      >
        <button
          onClick={() => router.push('/dashboard')}
          style={navButtonStyle}
        >
          Home
        </button>
        <button
          onClick={() => router.push('/find-recipes')}
          style={navButtonStyle}
        >
          Find Recipes
        </button>
        <button
          onClick={() => router.push('/my-recipes')}
          style={navButtonStyle}
        >
          My Recipes
        </button>
        <button onClick={() => router.push('/about-us')} style={navButtonStyle}>
          About Us
        </button>
      </div>

      {/* Right Side - Profile Placeholder */}
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          cursor: 'pointer',
        }}
      >
        {status == 'authenticated' ? (
          <img
            src={(userData as any)?.imageUrl || '/default-avatar.png'}
            onClick={() => router.push('/account')}
            alt="User avatar"
            className="h-12 w-12 rounded-full object-cover"
          />
        ) : null}
      </div>
    </nav>
  );
};

const navButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#FFF',
  textAlign: 'center',
  fontFamily: 'Acme, sans-serif',
  fontSize: '32px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: 'normal',
  cursor: 'pointer',
};

export default Navbar;
