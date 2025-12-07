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
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import ProfileDropdown from './ProfileDropdown';

const Navbar: React.FC = () => {
  const router = useRouter();
  return (
    <nav
      style={{
        background: 'var(--nav-bg)',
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
          color: 'var(--nav-text)',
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
  color: 'var(--nav-text)',
  textAlign: 'center',
  fontFamily: 'Acme, sans-serif',
  fontSize: '32px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: 'normal',
  cursor: 'pointer',
};

export default Navbar;
