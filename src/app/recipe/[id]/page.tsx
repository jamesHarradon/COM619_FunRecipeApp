'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Image from 'next/image';

export default function RecipePage() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState<any>(null);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [favourited, setFavourited] = useState(false); // ⭐ toggle state

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setNotFound(false);

    fetch(`${baseUrl}/api/recipe?id=${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Recipe not found');
        return res.json();
      })
      .then((data) => {
        const recipeData = Array.isArray(data) ? data[0] : data;
        if (!recipeData) setNotFound(true);
        else {
          setRecipe(recipeData);
          setLikes(recipeData.likes || 0);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  // --- Like toggle handler ---
  const handleLike = async () => {
    if (!id) return;
    const action = liked ? 'unlike' : 'like';
    setLiked(!liked);
    setLikes((prev) => prev + (liked ? -1 : 1)); // optimistic UI update

    try {
      const res = await fetch(
        `${baseUrl}/api/recipe?id=${id}&action=${action}`,
        {
          method: 'PATCH',
        },
      );
      if (!res.ok) throw new Error('Failed to update like');
      const updated = await res.json();
      setLikes(updated.likes ?? 0);
    } catch {
      // revert optimistic update if failed
      setLiked((prev) => !prev);
      setLikes((prev) => prev + (liked ? 1 : -1));
    }
  };

  // --- Favourite toggle handler (visual only) ---
  const handleFavourite = () => {
    setFavourited((prev) => !prev);
  };

  // --- Comment submission handler (no backend yet) ---
  const handlePostComment = async () => {
    // placeholder behaviour — no real server call until you add auth / API
    if (!commentText.trim()) return;
    setPosting(true);
    // small visual feedback then clear input
    setTimeout(() => {
      setPosting(false);
      setCommentText('');
    }, 600);
  };

  // --- LOADING STATE ---
  if (loading) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Navbar />
        <h1>Loading recipe...</h1>
      </div>
    );
  }

  // --- NOT FOUND STATE ---
  if (notFound || !recipe) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Navbar />
        <h1>Recipe does not exist</h1>
      </div>
    );
  }

  const firstImage = recipe.imagesData?.[0];
  const imageSrc =
    firstImage?.data && firstImage?.contentType
      ? `data:${firstImage.contentType};base64,${firstImage.data}`
      : recipe.images?.[0] || '/next.svg';

  return (
    <div
      style={{
        background: '#fff',
        color: '#222',
        minHeight: '100vh',
        fontFamily: 'Inter, Arial, Helvetica, sans-serif',
      }}
    >
      <Navbar />
      <main
        style={{
          width: '100%',
          margin: 0,
          background: '#fff',
          padding: '24px 40px',
        }}
      >
        {/* HEADER */}
        <div
          style={{
            display: 'flex',
            gap: 20,
            alignItems: 'stretch',
            position: 'relative',
          }}
        >
          {/* LIKE + FAVOURITE BUTTONS */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              fontSize: 28,
              userSelect: 'none',
            }}
          >
            {/* LIKE BUTTON */}
            <div
              onClick={handleLike}
              style={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                color: liked ? 'red' : '#aaa',
              }}
              title={liked ? 'Unlike' : 'Like'}
            >
              ❤️ <span style={{ fontSize: 18, color: '#333' }}>{likes}</span>
            </div>

            {/* FAVOURITE BUTTON */}
            <div
              onClick={handleFavourite}
              style={{
                cursor: 'pointer',
                color: favourited ? '#FFD700' : '#aaa',
                fontSize: 34,
                transition: 'color 0.2s ease, transform 0.12s ease',
                transform: favourited ? 'scale(1.5)' : 'scale(1.2)',
              }}
              title={
                favourited
                  ? 'Remove from favourites (coming soon)'
                  : 'Add to favourites (coming soon)'
              }
            >
              {favourited ? '★' : '☆'}
            </div>
          </div>

          {/* IMAGE */}
          <div style={{ width: 430, flexShrink: 0 }}>
            <Image
              src={imageSrc}
              alt={recipe.title || 'recipe'}
              width={430}
              height={430}
              style={{
                objectFit: 'cover',
                border: '6px solid #fff',
                boxShadow: '0 8px 28px rgba(0,0,0,0.08)',
                borderRadius: '6px',
              }}
            />
          </div>

          {/* TITLE / META */}
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: 32, color: '#111' }}>
              {recipe.title}
            </h1>
            <p style={{ marginTop: 6, color: '#555' }}>{recipe.description}</p>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                alignItems: 'flex-start',
                marginTop: 8,
                color: '#666',
                fontSize: 13,
              }}
            >
              <div>
                Time Estimate: <strong>{recipe.timeEstimate || '-'}</strong>
              </div>
              <div>
                Difficulty Level: <strong>{recipe.difficulty || '-'}</strong>
              </div>
              <div>
                Estimated Ingredient Cost:{' '}
                <strong>
                  {recipe.estimatedIngredientCost
                    ? `£${recipe.estimatedIngredientCost}`
                    : '-'}
                </strong>
              </div>
            </div>
          </div>

          {/* AUTHOR */}
          <div
            style={{
              marginLeft: 0,
              position: 'absolute',
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              zIndex: 5,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                justifyContent: 'flex-end',
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: '#ddd',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                  color: '#333',
                  overflow: 'hidden',
                  flex: '0 0 auto',
                }}
              >
                {recipe.profileImage?.data ? (
                  <Image
                    src={`data:${recipe.profileImage.contentType};base64,${recipe.profileImage.data}`}
                    alt={recipe.authorUsername || 'author'}
                    width={64}
                    height={64}
                    style={{
                      objectFit: 'cover',
                      borderRadius: 'inherit',
                    }}
                  />
                ) : (
                  (recipe.authorUsername || 'A')[0]
                )}
              </div>
              <div
                style={{
                  fontStyle: 'italic',
                  color: '#333',
                  fontSize: 20,
                  fontWeight: 600,
                }}
              >
                {recipe.authorUsername || recipe.authorId}
              </div>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div style={{ display: 'block', marginTop: 18 }}>
          {/* INGREDIENTS */}
          <section
            style={{
              background: '#fff',
              padding: 18,
              borderBottom: '1px solid #eee',
            }}
          >
            <h3 style={{ fontSize: 24, margin: '0 0 12px 0' }}>Ingredients</h3>
            <ul
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '10px 18px',
                listStyle: 'none',
                margin: 0,
                padding: 0,
              }}
            >
              {recipe.ingredients?.map((ing: any, i: number) => (
                <li
                  key={i}
                  style={{
                    display: 'flex',
                    gap: 10,
                    alignItems: 'baseline',
                    padding: '6px 0',
                  }}
                >
                  <span style={{ color: '#333', marginRight: 6 }}>•</span>
                  <div style={{ color: '#333' }}>
                    {ing.amount
                      ? `${ing.amount}${
                          ing.unit?.toLowerCase() !== 'quantity'
                            ? ` ${ing.unit}`
                            : ''
                        } `
                      : ''}
                    {ing.name}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* STEPS */}
          <section style={{ background: '#fff', padding: 18 }}>
            <h3 style={{ fontSize: 24, margin: '0 0 12px 0' }}>Recipe</h3>
            {recipe.steps?.map((step: string, idx: number) => (
              <p
                key={idx}
                style={{ margin: 0, color: '#333', lineHeight: 1.5 }}
              >
                {step
                  .split('\n')
                  .map((line, lineIdx) =>
                    line.trim() === '' ? (
                      <br key={lineIdx} />
                    ) : (
                      <span key={lineIdx}>{line.trim()} </span>
                    ),
                  )}
              </p>
            ))}

            {/* COMMENT INPUT (placed ABOVE comments as requested) */}
            <div
              style={{
                marginTop: 24,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  borderRadius: 6,
                  border: '1px solid #ccc',
                  fontSize: 14,
                }}
              />
              <button
                disabled={posting}
                onClick={handlePostComment}
                style={{
                  backgroundColor: '#78C047',
                  color: 'white',
                  padding: '10px 16px',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                {posting ? 'Posting...' : 'Post'}
              </button>
            </div>

            {/* COMMENTS (below the input) */}
            <div
              style={{
                marginTop: 20,
                borderTop: '1px solid #eee',
                paddingTop: 16,
              }}
            >
              {recipe.comments?.length ? (
                recipe.comments.map((c: any, i: number) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: 20,
                      marginBottom: 12,
                      alignItems: 'flex-start',
                      minHeight: 56,
                      paddingTop: 4,
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        background: '#ddd',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 13,
                        color: '#333',
                        overflow: 'hidden',
                        flex: '0 0 auto',
                      }}
                    >
                      {c.profileImage?.data ? (
                        <Image
                          src={`data:${c.profileImage.contentType};base64,${c.profileImage.data}`}
                          alt={c.username || 'user'}
                          width={48}
                          height={48}
                          style={{
                            objectFit: 'cover',
                            borderRadius: 'inherit',
                          }}
                        />
                      ) : (
                        (c.username || 'U')[0]
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {c.username || 'Unknown'}
                      </div>
                      <div style={{ color: '#444', lineHeight: 1.4 }}>
                        {c.text}
                      </div>
                      <div style={{ color: '#999', fontSize: 12 }}>
                        {c.createdAt
                          ? new Date(c.createdAt).toLocaleString()
                          : ''}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: '#999' }}>No comments yet.</div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
