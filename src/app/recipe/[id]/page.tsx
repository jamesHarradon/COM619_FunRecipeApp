'use client';
import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Navbar from '../../components/Navbar';
import Image from 'next/image';

export default function RecipePage() {
  const router = useRouter();
  const { id } = useParams();
  const { data: session } = useSession();
  const [recipe, setRecipe] = useState<any>(null);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [pendingActions, setPendingActions] = useState<{
    like?: boolean;
    favourite?: boolean;
  }>({});

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  const fetchRecipe = useCallback(
    async (opts?: { includeUser?: boolean }) => {
      if (!id) return;
      setLoading(true);
      setNotFound(false);

      try {
        const username = session?.user?.username;
        const url = new URL(`${baseUrl}/api/recipe`);
        url.searchParams.set('id', Array.isArray(id) ? id[0] : id);
        if (opts?.includeUser && username)
          url.searchParams.set('username', username);

        const res = await fetch(url.toString());
        if (!res.ok) throw new Error('Recipe not found');
        const data = await res.json();
        const recipeData = Array.isArray(data) ? data[0] : data;
        if (!recipeData) {
          setNotFound(true);
        } else {
          setRecipe(recipeData);
        }
      } catch (err) {
        console.error('Fetch recipe error:', err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    },
    [id, session?.user?.username, baseUrl],
  );

  useEffect(() => {
    fetchRecipe({ includeUser: true });
  }, [id, session?.user?.username, fetchRecipe]);

  const handleLike = async () => {
    if (!id) return;
    const username = session?.user?.username;
    if (!username) {
      router.push('/login');
      return;
    }
    if (pendingActions.like) return;

    setPendingActions((prev) => ({ ...prev, like: true }));

    const action = recipe.likedByUser ? 'unlike' : 'like';
    try {
      const idStr = Array.isArray(id) ? id[0] : id;
      const res = await fetch(
        `${baseUrl}/api/recipe?id=${encodeURIComponent(idStr)}&username=${encodeURIComponent(username)}&action=${action}`,
        { method: 'PATCH' },
      );
      if (!res.ok) throw new Error('Failed to update like');
      const updated = await res.json();
      setRecipe((prev: any) =>
        prev && prev._id === recipe._id
          ? {
              ...prev,
              likedByUser: !!updated.likedByUser,
              likes: updated.likes ?? prev.likes,
            }
          : prev,
      );
    } catch (err) {
      console.error('Like error:', err);
      await fetchRecipe({ includeUser: true });
    } finally {
      setPendingActions((prev) => ({ ...prev, like: false }));
    }
  };

  const handleFavourite = async () => {
    if (!id) return;
    const username = session?.user?.username;
    if (!username) {
      router.push('/login');
      return;
    }
    if (pendingActions.favourite) return;

    setPendingActions((prev) => ({ ...prev, favourite: true }));

    const action = recipe.favouritedByUser ? 'unfavourite' : 'favourite';
    try {
      const idStr = Array.isArray(id) ? id[0] : id;
      const res = await fetch(
        `${baseUrl}/api/recipe?id=${encodeURIComponent(idStr)}&username=${encodeURIComponent(username)}&action=${action}`,
        { method: 'PATCH' },
      );
      if (!res.ok) throw new Error('Failed to update favourite');
      const updated = await res.json();
      setRecipe((prev: any) =>
        prev && prev._id === recipe._id
          ? { ...prev, favouritedByUser: !!updated.favouritedByUser }
          : prev,
      );
    } catch (err) {
      console.error('Favourite error:', err);
      await fetchRecipe({ includeUser: true });
    } finally {
      setPendingActions((prev) => ({ ...prev, favourite: false }));
    }
  };

  const handlePostComment = async () => {
    if (!commentText.trim()) return;
    const username = session?.user?.username;
    if (!username) {
      router.push('/login');
      return;
    }

    setPosting(true);
    try {
      const idStr = Array.isArray(id) ? id[0] : id;
      const url = `/api/recipe?id=${encodeURIComponent(idStr ?? '')}`;
      const payload = {
        action: 'comment',
        text: commentText.trim(),
        username,
      };
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const updated = await res.json().catch(() => null);
      if (updated?.error) {
        console.error('Failed to update recipe:', updated.error);
      } else {
        setRecipe(updated);
        setCommentText('');
      }
    } catch (err) {
      console.error('Post comment error:', err);
      alert('Could not post comment.');
    } finally {
      setPosting(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] p-6 text-center">
        <Navbar />
        <h1>Loading recipe...</h1>
      </div>
    );
  if (notFound || !recipe)
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] p-6 text-center">
        <Navbar />
        <h1>Recipe does not exist</h1>
      </div>
    );

  const firstImage = recipe.imagesData?.[0];
  const imageSrc =
    firstImage?.data && firstImage?.contentType
      ? `data:${firstImage.contentType};base64,${firstImage.data}`
      : recipe.images?.[0];

  const isAuthed = !!session?.user?.username;
  const isLiked = !!recipe.likedByUser;
  const isFav = !!recipe.favouritedByUser;
  const pendingLike = !!pendingActions.like;
  const pendingFav = !!pendingActions.favourite;

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans">
      <Navbar />
      <main className="w-full p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row gap-6 relative">
          {/* Like + Favourite Buttons */}
          <div className="absolute top-0 right-0 flex gap-6 text-3xl select-none">
            <div
              onClick={!pendingLike ? handleLike : undefined}
              className={`flex items-center gap-2 transition transform ${
                isLiked
                  ? 'scale-125 text-red-500'
                  : 'scale-110 text-[var(--foreground)]'
              } ${pendingLike ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
              title={
                isAuthed
                  ? pendingLike
                    ? 'Updating...'
                    : isLiked
                      ? 'Unlike'
                      : 'Like'
                  : 'Login to like recipes'
              }
            >
              {isLiked ? '❤️' : '🤍'}
              <span className="text-base">{recipe.likes ?? 0}</span>
            </div>

            <div
              onClick={!pendingFav ? handleFavourite : undefined}
              className={`transition transform ${
                isFav
                  ? 'scale-150 text-yellow-400'
                  : 'scale-120 text-[var(--foreground)]'
              } ${pendingFav ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
              title={
                isAuthed
                  ? pendingFav
                    ? 'Updating...'
                    : isFav
                      ? 'Remove from favourites'
                      : 'Add to favourites'
                  : 'Login to favourite recipes'
              }
            >
              {isFav ? '★' : '☆'}
            </div>
          </div>

          {/* Image */}
          <div className="w-full sm:w-[430px] h-[430px] flex-shrink-0 rounded-lg overflow-hidden border-6 border-[var(--background)] shadow-lg bg-[var(--colour1)] flex items-center justify-center">
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={recipe.title || 'recipe'}
                width={430}
                height={430}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="text-gray-400">No image</div>
            )}
          </div>

          {/* Title & Meta */}
          <div className="flex-1 flex flex-col gap-4">
            <h1 className="text-3xl font-bold">{recipe.title}</h1>
            <p className="text-[var(--foreground)]">{recipe.description}</p>
            <div className="flex flex-col gap-1 text-[var(--foreground)] text-sm">
              <div>
                <strong>Time Estimate:</strong>{' '}
                {recipe.timeEstimate ? `${recipe.timeEstimate} minutes` : '-'}
              </div>
              <div>
                <strong>Difficulty Level:</strong> {recipe.difficulty ?? '-'}
              </div>
              <div>
                <strong>Estimated Ingredient Cost:</strong>{' '}
                {recipe.estimatedIngredientCost ?? '-'}
              </div>
            </div>

            {/* Author */}
            <div className="flex items-center gap-3 mt-auto">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-[var(--colour1)] flex items-center justify-center text-[var(--foreground)] text-lg">
                {recipe.profileImage?.data ? (
                  <Image
                    src={`data:${recipe.profileImage.contentType};base64,${recipe.profileImage.data}`}
                    alt={recipe.authorUsername || 'author'}
                    width={64}
                    height={64}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  (recipe.authorUsername || 'A')[0]
                )}
              </div>
              <div className="italic font-semibold text-[var(--foreground)] text-lg">
                {recipe.authorUsername || recipe.authorId}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="mt-6 space-y-6">
          {/* Ingredients */}
          <section className="bg-[var(--colour1)] p-4 rounded-lg">
            <h3 className="text-2xl mb-2">Ingredients</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 list-none">
              {recipe.ingredients?.map((ing: any, i: number) => (
                <li key={i} className="flex items-baseline gap-2">
                  <span>•</span>
                  <div>
                    {ing.amount
                      ? `${ing.amount}${ing.unit?.toLowerCase() !== 'quantity' ? ` ${ing.unit}` : ''} `
                      : ''}
                    {ing.name}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Steps */}
          <section className="bg-[var(--colour1)] p-4 rounded-lg">
            <h3 className="text-2xl mb-2">Recipe</h3>
            {recipe.steps?.map((step: string, idx: number) => (
              <p
                key={idx}
                className="whitespace-pre-wrap text-[var(--foreground)] mb-2"
              >
                {step}
              </p>
            ))}

            {/* Comment Input */}
            <div className="flex gap-2 mt-4">
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 p-2 rounded border border-[var(--foreground)] bg-[var(--background)] text-[var(--foreground)]"
              />
              <button
                disabled={posting}
                onClick={handlePostComment}
                className="bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded"
              >
                {posting ? 'Posting...' : 'Post'}
              </button>
            </div>

            {/* Comments */}
            <div className="mt-4 border-t border-[var(--foreground)] pt-4 space-y-4">
              {recipe.comments?.length ? (
                recipe.comments.map((c: any, i: number) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-[var(--colour1)] flex items-center justify-center text-[var(--foreground)]">
                      {c.profileImage?.data ? (
                        <Image
                          src={`data:${c.profileImage.contentType};base64,${c.profileImage.data}`}
                          alt={c.username || 'user'}
                          width={48}
                          height={48}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        (c.username || 'U')[0]
                      )}
                    </div>
                    <div>
                      <div className="font-semibold">
                        {c.username || 'Unknown'}
                      </div>
                      <div className="text-[var(--foreground)]">{c.text}</div>
                      <div className="text-sm text-[var(--foreground)]/70">
                        {c.createdAt
                          ? new Date(c.createdAt).toLocaleString()
                          : ''}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-[var(--foreground)]/60">
                  No comments yet.
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
