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

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';

const PLACEHOLDER_SVG_DATA_URI =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'>
      <rect width='100%' height='100%' fill='#f3f4f6'/>
      <g fill='#e5e7eb' font-family='Arial,Helvetica,sans-serif' font-size='20'>
        <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#9ca3af'>No image</text>
      </g>
    </svg>`,
  );

export default function FindRecipes() {
  const router = useRouter();
  const { data: session } = useSession();
  const [recipes, setRecipes] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [cost, setCost] = useState('');
  const [time, setTime] = useState('');
  const [sortBy, setSortBy] = useState<
    'createdAt' | 'likes' | 'title' | 'estimatedIngredientCost' | 'timeEstimate'
  >('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(false);

  const [pendingActions, setPendingActions] = useState<
    Record<string, { like?: boolean; favourite?: boolean }>
  >({});

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || '';

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const url = new URL(`/api/recipe`, window.location.origin);
      if (search.trim()) url.searchParams.set('search', search.trim());
      if (difficulty) url.searchParams.set('difficulty', difficulty);

      let minCost, maxCost;
      if (cost) {
        if (cost.includes('-')) {
          [minCost, maxCost] = cost.split('-').map(Number);
        } else if (cost.endsWith('+')) {
          minCost = parseFloat(cost.replace('+', ''));
        }
        if (minCost !== undefined)
          url.searchParams.set('min_cost', minCost.toString());
        if (maxCost !== undefined)
          url.searchParams.set('max_cost', maxCost.toString());
      }

      let minTime, maxTime;
      if (time) {
        if (time.includes('-')) {
          [minTime, maxTime] = time.split('-').map(Number);
        } else if (time.endsWith('+')) {
          minTime = parseFloat(time.replace('+', ''));
        }
        if (minTime !== undefined)
          url.searchParams.set('min_time', minTime.toString());
        if (maxTime !== undefined)
          url.searchParams.set('max_time', maxTime.toString());
      }

      if (sortBy) url.searchParams.set('sortBy', sortBy);
      if (order) url.searchParams.set('order', order);

      const username = session?.user?.username;
      if (username) url.searchParams.set('username', username);

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error(`Fetch failed (${res.status})`);

      const data = await res.json();
      if (Array.isArray(data)) {
        setRecipes(
          data.map((r) => ({
            ...r,
            likedByUser: !!r.likedByUser,
            favouritedByUser: !!r.favouritedByUser,
            likes: r.likes ?? 0,
          })),
        );
      }
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }, [search, difficulty, cost, time, sortBy, order, session?.user?.username]);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  async function handleLike(id: string) {
    if (!id) return;
    const username = session?.user?.username;
    if (!username) {
      router.push('/login');
      return;
    }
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
        `${baseUrl}/api/recipe?id=${encodeURIComponent(id)}&username=${encodeURIComponent(username)}&action=${action}`,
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
      await fetchRecipes();
    } finally {
      setPendingActions((prev) => ({
        ...prev,
        [id]: { ...prev[id], like: false },
      }));
    }
  }

  async function handleFavourite(recipeId: string) {
    const username = session?.user?.username;
    if (!username) {
      router.push('/login');
      return;
    }
    if (pendingActions[recipeId]?.favourite) return;

    setPendingActions((prev) => ({
      ...prev,
      [recipeId]: { ...prev[recipeId], favourite: true },
    }));

    const recipe = recipes.find((r) => String(r._id) === recipeId);
    if (!recipe) return;

    const action = recipe.favouritedByUser ? 'unfavourite' : 'favourite';

    try {
      const res = await fetch(
        `/api/recipe?id=${recipeId}&username=${encodeURIComponent(username)}&action=${action}`,
        { method: 'PATCH' },
      );
      if (!res.ok) throw new Error('Failed to update favourite');
      const updated = await res.json();

      setRecipes((prev) =>
        prev.map((r) =>
          String(r._id) === recipeId
            ? {
                ...r,
                favouritedByUser:
                  updated.favouritedByUser ?? !r.favouritedByUser,
              }
            : r,
        ),
      );
    } catch (err) {
      console.error(err);
    } finally {
      setPendingActions((prev) => ({
        ...prev,
        [recipeId]: { ...prev[recipeId], favourite: false },
      }));
    }
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <main className="max-w-6xl mx-auto p-6">
        {/* Search + Filters */}
        <div className="bg-[var(--colour1)] p-4 rounded-lg shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <input
                type="search"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 min-w-[180px] border border-[var(--foreground)] bg-[var(--background)] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-300"
              />
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="border border-[var(--foreground)] bg-[var(--background)] rounded-lg px-3 py-2 min-w-[140px]"
              >
                <option value="">Difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Hard">Hard</option>
              </select>
              <select
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="border border-[var(--foreground)] bg-[var(--background)] rounded-lg px-3 py-2 min-w-[140px]"
              >
                <option value="">Cost</option>
                <option value="5-10">£5–10</option>
                <option value="10-30">£10–30</option>
                <option value="30-50">£30–50</option>
                <option value="60+">£60+</option>
              </select>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="border border-[var(--foreground)] bg-[var(--background)] rounded-lg px-3 py-2 min-w-[140px]"
              >
                <option value="">Time</option>
                <option value="5-10">5–10 minutes</option>
                <option value="10-30">10–30 minutes</option>
                <option value="30-60">30–60 minutes</option>
                <option value="60+">1 hour +</option>
              </select>
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="border border-[var(--foreground)] bg-[var(--background)] rounded-lg px-3 py-2"
              >
                <option value="">Sort</option>
                <option value="createdAt">Newest</option>
                <option value="likes">Most Liked</option>
                <option value="title">Title</option>
                <option value="estimatedIngredientCost">Cost</option>
                <option value="timeEstimate">Time</option>
              </select>
              <button
                onClick={() => setOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
                className="border border-[var(--foreground)] bg-[var(--background)] rounded px-3 py-2 text-sm"
              >
                {order === 'desc' ? '↓' : '↑'}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <p className="text-center text-[var(--foreground)]">
            Loading recipes...
          </p>
        ) : recipes.length === 0 ? (
          <p className="text-center text-[var(--foreground)]">
            No recipes found.
          </p>
        ) : (
          <div className="space-y-5">
            {recipes.map((r) => {
              const key = String(r._id);
              const firstImage = r.imagesData?.[0];
              const imageSrc =
                firstImage?.data && firstImage?.contentType
                  ? `data:${firstImage.contentType};base64,${firstImage.data}`
                  : PLACEHOLDER_SVG_DATA_URI;

              const isLiked = !!r.likedByUser;
              const isFav = !!r.favouritedByUser;
              const pendingLike = !!pendingActions[key]?.like;
              const pendingFav = !!pendingActions[key]?.favourite;
              const isAuthed = !!session?.user?.username;

              return (
                <article
                  key={key}
                  className="bg-[var(--colour1)] rounded-lg shadow-md overflow-hidden flex flex-col sm:flex-row relative"
                >
                  <div className="sm:w-1/3 w-full h-48 sm:h-80 relative flex-shrink-0">
                    <Image
                      src={imageSrc}
                      alt={r.title}
                      className="object-cover w-full h-full"
                      width={500}
                      height={500}
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        if (target.src !== PLACEHOLDER_SVG_DATA_URI) {
                          target.src = PLACEHOLDER_SVG_DATA_URI;
                        }
                      }}
                    />
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between relative">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-2xl font-semibold leading-tight">
                          {r.title}
                        </h2>

                        {/* Like + Favourite controls */}
                        <div className="flex items-center gap-3 text-sm">
                          <button
                            onClick={() => {
                              if (!isAuthed) router.push('/login');
                              else handleLike(key);
                            }}
                            disabled={pendingLike}
                            className={`flex items-center gap-1 transition ${
                              pendingLike
                                ? 'opacity-50 cursor-wait'
                                : 'cursor-pointer hover:opacity-90'
                            }`}
                            title={
                              isAuthed
                                ? isLiked
                                  ? 'Unlike'
                                  : 'Like'
                                : 'Login to like recipes'
                            }
                          >
                            <span
                              style={{
                                fontSize: 20,
                                color: isLiked ? 'red' : 'var(--foreground)',
                                transform: isLiked ? 'scale(1.3)' : 'scale(1)',
                                transition:
                                  'color 0.2s ease, transform 0.12s ease',
                              }}
                            >
                              {isLiked ? '❤️' : '🤍'}
                            </span>
                            <span
                              style={{
                                fontSize: 16,
                                color: 'var(--foreground)',
                              }}
                            >
                              {r.likes ?? 0}
                            </span>
                          </button>

                          <button
                            onClick={() => {
                              if (!isAuthed) router.push('/login');
                              else handleFavourite(key);
                            }}
                            disabled={pendingFav}
                            className={`flex items-center gap-1 transition ${
                              pendingFav
                                ? 'opacity-50 cursor-wait'
                                : 'cursor-pointer hover:opacity-90'
                            }`}
                            title={
                              isAuthed
                                ? isFav
                                  ? 'Remove from favourites'
                                  : 'Add to favourites'
                                : 'Login to favourite recipes'
                            }
                          >
                            <span
                              style={{
                                fontSize: 34,
                                color: isFav ? '#FFD700' : 'var(--foreground)',
                                transform: isFav ? 'scale(1.2)' : 'scale(1)',
                                transition:
                                  'color 0.15s ease, transform 0.15s ease',
                              }}
                            >
                              {isFav ? '★' : '☆'}
                            </span>
                          </button>
                        </div>
                      </div>

                      <p className="text-sm mt-2 line-clamp-3 text-[var(--foreground)]">
                        {r.description ?? ''}
                      </p>

                      <div className="mt-3 text-sm space-y-1 text-[var(--foreground)]">
                        <div>
                          <strong>Time Estimate:</strong>{' '}
                          {r.timeEstimate ? `${r.timeEstimate} minutes` : '-'}
                        </div>
                        <div>
                          <strong>Difficulty Level:</strong>{' '}
                          {r.difficulty ? `${r.difficulty}` : '-'}
                        </div>
                        <div>
                          <strong>Estimated Cost:</strong>{' '}
                          {r.estimatedIngredientCost
                            ? `£${r.estimatedIngredientCost}`
                            : '-'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-start">
                      <Link
                        href={`/recipe/${encodeURIComponent(String(r._id))}`}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold inline-block"
                      >
                        Cook Now!
                      </Link>
                    </div>

                    {/* Author info */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-2">
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: '50%',
                          overflow: 'hidden',
                          background: 'var(--colour1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 16,
                          color: 'var(--foreground)',
                        }}
                      >
                        {r.profileImage?.data ? (
                          <Image
                            src={`data:${r.profileImage.contentType};base64,${r.profileImage.data}`}
                            alt={r.authorUsername || 'author'}
                            width={48}
                            height={48}
                            style={{
                              objectFit: 'cover',
                              borderRadius: 'inherit',
                            }}
                          />
                        ) : (
                          (r.authorUsername || 'A')[0]
                        )}
                      </div>
                      <div
                        style={{
                          fontStyle: 'italic',
                          color: 'var(--foreground)',
                          fontSize: 16,
                          fontWeight: 600,
                        }}
                      >
                        {r.authorUsername}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
