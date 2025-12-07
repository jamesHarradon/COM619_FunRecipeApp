import React, { useState, CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { useUserData } from '../hooks/useUserData';
import { useSession, signOut } from 'next-auth/react';
import Image from 'next/image';

const ProfileDropdown: React.FC = () => {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { userData } = useUserData();
  const { data: session, status } = useSession();

  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const handleMenuItemClick = (path: string) => {
    router.push(path);
    setIsDropdownOpen(false); // Close the dropdown after navigation
  };

  // Helper for hover effects
  const onHover = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    color: string,
  ) => {
    e.currentTarget.style.backgroundColor = color;
  };

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push('/login'); // redirect after logout
  };

  return (
    <div style={{ position: 'relative' }}>
      {status === 'authenticated' && session ? (
        <>
          {/* Profile Avatar / Toggle Button */}
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: '#777',
              cursor: 'pointer',
            }}
          >
            <Image
              src={(userData as any)?.imageUrl || '/images/default-avatar.png'}
              onClick={toggleDropdown}
              width={48}
              height={48}
              alt="User avatar"
              className="h-12 w-12 rounded-full object-cover"
            />
          </div>

          {/* The Dropdown Menu */}
          {isDropdownOpen && (
            <div style={dropdownMenuStyle}>
              {/* Top Section: Avatar and Name */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.75rem 1rem', // Padding for this section
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    marginRight: '0.75rem',
                    backgroundColor: '#eee', // Fallback background
                  }}
                >
                  <div style={{ position: 'relative', width: 40, height: 40 }}>
                    <Image
                      src={
                        (userData as any)?.imageUrl ||
                        '/images/default-avatar.png'
                      }
                      alt="User Avatar"
                      fill
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                </div>
                <span
                  style={{
                    color: 'var(--default-font-color)',
                    fontSize: '16px',
                    fontWeight: 500,
                  }}
                >
                  {session.user.username}
                </span>
              </div>
              <button
                style={dropdownItemStyle}
                onMouseEnter={(e) => onHover(e, 'var(--background-elevated)')}
                onMouseLeave={(e) => onHover(e, 'var(--background)')}
                onClick={() => handleMenuItemClick('/my-recipes')}
              >
                My Recipes
              </button>
              <button
                style={dropdownItemStyle}
                onMouseEnter={(e) => onHover(e, 'var(--background-elevated)')}
                onMouseLeave={(e) => onHover(e, 'var(--background)')}
                onClick={() => handleMenuItemClick('/account')}
              >
                Settings
              </button>
              <button
                style={dropdownItemStyle}
                onMouseEnter={(e) => onHover(e, 'var(--background-elevated)')}
                onMouseLeave={(e) => onHover(e, 'var(--background)')}
                onClick={() => handleMenuItemClick('/favourites')}
              >
                Favourites
              </button>
              <button
                style={dropdownItemStyle}
                onMouseEnter={(e) => onHover(e, 'var(--background-elevated)')}
                onMouseLeave={(e) => onHover(e, 'var(--background)')}
                onClick={() => handleMenuItemClick('/api-docs')}
              >
                API Docs
              </button>
              {/* Logout button with red text */}
              <div
                style={{
                  borderTop: '1px solid var(--foreground)',
                  margin: '0.5rem 0',
                }}
              ></div>
              <button
                style={{ ...dropdownItemStyle, color: '#f55' }}
                onMouseEnter={(e) => onHover(e, 'var(--background-elevated)')}
                onMouseLeave={(e) => onHover(e, 'var(--background)')}
                onClick={handleSignOut}
              >
                Sign Out
              </button>
            </div>
          )}
        </>
      ) : status === 'loading' ? null : (
        <div
          style={{
            cursor: 'pointer',
          }}
        >
          <Image
            src="/images/default-avatar.png"
            onClick={() => router.push('/login')}
            width={48}
            height={48}
            alt="Default avatar"
            className="h-12 w-12 rounded-full object-cover"
          />
        </div>
      )}
    </div>
  );
};

const dropdownMenuStyle: CSSProperties = {
  position: 'absolute',
  top: 'calc(100% + 10px)', // Position below avatar, with some gap. 100% refers to height of parent div.
  right: '0',
  backgroundColor: 'var(--background)',
  borderRadius: '8px', // More rounded corners
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)', // Stronger shadow
  zIndex: 20, // Ensure it's above other content
  minWidth: '250px', // Wider to accommodate text
  padding: '0.5rem 0',
  display: 'flex',
  flexDirection: 'column',
};

const dropdownItemStyle: CSSProperties = {
  padding: '0.75rem 1rem',
  color: 'var(--default-font-color)',
  cursor: 'pointer',
  fontSize: '16px',
  transition: 'background-color 0.1s',
  border: 'none',
  background: 'var(--background)',
  width: '100%',
  textAlign: 'left',
};

export default ProfileDropdown;
