import React from 'react';

interface ActionBarProps {
  searchTerm: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ActionBar = React.memo<ActionBarProps>(
  ({ searchTerm, onSearchChange }) => {
    return (
      <div className="bg-[var(--alternative-foreground)] p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-gray-300 rounded-t-lg">
        <div className="flex items-center w-full md:max-w-xs bg-[var(--default-field-color)] rounded-md shadow-sm order-2 md:order-1">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={onSearchChange}
            className="p-2 w-full border-none outline-none rounded-l-md text-[#333] placeholder:text-[var(--default-font-color)]"
          />
          <button
            className="p-2 border-none rounded-r-md cursor-pointer text-[#555] hover:text-[#333]"
            style={{ color: 'var(--default-font-color)' }}
          >
            <Search className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  },
);

ActionBar.displayName = 'ActionBar';

type Props = React.SVGProps<SVGSVGElement>;

const Search = (props: Props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);
