'use client';
import Navbar from '../components/Navbar';
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { ActionBar } from './actionBar';

export default function MyRecipePage() {
  const { data: session, status } = useSession();
  const [recipes, setRecipes] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingActions, setPendingActions] = useState<
    Record<string, { like?: boolean; favourite?: boolean }>
  >({});

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
    },
    [],
  );

  async function handleUnfavourite(recipeId: string) {
    const username = session?.user?.username;
    if (!username) return;

    // Prevents duplicate requests
    if (pendingActions[recipeId]?.favourite) return;

    setPendingActions((prev) => ({
      ...prev,
      [recipeId]: { ...prev[recipeId], favourite: true },
    }));

    const recipe = recipes.find((r) => String(r._id) === recipeId);
    if (!recipe) return;

    try {
      setRecipes((prev) =>
        prev.map((r) =>
          String(r._id) === recipeId
            ? {
                ...r,
                // Set the flag to false immediately for visual feedback
                favouritedByUser: false,
              }
            : r,
        ),
      );

      const res = await fetch(
        `/api/recipe?id=${recipeId}&username=${encodeURIComponent(username)}&action=${'unfavourite'}`,
        { method: 'PATCH' },
      );
      if (!res.ok) throw new Error('Failed to update favourite');

      await fetchUserRecipes();
    } catch (err) {
      console.error(err);
      setRecipes((prev) =>
        prev.map((r) =>
          String(r._id) === recipeId ? { ...r, favouritedByUser: true } : r,
        ),
      );
    } finally {
      setPendingActions((prev) => ({
        ...prev,
        [recipeId]: { ...prev[recipeId], favourite: false },
      }));
    }
  }

  async function handleLike(id: string) {
    if (!id) return;
    const username = session?.user?.username;
    if (!username) return;

    if (pendingActions[id]?.like) return;

    setPendingActions((prev) => ({
      ...prev,
      [id]: { ...prev[id], like: true },
    }));

    const recipe = recipes.find((r) => String(r._id) === id);
    if (!recipe) return;

    const action = recipe.likedByUser ? 'unlike' : 'like';

    try {
      const res = await fetch(
        `/api/recipe?id=${encodeURIComponent(id)}&username=${encodeURIComponent(username)}&action=${action}`,
        { method: 'PATCH' },
      );
      if (!res.ok) throw new Error('Failed to update like');
      const updated = await res.json();

      setRecipes((prev) =>
        prev.map((r) =>
          String(r._id) === id
            ? {
                ...r,
                likes: updated.likes ?? r.likes,
                likedByUser: !!updated.likedByUser,
              }
            : r,
        ),
      );
    } catch (err) {
      console.error('Like error:', err);
    } finally {
      setPendingActions((prev) => ({
        ...prev,
        [id]: { ...prev[id], like: false },
      }));
    }
  }

  async function fetchUserRecipes() {
    setIsLoading(true);
    try {
      const recipeUrl = new URL(`/api/recipe`, window.location.origin);

      const author = session?.user?.username;
      if (author) recipeUrl.searchParams.set('author', author);

      const response = await fetch(recipeUrl.toString());
      if (!response.ok) throw new Error(`Fetch failed (${response.status})`);

      const data = await response.json();

      const recipesArray = Array.isArray(data) ? data : [data];
      setRecipes(recipesArray);
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
      setRecipes([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchUserRecipes();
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

  const UserRecipesList = () => {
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

  const RecipeItem: React.FC<{ recipe: any }> = ({ recipe }) => {
    RecipeItem.displayName = 'RecipeItem';

    const firstImage = recipe.imagesData?.[0];
    const recipeImage = `data:${firstImage?.contentType};base64,${firstImage?.data}`;
    const pendingLike = !!pendingActions[recipe._id]?.like;
    const pendingFav = !!pendingActions[recipe._id]?.favourite;
    const recipeIsLiked = recipe.likedByUser;
    const recipeIsFavourited = recipe.favouritedByUser;

    return (
      <li className="flex items-center p-4 sm:p-5 last:border-b-0 flex-col sm:flex-row bg-[var(--background-elevated)] sm:justify-between rounded-lg shadow-md hover:shadow-lg mb-4">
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
          <a
            className="flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2 text-[var(--default-font-color)] bg-[#78C047] rounded-md font-medium transition hover:opacity-90 active:scale-[0.98]"
            href={`/recipe/${encodeURIComponent(String(recipe._id))}`}
          >
            <Edit className="w-4 h-4 mr-1 sm:mr-2" /> Edit
          </a>
          <a
            className="flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2 text-[var(--default-font-color)] bg-[#FF0000] rounded-md font-medium transition hover:opacity-90 active:scale-[0.98]"
            href={`/recipe/${encodeURIComponent(String(recipe._id))}`}
          >
            <Delete className="w-4 h-4 mr-1 sm:mr-2" /> Delete
          </a>
          {/* Like Button  */}
          <button
            onClick={() => {
              handleLike(recipe._id);
            }}
            disabled={pendingLike}
            className={`flex items-center gap-1 transition ${
              pendingLike
                ? 'opacity-50 cursor-wait'
                : 'cursor-pointer hover:opacity-90'
            }`}
            title={recipeIsLiked ? 'Unlike' : 'Like'}
          >
            <span
              style={{
                fontSize: 30,
                color: recipeIsLiked ? 'red' : 'var(--foreground)',
                transform: recipeIsLiked ? 'scale(1.1)' : 'scale(1.0)',
                transition: 'color 0.2s ease, transform 0.12s ease',
              }}
            >
              {recipeIsLiked ? '❤️' : '🤍'}
            </span>
            <span
              style={{
                fontSize: 16,
                color: 'var(--foreground)',
              }}
            >
              {recipe.likes ?? 0}
            </span>
          </button>
          <button
            onClick={() => {
              handleUnfavourite(recipe._id);
            }}
            disabled={pendingFav}
            className={`flex items-center gap-1 transition ${
              pendingFav
                ? 'opacity-50 cursor-wait'
                : 'cursor-pointer hover:opacity-90'
            }`}
            title="Remove from favourites"
          >
            <span
              style={{
                fontSize: 50,
                color: recipeIsFavourited ? '#FFD700' : 'var(--foreground)',
                transform: recipeIsFavourited ? 'scale(1)' : 'scale(1)',
                transition: 'color 0.01s ease, transform 0.01s ease',
              }}
            >
              {recipeIsFavourited ? '★' : '☆'}
            </span>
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
        <UserRecipesList />
      </main>
    </div>
  );
}

type Props = React.SVGProps<SVGSVGElement>;
const Edit = (props: Props) => (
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
    <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
  </svg>
);
const Delete = (props: Props) => (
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
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
);
const Lock = (props: Props) => (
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
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
