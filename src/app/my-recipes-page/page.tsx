'use client';
import Navbar from '../components/Navbar';
import React, {useEffect, useState, useMemo } from 'react';
import { RecipeDocument } from '../models/Recipe';
import { useParams } from 'next/navigation';
// import { useSession } from 'next-auth/react


export default function DashboardPage() {
    // const { username } = useParams();
    // const [recipes, setRecipes] = useState(testRecipes);
    // const { data: session, status } = useSession();
    const [recipes, setRecipes] = useState<RecipeDocument[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
  

     useEffect(() => {
        const fetchRecipes = async () => {
            try {
                const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
                const response = await fetch(`${baseUrl}/api/recipe?author=James%20Harradon`);
                
                if (!response.ok) {
                    throw new Error('Failed to fetch recipes');
                }
                
                const data = await response.json();
                // Logging for debugging
                // console.log('Raw data:', data);
                console.log('Data type:', typeof data);
                console.log('Is array:', Array.isArray(data));
                console.log('Data length:', data.length);
                console.log('First item:', data[0]);
                
                // Ensure data is always an array
                const recipesArray = Array.isArray(data) ? data : [data];
                
                setRecipes(recipesArray);
                setIsLoading(false);
            } catch (error) {
                console.error('Fetch error:', error);
                setError(error);
                setIsLoading(false);
            }
        };
        fetchRecipes();
    }, 
    //[username]
    );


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
            recipe.title.toLowerCase().includes(normalisedSearchTerm)
        );
    }, [recipes, searchTerm]);

    const RecipeList = () => {
        if (!recipes || recipes.length === 0) {
            return (
                <div className="p-5 text-center text-gray-600">
                    {searchTerm ? 'No recipes found matching your search.' : 'Your recipe list is currently empty.'}
                </div>
            );
        }
            return (
                <ul className="list-none p-0 m-0">
                    {recipes?.map(recipe => (
                        <RecipeItem key={recipe.title} recipe={recipe}/>
                    ))}
                </ul>
            );
    }

 

    const RecipeItem: React.FC<{recipe: RecipeDocument}> = React.memo(({ recipe }) => {
        // const isPublic = recipe.status === 'public';
        const isPublic = true;
        // Tailwind classes mapped to the original theme colors
        const statusClasses = isPublic 
            ? 'bg-[#F0F0F0] text-[#666] border border-[#CCC] hover:bg-gray-200' 
            : 'bg-[#EAEAEA] text-[#666] border border-[#CCC] hover:bg-gray-300';

        const firstImage = recipe.imagesData?.[0];
        const recipeImage = `data:${firstImage?.contentType};base64,${firstImage?.data}`

        return (
           // <li className="flex items-center p-4 sm:p-5 border-b border-gray-300 last:border-b-0 flex-col sm:flex-row sm:justify-between">
            <li className="flex items-center p-4 sm:p-5 last:border-b-0 flex-col sm:flex-row bg-[var(--background)] sm:justify-between rounded-lg shadow-md hover:shadow-lg mb-4">
                {/* Recipe Info */}
                <div className="flex items-center gap-4 flex-grow w-full sm:w-auto mb-3 sm:mb-0">
                    <img 
                        src={recipeImage} 
                        alt={recipe.title} 
                        className="w-[100px] h-[100px] object-cover rounded-md flex-shrink-0" 
                        onError={(e) => e.target.src = '/next.svg'}
                    />
                    <span className="text-lg font-semibold text-[var(--default-font-color)] flex-grow">{recipe.title}</span>
                </div>

                {/* Recipe Actions */}
                <div className="flex gap-2 sm:gap-3 items-center w-full sm:w-auto">
                    <button 
                        className="flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2 text-[var(--default-font-color)] bg-[#A9D18E] rounded-md font-medium transition hover:opacity-90 active:scale-[0.98]"
                        // onClick={() => onAction(recipe.id, 'edit')}
                    >
                        <Edit className="w-4 h-4 mr-1 sm:mr-2"/> Edit
                    </button>
                    <button 
                        className="flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2 text-white bg-[#D9534F] rounded-md font-medium transition hover:opacity-90 active:scale-[0.98]"
                        // onClick={() => onAction(recipe.id, 'delete')}
                    >
                        <Trash className="w-4 h-4 mr-1 sm:mr-2"/> Delete
                    </button>
                    <button 
                        className={` flex items-center justify-center min-w-[100px] p-2 sm:px-3 sm:py-2 rounded-md transition active:scale-[0.98] ${statusClasses}`}
                        // onClick={() => onAction(recipe.id, 'toggle-status')}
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
