'use client';

import { useEffect, useState } from 'react';
import NavBar from '../components/Navbar';
import { useRouter } from 'next/navigation';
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

  // favourites state: map of recipeId -> boolean
  const [favourites, setFavourites] = useState<Record<string, boolean>>({});

  // load favourites from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem('favouritedRecipes');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') setFavourites(parsed);
      }
    } catch (e) {
      console.warn('Failed to read favourites from localStorage', e);
    }
  }, []);

  // persist favourites to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('favouritedRecipes', JSON.stringify(favourites));
    } catch (e) {
      console.warn('Failed to save favourites to localStorage', e);
    }
  }, [favourites]);

  async function fetchRecipes() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (difficulty) params.set('difficulty', difficulty);
      if (sortBy) params.set('sortBy', sortBy);
      if (order) params.set('order', order);

      const res = await fetch(`/api/recipe?${params.toString()}`);
      if (!res.ok) throw new Error(`Fetch failed (${res.status})`);
      const data = await res.json();
      setRecipes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }

  function applyClientFilters(recipes: any[]) {
    let filtered = [...recipes];

    if (cost) {
      filtered = filtered.filter((r) => {
        const value = parseFloat(
          r.estimatedIngredientCost?.replace(/[^\d.]/g, '') || '0',
        );
        switch (cost) {
          case '5-10':
            return value >= 5 && value <= 10;
          case '10-20':
            return value >= 10 && value <= 20;
          case '30-50':
            return value >= 30 && value <= 50;
          case '50+':
            return value >= 50;
          default:
            return true;
        }
      });
    }

    if (time) {
      filtered = filtered.filter((r) => {
        const mins = parseFloat(r.timeEstimate?.replace(/[^\d.]/g, '') || '0');
        switch (time) {
          case '5-10':
            return mins >= 5 && mins <= 10;
          case '10-30':
            return mins >= 10 && mins <= 30;
          case '30-60':
            return mins >= 30 && mins <= 60;
          case '60+':
            return mins >= 60;
          default:
            return true;
        }
      });
    }

    return filtered;
  }

  useEffect(() => {
    fetchRecipes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, difficulty, sortBy, order]);

  async function handleLike(id: string) {
    // Optimistic local update first
    setRecipes((prev) =>
      prev.map((r) =>
        String(r._id) === id ? { ...r, likes: (r.likes ?? 0) + 1 } : r,
      ),
    );

    // Then send to server in background
    try {
      const res = await fetch(
        `/api/recipe?id=${encodeURIComponent(id)}&action=like`,
        { method: 'PATCH' },
      );
      if (!res.ok) throw new Error('Failed to like');
    } catch (err) {
      console.error(err);
      // Revert like on error
      setRecipes((prev) =>
        prev.map((r) =>
          String(r._id) === id
            ? { ...r, likes: Math.max((r.likes ?? 1) - 1, 0) }
            : r,
        ),
      );
    }
  }

  // Toggle favourite locally (no backend)
  function toggleFavourite(id: string) {
    setFavourites((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (!next[id]) delete next[id];
      return next;
    });
  }

  function renderMetaLine(recipe: any) {
    return (
      <div className="text-sm text-gray-600 space-y-1">
        <div>
          <strong>Time:</strong> {recipe.timeEstimate ?? '—'}
        </div>
        <div>
          <strong>Difficulty:</strong> {recipe.difficulty ?? '—'}
        </div>
        <div>
          <strong>Estimated Cost:</strong>{' '}
          {recipe.estimatedIngredientCost ?? '—'}
        </div>
      </div>
    );
  }

  const filteredRecipes = applyClientFilters(recipes);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <NavBar />

      <main className="max-w-6xl mx-auto p-6">
        {/* Search + Filters */}
        <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <input
                type="search"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 min-w-[180px] border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-300"
              />

              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 min-w-[140px]"
              >
                <option value="">Difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Hard">Hard</option>
              </select>

              <select
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 min-w-[140px]"
              >
                <option value="">Cost</option>
                <option value="5-10">£5–10</option>
                <option value="10-20">£10–20</option>
                <option value="30-50">£30–50</option>
                <option value="50+">£50+</option>
              </select>

              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 min-w-[140px]"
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
                className="border border-gray-300 rounded-lg px-3 py-2"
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
                className="border border-gray-300 rounded px-3 py-2 text-sm"
              >
                {order === 'desc' ? '↓' : '↑'}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <p className="text-center text-gray-500">Loading recipes...</p>
        ) : filteredRecipes.length === 0 ? (
          <p className="text-center text-gray-500">No recipes found.</p>
        ) : (
          <div className="space-y-5">
            {filteredRecipes.map((r) => {
              const key =
                r._id ?? r.id ?? Math.random().toString(36).slice(2, 9);
              const firstImage = r.imagesData?.[0];
              const imageSrc =
                firstImage?.data && firstImage?.contentType
                  ? `data:${firstImage.contentType};base64,${firstImage.data}`
                  : PLACEHOLDER_SVG_DATA_URI;

              const recipeId = String(r._id ?? r.id ?? key);
              const isFavourited = Boolean(favourites[recipeId]);

              return (
                <article
                  key={key}
                  className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col sm:flex-row relative"
                >
                  <div className="sm:w-1/3 w-full h-48 sm:h-auto relative flex-shrink-0">
                    <img
                      src={imageSrc}
                      alt={r.title}
                      className="object-cover w-full h-full"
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

                        {/* like + favourite controls */}
                        <div className="flex items-center gap-3 text-sm">
                          {/* LIKE (emoji) */}
                          <button
                            onClick={() => handleLike(String(r._id))}
                            className="flex items-center gap-1 hover:opacity-90"
                            title="Like"
                          >
                            <span style={{ fontSize: 18 }}>❤️</span>
                            <span style={{ fontSize: 14, color: '#333' }}>
                              {r.likes ?? 0}
                            </span>
                          </button>

                          {/* FAVOURITE (local only) */}
                          <button
                            onClick={() => toggleFavourite(recipeId)}
                            className="flex items-center gap-1 hover:opacity-90"
                            title={
                              isFavourited
                                ? 'Remove favourite'
                                : 'Add favourite'
                            }
                          >
                            <span
                              style={{
                                fontSize: 34,
                                color: isFavourited ? '#FFD700' : '#888',
                                transform: isFavourited ? 'scale(1.1)' : 'none',
                                transition:
                                  'color 0.12s ease, transform 0.12s ease',
                              }}
                            >
                              {isFavourited ? '★' : '☆'}
                            </span>
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mt-2 line-clamp-3">
                        {r.description ?? ''}
                      </p>

                      <div className="mt-3">{renderMetaLine(r)}</div>
                    </div>

                    <div className="mt-4 flex justify-start">
                      <Link
                        href={`/recipe/${encodeURIComponent(String(r._id))}`}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold inline-block"
                      >
                        Cook Now!
                      </Link>
                    </div>

                    {/* Author info at bottom right */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-2">
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: '50%',
                          overflow: 'hidden',
                          background: '#ddd',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 16,
                          color: '#333',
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
                          color: '#333',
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
