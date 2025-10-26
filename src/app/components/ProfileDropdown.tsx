import React, {useState} from 'react';
import { useRouter } from 'next/navigation';

const ProfileDropdown: React.FC = () => {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setIsDropdownOpen(prev => !prev);
  };

  const handleMenuItemClick = (path: string) => {
    router.push(path);
    setIsDropdownOpen(false); // Close the dropdown after navigation
  };

  // Helper for hover effects
  const onHover = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, color: string) => {
    e.currentTarget.style.backgroundColor = color;
  };

  return (
    <div style={{ position: 'relative' }}> 
      {/* Profile Avatar / Toggle Button */}
      <div
        onClick={toggleDropdown}
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: '#777',
          cursor: 'pointer',
        }}
      >
        <img
          src="/images/avatar.jpg"
          alt="Avatar preview"
          style={{ height: '48px', width: '48px', borderRadius: '50%', objectFit: 'cover' }}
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
              <img
                src="/images/avatar.jpg" // Smaller avatar inside dropdown
                alt="User Avatar"
                style={{ height: '100%', width: '100%', objectFit: 'cover' }}
              />
            </div>
            <span style={{ color: 'var(--default-font-color)', fontSize: '16px', fontWeight: 500 }}>
              James Harradon  {/* TODO: Change this to access the name of the user logged in via the session auth
              and it pass it as a parameter from the NavBar */}
            </span>
          </div>
          <button
            style={dropdownItemStyle}
            onMouseEnter={(e) => onHover(e, 'var(--background-elevated)')}
            onMouseLeave={(e) => onHover(e, 'var(--background)')}
            onClick={() => handleMenuItemClick('/settings')}
          >
            My Recipes
          </button>
          <button
            style={dropdownItemStyle}
            onMouseEnter={(e) => onHover(e, 'var(--background-elevated)')}
            onMouseLeave={(e) => onHover(e, 'var(--background)')}
            onClick={() => handleMenuItemClick('/settings')}
          >
            Settings
          </button>
          <button
            style={dropdownItemStyle}
            onMouseEnter={(e) => onHover(e, 'var(--background-elevated)')}
            onMouseLeave={(e) => onHover(e, 'var(--background)')}
            onClick={() => handleMenuItemClick('/favourites-page')}
          >
            Favourites
          </button>
          {/* Logout button with red text */}
          <div style={{ borderTop: '1px solid var(--foreground)', margin: '0.5rem 0' }}></div>
          <button
            style={{ ...dropdownItemStyle, color: '#f55' }}
            onMouseEnter={(e) => onHover(e, 'var(--background-elevated)')}
            onMouseLeave={(e) => onHover(e, 'var(--background)')}
            onClick={() => handleMenuItemClick('/logout')} 
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
};

const dropdownMenuStyle = {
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

const dropdownItemStyle = {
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