'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import ProfileDropdown from './ProfileDropdown';

const Navbar: React.FC = () => {
  const router = useRouter();

  return (
    <nav
      style={{
        background: 'var(--colour1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.5rem 2rem',
        height: '70px',
        position: 'relative',
      }}
    >
      {/* Left Side - Logo */}
      <div
        onClick={() => router.push('/')}
        style={{
          color: 'var(--foreground)',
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
        <button onClick={() => router.push('/')} style={navButtonStyle}>
          Home
        </button>
        <button onClick={() => router.push('/search')} style={navButtonStyle}>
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
        <button onClick={() => router.push('/api-docs')} style={navButtonStyle}>
          API Docs
        </button>
      </div>

      {/* Right Side - Profile Placeholder */}
      <div>
        <ProfileDropdown />
      </div>
    </nav>
  );
};

const navButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--foreground)',
  textAlign: 'center',
  fontFamily: 'Acme, sans-serif',
  fontSize: '32px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: 'normal',
  cursor: 'pointer',
};

export default Navbar;
