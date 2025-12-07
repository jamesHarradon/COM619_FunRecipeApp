/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

'use client';
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { ActionBar } from './actionBar';
import Image from 'next/image';

export default function MyRecipePage() {
  const { data: session, status } = useSession();
  const [recipes, setRecipes] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingActions, setPendingActions] = useState<
    Record<string, { isPublic?: boolean }>
  >({});

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
    },
    [],
  );

  async function handleDelete(recipeId: string) {
    const username = session?.user?.username;
    if (!username) return;

    try {
      const res = await fetch(
        `/api/recipe?id=${recipeId}&username=${encodeURIComponent(username)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error('Failed to delete recipe');

      // Remove the recipe from local state
      setRecipes((prev) =>
        prev.filter((r) => String(r._id) !== String(recipeId)),
      );
    } catch (err) {
      console.error(err);
    }
  }

  async function handleVisibility(recipeId: string, visibility: string) {
    if (!recipeId) return;
    const username = session?.user?.username;
    if (!username) return;

    if (pendingActions[recipeId]?.isPublic) return;

    setPendingActions((prev) => ({
      ...prev,
      [recipeId]: { ...prev[recipeId], isPublic: true },
    }));

    const recipe = recipes.find((r) => String(r._id) === recipeId);
    if (!recipe) return;

    try {
      setRecipes((prev) =>
        prev.map((r) =>
          String(r._id) === recipeId
            ? {
                ...r,
                // Set the flag immediately for visual feedback
                isPublic: visibility === 'public',
              }
            : r,
        ),
      );

      const res = await fetch(
        `/api/recipe?id=${recipeId}&username=${encodeURIComponent(username)}&action=${visibility}`,
        { method: 'PATCH' },
      );
      if (!res.ok) throw new Error('Failed to update visibility');

      await fetchUserRecipes();
    } catch (err) {
      console.error(err);
      setRecipes((prev) =>
        prev.map((r) =>
          String(r._id) === recipeId
            ? { ...r, isPublic: !(visibility === 'public') }
            : r,
        ),
      );
    } finally {
      setPendingActions((prev) => ({
        ...prev,
        [recipeId]: { ...prev[recipeId], isPublic: false },
      }));
    }
  }

  const fetchUserRecipes = useCallback(async () => {
    setIsLoading(true);
    try {
      const recipeUrl = new URL(`/api/recipe`, window.location.origin);

      const author = session?.user?.username;
      const username = session?.user?.username;
      if (author) recipeUrl.searchParams.set('author', author);
      if (username) recipeUrl.searchParams.set('username', username);
      recipeUrl.searchParams.set('showPrivate', 'true');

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
  }, [session?.user?.username]);

  useEffect(() => {
    fetchUserRecipes();
  }, [fetchUserRecipes]);

  const filteredRecipes = useMemo(() => {
    const normalizedSearchTerm = searchTerm.trim().toLowerCase();
    if (!normalizedSearchTerm) {
      return recipes;
    }
    return recipes.filter((recipe) =>
      recipe.title.toLowerCase().includes(normalizedSearchTerm),
    );
  }, [recipes, searchTerm]);

  const LoadingState = () => (
    <div className="p-10 text-center text-[var(--default-font-color)] text-lg animate-pulse">
      Fetching your recipes...
    </div>
  );

  const UserRecipesList = () => {
    if (!isLoading && filteredRecipes.length === 0) {
      return (
        <div className="p-5 text-center text-[var(--default-font-color)]">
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
    const recipeImage = firstImage
      ? `data:${firstImage.contentType};base64,${firstImage.data}`
      : '/recipe_placeholder.svg';
    const isAuthed = !!session?.user?.username;

    return (
      <li className="flex items-center p-4 sm:p-5 last:border-b-0 flex-col sm:flex-row bg-[var(--background-elevated)] sm:justify-between rounded-lg shadow-md hover:shadow-lg mb-4">
        {/* Recipe Info */}
        <div className="flex items-center gap-4 flex-grow w-full sm:w-auto mb-3 sm:mb-0">
          <Image
            src={recipeImage || '/next.svg'}
            alt={recipe.title}
            width={100}
            height={100}
            className="w-[100px] h-[100px] object-cover rounded-md flex-shrink-0"
          />

          <span className="text-lg font-semibold text-[var(--default-font-color)] flex-grow">
            {recipe.title}
          </span>
        </div>

        {/* Recipe Actions */}
        <div className="flex gap-2 sm:gap-3 items-center w-full sm:w-auto">
          <a
            className="flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2 text-[var(--default-font-color)] bg-[#78C047] rounded-md font-medium transition hover:opacity-90 active:scale-[0.98]"
            href={
              isAuthed
                ? `/recipe/${encodeURIComponent(String(recipe._id))}/edit`
                : '/login'
            }
          >
            <Edit className="w-4 h-4 mr-1 sm:mr-2" /> Edit
          </a>

          <button
            className="flex-1 sm:flex-none flex items-center justify-center p-2 sm:px-3 sm:py-2
             text-[var(--default-font-color)] bg-[#FF0000] rounded-md font-medium transition hover:opacity-90
            active:scale-[0.98] cursor-pointer"
            onClick={() => handleDelete(recipe._id)}
          >
            <Delete className="w-4 h-4 mr-1 sm:mr-2" /> Delete
          </button>
          <button
            className={`flex items-center justify-center min-w-[100px] p-2 sm:px-3 sm:py-2 rounded-md transition active:scale-[0.98]
               bg-[var(--default-field-color)] text-[var(--default-font-color)] shadow-md hover:shadow-lg hover:bg-gray-10 cursor-pointer`}
            onClick={() =>
              !recipe.isPublic
                ? handleVisibility(recipe._id, 'public')
                : handleVisibility(recipe._id, 'private')
            }
          >
            {recipe.isPublic ? (
              <>Public</>
            ) : (
              <>
                Private <Lock className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>
      </li>
    );
  };

  if (status === 'unauthenticated') {
    return (
      <>
        <main className="body">
          <div className="p-5 text-center text-var(--default-font-color) font-semibold">
            Log in to add/view your recipes.
            <p className="mt-2 text-blue-600 hover:text-blue-800 transition">
              <a href="/login">Click here to go to the login page</a>
            </p>
          </div>
        </main>
      </>
    );
  }

  return (
    <div>
      {/* This makes use of the body struct in the global.css */}
      <main className="body">
        <ActionBar
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
        />
        {isLoading ? <LoadingState /> : <UserRecipesList />}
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
