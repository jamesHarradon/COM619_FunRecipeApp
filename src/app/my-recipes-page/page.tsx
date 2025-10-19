'use client';
import Navbar from '../components/Navbar';
import React, {useState, useMemo } from 'react';

export default function DashboardPage() {
    const [recipes, setRecipes] = useState(testRecipes);
    const [searchTerm, setSearchTerm] = useState('');

    interface Recipe {
    id: string | number;
    name: string;
    image: string;
    status: string; 
    }

    interface RecipeItemProps {
        recipe: Recipe;
        onAction: (id: string | number, action: 'edit' | 'delete' | 'toggle-status') => void;
    }

     const ActionBar = () => (
        <div className="bg-[#D4D4D4] p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-gray-300 rounded-t-lg">
            {/* Search Container */}
            <div className="flex items-center w-full md:max-w-xs bg-white rounded-md shadow-sm order-2 md:order-1">
                <input 
                    type="text" 
                    placeholder="Search..." 
                    value={""}
                    onChange={() => {}}
                    className="p-2 w-full border-none outline-none rounded-l-md text-[#333] placeholder:text-gray-500"
                />
                <button className="p-2 border-none bg-[var(--foreground)] rounded-r-md cursor-pointer text-[#555] hover:text-[#333]">
                    <Search className="w-5 h-5" />
                </button>
            </div>

            {/* Title */}
            <h2 className="text-xl sm:text-2xl font-semibold text-[#333] flex-grow text-left md:text-center order-1 md:order-2">My Recipes</h2>

            {/* Add Button */}
            <button 
                className="bg-[#5CB85C] text-white p-3 rounded-md font-semibold transition hover:bg-[#4CAF50] active:scale-[0.98] flex items-center justify-center gap-2 w-full md:w-auto order-3"
                onClick={() => {}}
            >
                Add New Recipe <Plus className="w-5 h-5" />
            </button>
        </div>
    );

    const filterRecipes = useMemo(() => {
        const normalisedSearchTerm = searchTerm.trim().toLowerCase();
        if (!normalisedSearchTerm) {
            return recipes;
        }
        return recipes.filter(recipe => 
            recipe.name.toLowerCase().includes(normalisedSearchTerm)
        );
    }, [recipes, searchTerm]);

    const RecipeList = () => {
        if (filterRecipes.length === 0) {
            return (
                <div className="p-5 text-center text-gray-600">
                    {searchTerm ? 'No recipes found matching your search.' : 'Your recipe list is currently empty.'}
                </div>
            );
        }
        return (
            <ul className="list-none p-0 m-0">
                {filterRecipes.map(recipe => (
                    <RecipeItem key={recipe.id} recipe={recipe} onAction={() => {}} />
                ))}
            </ul>
        );
    }

 

    const RecipeItem: React.FC<RecipeItemProps> = React.memo(({recipe, onAction}) => {
        const isPublic = recipe.status === 'public';

        // Tailwind classes mapped to the original theme colors
        const statusClasses = isPublic 
            ? 'bg-[#F0F0F0] text-[#666] border border-[#CCC] hover:bg-gray-200' 
            : 'bg-[#EAEAEA] text-[#666] border border-[#CCC] hover:bg-gray-300';

        return (
            <li className="flex items-center p-4 sm:p-5 border-b border-gray-300 last:border-b-0 flex-col sm:flex-row sm:justify-between">
                {/* Recipe Info */}
                <div className="flex items-center gap-4 flex-grow w-full sm:w-auto mb-3 sm:mb-0">
                    <img 
                        src={recipe.image} 
                        alt={recipe.name} 
                        className="w-[60px] h-[60px] object-cover rounded-md flex-shrink-0" 
                        onError={(e) => e.target.src = 'https://placehold.co/60x60/333/fff?text=Food'}
                    />
                    <span className="text-lg font-semibold text-[#333] flex-grow">{recipe.name}</span>
                </div>

                {/* Recipe Actions */}
                <div className="flex gap-2 sm:gap-3 items-center w-full sm:w-auto">
                    <button 
                        className="flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2 text-[#333] bg-[#A9D18E] rounded-md font-medium transition hover:opacity-90 active:scale-[0.98]"
                        onClick={() => onAction(recipe.id, 'edit')}
                    >
                        <Edit className="w-4 h-4 mr-1 sm:mr-2"/> Edit
                    </button>
                    <button 
                        className="flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2 text-white bg-[#D9534F] rounded-md font-medium transition hover:opacity-90 active:scale-[0.98]"
                        onClick={() => onAction(recipe.id, 'delete')}
                    >
                        <Trash className="w-4 h-4 mr-1 sm:mr-2"/> Delete
                    </button>
                    <button 
                        className={`flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2 rounded-md transition active:scale-[0.98] ${statusClasses}`}
                        onClick={() => onAction(recipe.id, 'toggle-status')}
                    >
                        {isPublic ? 'Public' : <><Lock className="w-4 h-4 mr-1 sm:mr-1"/> Private</>}
                    </button>
                </div>
            </li>
        );
    });

    return (
        <div>
            <Navbar />
            <main className="p-4">
                <ActionBar /> 
                <RecipeList />
            </main>
        </div>
    )
}

const Search = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const Plus = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>;
const Edit = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>;
const Trash = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;
const Lock = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;

// --- Mock Data ---
const PLACEHOLDER_IMG_SALMON = 'https://placehold.co/60x60/888/fff?text=Salmon';
const PLACEHOLDER_IMG_MUSSELS = 'https://placehold.co/60x60/666/fff?text=Mussels';
const PLACEHOLDER_IMG_DUCK = 'https://placehold.co/60x60/444/fff?text=Duck';

const testRecipes = [
    { id: 1, name: 'Ōra king salmon', image: PLACEHOLDER_IMG_SALMON, status: 'public' },
    { id: 2, name: 'Spaghetti with mussels', image: PLACEHOLDER_IMG_MUSSELS, status: 'private' },
    { id: 3, name: 'Duck Leg Confit', image: PLACEHOLDER_IMG_DUCK, status: 'private' },
];






