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
