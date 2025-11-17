'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUserData } from '../hooks/useUserData';
import { useSession, signOut } from 'next-auth/react';
import Image from 'next/image';

const Navbar: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { userData } = useUserData();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleRedirect = (path: string) => {
    router.push(path);
    setDropdownOpen(false);
  };

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push('/login');
  };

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
        <button
          onClick={() => router.push('/')}
          style={{ ...navButtonStyle, color: 'var(--nav-text)' }}
        >
          Home
        </button>
        <button
          onClick={() => router.push('/search')}
          style={{ ...navButtonStyle, color: 'var(--nav-text)' }}
        >
          Find Recipes
        </button>
        <button
          onClick={() => router.push('/my-recipes')}
          style={{ ...navButtonStyle, color: 'var(--nav-text)' }}
        >
          My Recipes
        </button>
        <button
          onClick={() => router.push('/about-us')}
          style={{ ...navButtonStyle, color: 'var(--nav-text)' }}
        >
          About Us
        </button>
      </div>

      {/* Right Side - Profile / Auth Avatar */}
      <div
        style={{
          position: 'relative',
          width: '48px',
          height: '48px',
          cursor: 'pointer',
        }}
      >
        {status === 'authenticated' && session ? (
          <>
            <Image
              src={(userData as any)?.imageUrl || '/images/default-avatar.png'}
              onClick={() => setDropdownOpen(!dropdownOpen)}
              width={48}
              height={48}
              alt="User avatar"
              className="h-12 w-12 rounded-full object-cover"
              priority
            />
            {dropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: '0',
                  top: '70px',
                  minWidth: '200px',
                  marginRight: '0px',
                  background: 'var(--colour1)',
                  borderRadius: '8px',
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
                  zIndex: 50,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '12px',
                    borderBottom: '1px solid var(--foreground)',
                    color: 'var(--foreground)',
                    fontWeight: 600,
                  }}
                >
                  {session.user.username}
                </div>
                <DropdownButton onClick={() => handleRedirect('/my-recipes')}>
                  My Recipes
                </DropdownButton>
                <DropdownButton onClick={() => handleRedirect('/account')}>
                  Settings
                </DropdownButton>
                <DropdownButton onClick={() => handleRedirect('/favourites')}>
                  Favourites
                </DropdownButton>
                <DropdownButton onClick={handleSignOut} red>
                  Sign Out
                </DropdownButton>
              </div>
            )}
          </>
        ) : status === 'loading' ? null : (
          <Image
            src="/images/default-avatar.png"
            onClick={() => router.push('/login')}
            width={48}
            height={48}
            alt="Default avatar"
            className="h-12 w-12 rounded-full object-cover"
            priority
          />
        )}
      </div>
    </nav>
  );
};

const navButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  textAlign: 'center',
  fontFamily: 'Acme, sans-serif',
  fontSize: '32px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: 'normal',
  cursor: 'pointer',
};

const DropdownButton: React.FC<{
  onClick: () => void;
  red?: boolean;
  children: React.ReactNode;
}> = ({ onClick, red = false, children }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        textAlign: 'left',
        padding: '12px 16px',
        background: isHovered ? 'var(--nav-text)' : 'none',
        border: 'none',
        color: red
          ? '#FF0000'
          : isHovered
            ? 'var(--nav-bg)'
            : 'var(--foreground)',
        cursor: 'pointer',
        transition: 'background 0.2s, color 0.2s',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
    </button>
  );
};

export default Navbar;
