'use client';
import Navbar from '../components/Navbar';
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { RecipeDocument } from '../models/Recipe';
import { useParams } from 'next/navigation';
import { useUserData } from '../hooks/useUserData';
import { useSession } from 'next-auth/react';
import { ActionBar } from './actionBar';

export default function FavouritesPage() {
  // const { username } = useParams();
  // const [recipes, setRecipes] = useState(testRecipes);
  const { userData } = useUserData();
  const { data: session, status } = useSession();
  const [recipes, setRecipes] = useState<RecipeDocument[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isFavourited, setIsFavourited] = useState(true);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
    },
    [],
  );

  async function fetchFavourites() {
    setIsLoading(true);
    try {
      const userUrl = new URL(`/api/user`, window.location.origin);
      // if (searchTerm.trim()) url.searchParams.set('search', searchTerm.trim());

      const username = session?.user?.username;
      if (username) userUrl.searchParams.set('username', username);

      const response = await fetch(userUrl.toString());
      if (!response.ok) throw new Error(`Fetch failed (${response.status})`);

      const data = await response.json();

      console.log('Data type:', typeof data);
      console.log('Is array:', Array.isArray(data));
      console.log('Data length:', data.length);
      console.log('First item:', data[0]);
      console.log('Data:', data['favorites']);

      const userFavourites: string[] = data['favorites'] || [];

      if (userFavourites.length === 0) {
        setRecipes([]);
        return;
      }

      const recipeUrl = new URL(
        `/api/recipe`,
        window.location.origin,
      ).toString();

      const fetchRecipes = userFavourites.map((id) => {
        const urlWithId = `${recipeUrl}?id=${id}`;
        console.log('Fetching recipe from URL:', urlWithId);

        // Return the fetch promise (and chain the JSON parsing)
        return fetch(urlWithId).then((res) => {
          if (!res.ok) {
            console.error(
              `Fetch failed for recipe ID ${id}: Status ${res.status}`,
            );
            throw new Error(`Recipe fetch failed for ID ${id}`);
          }
          return res.json();
        });
      });

      const fetchedRecipes = await Promise.all(fetchRecipes);
      console.log('fetched Recipes:', fetchedRecipes);
      console.log('Data type recipes:', typeof fetchedRecipes);
      setRecipes(fetchedRecipes);
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
      setRecipes([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchFavourites();
  }, [searchTerm, session]);

  const filteredRecipes = useMemo(() => {
    const normalizedSearchTerm = searchTerm.trim().toLowerCase();
    if (!normalizedSearchTerm) {
      return recipes;
    }
    return recipes.filter((recipe) =>
      recipe.title.toLowerCase().includes(normalizedSearchTerm),
    );
  }, [recipes, searchTerm]);

  const FavouritesList = () => {
    if (filteredRecipes.length === 0) {
      return (
        <div className="p-5 text-center text-gray-600">
          {searchTerm
            ? 'No recipes found matching your search.'
            : 'Your recipe list is currently empty.'}
        </div>
      );
    }
    return (
      <ul className="list-none p-0 m-0">
        {filteredRecipes.map((recipe) => (
          <RecipeItem key={recipe.title} recipe={recipe} />
        ))}
      </ul>
    );
  };

  const RecipeItem: React.FC<{ recipe: RecipeDocument }> = ({ recipe }) => {
    // const isPublic = recipe.status === 'public';
    const isPublic = true;
    const isLiked = true;
    // The recipe item does not have a field for status yet, so all

    const statusClasses = isPublic
      ? 'bg-[#F0F0F0] text-[#666] border border-[#CCC] hover:bg-gray-200'
      : 'bg-[#EAEAEA] text-[#666] border border-[#CCC] hover:bg-gray-300';

    RecipeItem.displayName = 'RecipeItem';

    const firstImage = recipe.imagesData?.[0];
    const recipeImage = `data:${firstImage?.contentType};base64,${firstImage?.data}`;

    return (
      <li className="flex items-center p-4 sm:p-5 last:border-b-0 flex-col sm:flex-row bg-[var(--background-tint)] sm:justify-between rounded-lg shadow-md hover:shadow-lg mb-4">
        {/* Recipe Info */}
        <div className="flex items-center gap-4 flex-grow w-full sm:w-auto mb-3 sm:mb-0">
          <img
            src={recipeImage}
            alt={recipe.title}
            className="w-[100px] h-[100px] object-cover rounded-md flex-shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/next.svg';
            }}
          />
          <span className="text-lg font-semibold text-[var(--default-font-color)] flex-grow">
            {recipe.title}
          </span>
        </div>

        {/* Recipe Actions */}
        <div className="flex gap-2 sm:gap-3 items-center w-full sm:w-auto">
          <button
            className="flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2 text-[var(--default-font-color)] bg-[#78C047] rounded-md font-medium transition hover:opacity-90 active:scale-[0.98]"
            // onClick={() => onAction(recipe.id, 'edit')}
          >
            Cook Now
          </button>
          <button
            className="flex items-center"
            // onClick={() => onAction(recipe.id, 'edit')}
          >
            {isLiked ? (
              <>
                <Heart className="w-8 h-8 mr-1 sm:mr-2" />{' '}
                <span className="text-sm font-medium">3</span>
              </>
            ) : (
              <>
                <Heart className="w-4 h-4 mr-1 sm:mr-2" />{' '}
                <span className="text-sm font-medium">3</span>
              </>
            )}
          </button>
          <button

          // onClick={() => onAction(recipe.id, 'toggle-status')}
          >
            <Star className="w-8 h-8 mr-1 sm:mr-2" />
          </button>
        </div>
      </li>
    );
  };

  return (
    <div>
      <Navbar />
      {/* This makes use of the body struct in the global.css */}
      <main className="body">
        <ActionBar
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
        />
        <FavouritesList />
      </main>
    </div>
  );
}

type Props = React.SVGProps<SVGSVGElement>;

const Heart = (props: Props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="#ff0000ff" // Set to 'none' if you want a stroke-only heart, 'currentColor' for a filled heart.
    stroke="#ff0000ff" // Uses the current text color for the stroke
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const Star = (props: Props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="100"
    height="100"
    viewBox="0 0 24 24"
    fill="#FFFF00" // Set to 'currentColor' for a filled star.
    stroke="#575757" // Uses the current text color for the stroke
    strokeWidth="1"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
