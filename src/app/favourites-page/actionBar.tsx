import React from 'react';

interface ActionBarProps {
    searchTerm: string;
    onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ActionBar = React.memo<ActionBarProps>(({ 
    searchTerm, 
    onSearchChange,  
}) => {
    return (
        <div className="bg-[var(--background-elevated)] p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-gray-300 rounded-t-lg">
            <div className="flex items-center w-full md:max-w-xs bg-[var(--default-field-color)] rounded-md shadow-sm order-2 md:order-1">
                <input 
                    type="text" 
                    placeholder="Search..." 
                    value={searchTerm}
                    onChange={onSearchChange}
                    className="p-2 w-full border-none outline-none rounded-l-md text-[#333] placeholder:text-gray-500"
                />
                <button className="p-2 border-none rounded-r-md cursor-pointer text-[#555] hover:text-[#333]">
                    <Search className="w-5 h-5" />
                </button>
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--default-font-colour)] flex-grow text-right pr-50 order-1 md:order-2">
                Favourites
            </h2>
        </div>
    );
});

const Search = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const Plus = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>;