'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserData } from '../hooks/useUserData';
import { useSession, signOut } from 'next-auth/react';
import Image from 'next/image';

const Navbar: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { userData } = useUserData();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Detect dark mode
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
    };

    checkDarkMode();
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', checkDarkMode);

    return () => mediaQuery.removeEventListener('change', checkDarkMode);
  }, []);

  const handleRedirect = (path: string) => {
    router.push(path);
    setDropdownOpen(false);
  };

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push('/login');
  };

  const navBg = isDark ? '#8D8D8D' : '#333232';
  const navText = isDark ? '#333232' : '#FFFFFF';
  const dropdownBg = isDark ? '#8D8D8D' : '#333232';
  const dropdownText = isDark ? '#333232' : '#FFFFFF';

  return (
    <nav
      style={{
        background: navBg,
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
          color: navText,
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
          style={{ ...navButtonStyle, color: navText }}
        >
          Home
        </button>
        <button
          onClick={() => router.push('/search')}
          style={{ ...navButtonStyle, color: navText }}
        >
          Find Recipes
        </button>
        <button
          onClick={() => router.push('/my-recipes')}
          style={{ ...navButtonStyle, color: navText }}
        >
          My Recipes
        </button>
        <button
          onClick={() => router.push('/about-us')}
          style={{ ...navButtonStyle, color: navText }}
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
                  background: dropdownBg,
                  borderRadius: '8px',
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
                  zIndex: 50,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '12px',
                    borderBottom: `1px solid ${isDark ? '#666' : '#333'}`,
                    color: dropdownText,
                    fontWeight: 600,
                  }}
                >
                  {session.user.username}
                </div>
                <DropdownButton
                  onClick={() => handleRedirect('/my-recipes')}
                  isDark={isDark}
                >
                  My Recipes
                </DropdownButton>
                <DropdownButton
                  onClick={() => handleRedirect('/account')}
                  isDark={isDark}
                >
                  Settings
                </DropdownButton>
                <DropdownButton
                  onClick={() => handleRedirect('/favourites')}
                  isDark={isDark}
                >
                  Favourites
                </DropdownButton>
                <DropdownButton onClick={handleSignOut} red isDark={isDark}>
                  Sign Out
                </DropdownButton>
              </div>
            )}
          </>
        ) : status === 'loading' ? (
          <Image
            src="/images/default-avatar.png"
            onClick={() => router.push('/login')}
            width={48}
            height={48}
            alt="Default avatar"
            className="h-12 w-12 rounded-full object-cover"
            priority
          />
        ) : null}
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
  isDark: boolean;
  children: React.ReactNode;
}> = ({ onClick, red = false, isDark, children }) => {
  const textColor = red ? '#FF0000' : isDark ? '#333232' : '#FFFFFF';
  const hoverBg = isDark ? '#a0a0a0' : '#1a1a1a';

  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        textAlign: 'left',
        padding: '12px 16px',
        background: 'none',
        border: 'none',
        color: textColor,
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = hoverBg)}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
    >
      {children}
    </button>
  );
};

export default Navbar;
