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

export default function FavouritesPage() {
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

      await fetchFavourites();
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

  const fetchFavourites = useCallback(async () => {
    setIsLoading(true);
    try {
      const userUrl = new URL(`/api/user`, window.location.origin);

      const username = session?.user?.username;
      if (username) userUrl.searchParams.set('username', username);

      const response = await fetch(userUrl.toString());
      if (!response.ok) throw new Error(`Fetch failed (${response.status})`);

      const data = await response.json();

      const userFavourites: string[] = data['favorites'] || [];
      const userLiked: string[] = data['likes'] || [];

      if (userFavourites.length === 0) {
        setRecipes([]);
        return;
      }

      const likedIdSet = new Set(userLiked);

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
            console.warn(
              `Fetch failed for recipe ID ${id}: Status ${res.status}`,
            );
            return null;
          }
          return res.json();
        });
      });

      const fetchedRecipes = await Promise.all(fetchRecipes);

      const recipesWithId = fetchedRecipes
        .filter((recipe): recipe is any => recipe !== null)
        .map((recipe, index) => {
          const recipeId = userFavourites[index];
          const isLiked = likedIdSet.has(recipeId);
          return {
            ...recipe,
            id: recipeId,
            favouritedByUser: true,
            likedByUser: isLiked,
          };
        });

      setRecipes(recipesWithId);
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
      setRecipes([]);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.username]);

  useEffect(() => {
    fetchFavourites();
  }, [fetchFavourites]);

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
      Fetching favourites...
    </div>
  );

  const FavouritesList = () => {
    if (status == 'unauthenticated') {
      return (
        <div className="p-5 text-center text-gray-600">
          Please Login or Create an account to add favourites
        </div>
      );
    } else if (!isLoading && filteredRecipes.length === 0) {
      return (
        <div className="p-5 text-center --default-font-color">
          {searchTerm
            ? 'No recipes found matching your search.'
            : 'Your favourites list is currently empty.'}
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
    const pendingLike = !!pendingActions[recipe._id]?.like;
    const pendingFav = !!pendingActions[recipe._id]?.favourite;
    const recipeIsLiked = recipe.likedByUser;
    const recipeIsFavourited = recipe.favouritedByUser;

    return (
      <li className="flex items-center p-4 sm:p-5 last:border-b-0 flex-col sm:flex-row bg-[var(--background-elevated)] sm:justify-between rounded-lg shadow-md hover:shadow-lg mb-4">
        {/* Recipe Info */}
        <div className="flex items-center gap-4 flex-grow w-full sm:w-auto mb-3 sm:mb-0">
          <Image
            src={recipeImage || '/next.svg'}
            alt={recipe.title}
            width={100}
            height={100}
            className="object-cover rounded-md flex-shrink-0"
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
            Cook Now!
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
      {/* This makes use of the body struct in the global.css */}
      <main className="body">
        <ActionBar
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
        />
        {isLoading ? <LoadingState /> : <FavouritesList />}
      </main>
    </div>
  );
}
