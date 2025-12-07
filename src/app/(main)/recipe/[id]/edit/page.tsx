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
import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

interface Ingredient {
  amount: number | string;
  unit: string;
  name: string;
}

export default function EditRecipePage() {
  const { id } = useParams();
  const router = useRouter();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const { data: session, status } = useSession();

  const [recipe, setRecipe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [newIngredient, setNewIngredient] = useState<Ingredient>({
    amount: '',
    unit: '',
    name: '',
  });

  const stepsRefs = useRef<Record<number, HTMLTextAreaElement | null>>({});

  // Redirect unauthenticated users
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Load recipe when logged in
  useEffect(() => {
    const fetchRecipe = async () => {
      if (!id || status !== 'authenticated') return;
      setLoading(true);

      try {
        const loggedInUsername = (session?.user as any)?.username;
        const res = await fetch(
          `${baseUrl}/api/recipe?id=${id}${
            loggedInUsername ? `&username=${loggedInUsername}` : ''
          }`,
        );

        // if (!res.ok) throw new Error('Failed to fetch recipe');
        if (!res.ok) {
          if (res.status === 403) {
            setUnauthorized(true);
            setRecipe(null);
            return;
          }
          throw new Error(`Recipe not found`);
        }

        const data = await res.json();
        const recipeData = Array.isArray(data) ? data[0] : data;

        if (!recipeData) throw new Error('Recipe not found');
        recipeData.ingredients = recipeData.ingredients || [];

        // Check if current user owns this recipe
        if (
          recipeData.authorUsername &&
          recipeData.authorUsername !== loggedInUsername
        ) {
          setUnauthorized(true);
          setRecipe(null);
          return;
        }

        const firstImage = recipeData.imagesData?.[0];
        if (firstImage?.data && firstImage?.contentType) {
          setImagePreview(
            `data:${firstImage.contentType};base64,${firstImage.data}`,
          );
        }

        setRecipe(recipeData);
      } catch (error) {
        console.error(error);
        setRecipe(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id, status, session, baseUrl]);

  // Auto resize all step textareas
  useEffect(() => {
    if (!recipe?.steps) return;
    Object.keys(stepsRefs.current).forEach((k) => {
      const idx = Number(k);
      const ta = stepsRefs.current[idx];
      if (ta) {
        ta.style.height = 'auto';
        ta.style.height = `${Math.max(80, ta.scrollHeight)}px`;
      }
    });
  }, [recipe?.steps]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleIngredientChange = (
    index: number,
    key: keyof Ingredient,
    value: any,
  ) => {
    const updated = [...recipe.ingredients];
    updated[index] = { ...updated[index], [key]: value };
    setRecipe({ ...recipe, ingredients: updated });
  };

  const addIngredientFromRow = () => {
    if (!newIngredient.name.trim()) return;
    const updated = [...(recipe.ingredients || []), { ...newIngredient }];
    setRecipe({ ...recipe, ingredients: updated });
    setNewIngredient({ amount: '', unit: '', name: '' });
  };

  const removeIngredient = (index: number) => {
    const updated = [...recipe.ingredients];
    updated.splice(index, 1);
    setRecipe({ ...recipe, ingredients: updated });
  };

  const addStep = () => setRecipe({ ...recipe, steps: [...recipe.steps, ''] });

  const removeStep = (index: number) => {
    const updated = [...recipe.steps];
    updated.splice(index, 1);
    setRecipe({ ...recipe, steps: updated });
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) return;
    const items = Array.from(recipe.steps);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);
    setRecipe({ ...recipe, steps: items });
  };

  const handleVisibility = (visibility: 'public' | 'private') => {
    setRecipe({
      ...recipe,
      isPublic: visibility === 'public', // sets to true if 'public', false if 'private'
    });
  };

  const handleSave = async () => {
    if (!session) return;
    setSaving(true);

    const imagePayload =
      imagePreview && imagePreview.startsWith('data:')
        ? [
            {
              data: imagePreview,
              contentType: imagePreview.split(';')[0].split(':')[1],
            },
          ]
        : recipe.imagesData || [];

    const payload = {
      ...recipe,
      isPublic: recipe.isPublic,
      imagesData: imagePayload,
      authorUsername: (session.user as any)?.username,
    };

    try {
      const res = await fetch(`${baseUrl}/api/recipe?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to save');
      }

      router.push(`/recipe/${id}`);
    } catch (err) {
      console.error(err);
      alert('Failed to save recipe');
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
        <div style={{ padding: 24, textAlign: 'center' }}>
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
        <div style={{ padding: 24, textAlign: 'center' }}>
          <h2>You do not have permission to edit this recipe.</h2>
          <button
            onClick={() => router.push(`/recipe/${id}`)}
            style={{
              marginTop: 16,
              background: '#78C047',
              color: '#fff',
              padding: '10px 16px',
              borderRadius: 8,
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Back to Recipe
          </button>
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
        <div style={{ padding: 24, textAlign: 'center' }}>
          <h2>Recipe not found</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <main
        style={{
          maxWidth: 1400,
          margin: '0 auto',
          padding: '16px 20px',
          paddingTop: '18px',
        }}
      >
        <div style={{ marginBottom: 16 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>
            Edit Recipe - {recipe.title}
          </h1>
        </div>

        {/* Image and Details Section */}
        <div
          style={{
            display: 'flex',
            gap: 20,
            alignItems: 'flex-start',
            width: '100%',
          }}
        >
          <div
            style={{
              flex: '0 0 380px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div
              style={{
                width: 380,
                height: 380,
                borderRadius: 8,
                overflow: 'hidden',
                border: '6px solid var(--colour1)',
                boxShadow: '0 8px 28px rgba(0,0,0,0.08)',
                background: 'var(--colour1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {imagePreview ? (
                <Image
                  src={imagePreview}
                  alt="recipe"
                  width={380}
                  height={380}
                  style={{ objectFit: 'cover' }}
                />
              ) : (
                <div style={{ color: '#999' }}>No image</div>
              )}
            </div>

            <label
              htmlFor="image-upload"
              style={{
                display: 'inline-block',
                marginTop: 6,
                background: '#78C047',
                color: 'white',
                padding: '10px 14px',
                borderRadius: 8,
                cursor: 'pointer',
                fontWeight: 600,
                textAlign: 'center',
                width: 'fit-content',
              }}
            >
              Upload Image
            </label>
            <input
              id="image-upload"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageUpload}
            />
          </div>

          <div style={{ flex: 1, minWidth: 420 }}>
            <div style={{ marginBottom: 8 }}>
              <label
                style={{ display: 'block', fontWeight: 700, marginBottom: 6 }}
              >
                Description
              </label>
              <textarea
                value={recipe.description || ''}
                onChange={(e) =>
                  setRecipe({ ...recipe, description: e.target.value })
                }
                style={{
                  width: '100%',
                  minHeight: 160,
                  padding: 12,
                  borderRadius: 8,
                  border: '1px solid #ddd',
                  resize: 'vertical',
                  fontSize: 15,
                  lineHeight: 1.45,
                  whiteSpace: 'pre-wrap',
                  background: 'var(--colour1)',
                  color: 'var(--foreground)',
                }}
                placeholder="Write a short description..."
              />
            </div>

            <div
              style={{
                display: 'flex',
                gap: 12,
                marginTop: 10,
                alignItems: 'center',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: '1 1 160px' }}>
                <label
                  style={{
                    fontSize: 13,
                    color: 'var(--foreground)',
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  Time Estimate
                </label>
                <input
                  value={recipe.timeEstimate || ''}
                  onChange={(e) =>
                    setRecipe({ ...recipe, timeEstimate: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #ddd',
                    fontSize: 14,
                    background: 'var(--colour1)',
                    color: 'var(--foreground)',
                  }}
                  placeholder="e.g. 20 minutes"
                />
              </div>

              <div style={{ flex: '1 1 160px' }}>
                <label
                  style={{
                    fontSize: 13,
                    color: 'var(--foreground)',
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  Price Estimate
                </label>
                <input
                  value={recipe.estimatedIngredientCost || ''}
                  onChange={(e) =>
                    setRecipe({
                      ...recipe,
                      estimatedIngredientCost: e.target.value,
                    })
                  }
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #ddd',
                    fontSize: 14,
                    background: 'var(--colour1)',
                    color: 'var(--foreground)',
                  }}
                  placeholder="e.g. £24.00"
                />
              </div>

              <div style={{ flex: '0 0 160px' }}>
                <label
                  style={{
                    fontSize: 13,
                    color: 'var(--foreground)',
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  Difficulty
                </label>
                <select
                  value={recipe.difficulty || ''}
                  onChange={(e) =>
                    setRecipe({ ...recipe, difficulty: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #ddd',
                    fontSize: 14,
                    background: 'var(--colour1)',
                    color: 'var(--foreground)',
                  }}
                >
                  <option value="">Select</option>
                  <option value="Easy">Easy</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Ingredients Section */}
        <section style={{ marginTop: 26 }}>
          <h2 style={{ fontSize: 20 }}>Ingredients</h2>
          <div
            style={{
              marginTop: 12,
              display: 'grid',
              gridTemplateColumns: '80px 140px 1fr 110px',
              gap: 10,
              alignItems: 'center',
            }}
          >
            <input
              type="text"
              value={newIngredient.amount as string}
              onChange={(e) =>
                setNewIngredient({ ...newIngredient, amount: e.target.value })
              }
              placeholder="Qty"
              style={{
                padding: '8px 10px',
                borderRadius: 6,
                border: '1px solid #ddd',
                textAlign: 'center',
                fontSize: 14,
                background: 'var(--colour1)',
                color: 'var(--foreground)',
              }}
            />
            <input
              type="text"
              value={newIngredient.unit}
              onChange={(e) =>
                setNewIngredient({ ...newIngredient, unit: e.target.value })
              }
              placeholder="Unit"
              style={{
                padding: '8px 10px',
                borderRadius: 6,
                border: '1px solid #ddd',
                fontSize: 14,
                background: 'var(--colour1)',
                color: 'var(--foreground)',
              }}
            />
            <input
              type="text"
              value={newIngredient.name}
              onChange={(e) =>
                setNewIngredient({ ...newIngredient, name: e.target.value })
              }
              placeholder="Ingredient name"
              style={{
                padding: '8px 10px',
                borderRadius: 6,
                border: '1px solid #ddd',
                fontSize: 14,
                background: 'var(--colour1)',
                color: 'var(--foreground)',
              }}
            />
            <button
              onClick={addIngredientFromRow}
              style={{
                background: '#78C047',
                color: '#fff',
                borderRadius: 8,
                padding: '10px 12px',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
              }}
            >
              + Add
            </button>
          </div>

          <div
            style={{
              marginTop: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {(recipe.ingredients || []).map((ing: Ingredient, i: number) => (
              <div
                key={i}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '80px 140px 1fr 48px',
                  gap: 10,
                  alignItems: 'center',
                }}
              >
                <input
                  type="text"
                  value={ing.amount as string}
                  onChange={(e) =>
                    handleIngredientChange(i, 'amount', e.target.value)
                  }
                  style={{
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: '1px solid #ddd',
                    textAlign: 'center',
                    fontSize: 14,
                    background: 'var(--colour1)',
                    color: 'var(--foreground)',
                  }}
                />
                <input
                  type="text"
                  value={ing.unit}
                  onChange={(e) =>
                    handleIngredientChange(i, 'unit', e.target.value)
                  }
                  style={{
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: '1px solid #ddd',
                    fontSize: 14,
                    background: 'var(--colour1)',
                    color: 'var(--foreground)',
                  }}
                />
                <input
                  type="text"
                  value={ing.name}
                  onChange={(e) =>
                    handleIngredientChange(i, 'name', e.target.value)
                  }
                  style={{
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: '1px solid #ddd',
                    fontSize: 14,
                    background: 'var(--colour1)',
                    color: 'var(--foreground)',
                  }}
                />
                <button
                  onClick={() => removeIngredient(i)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 8,
                    background: '#ff4d4f',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 6,
                  }}
                >
                  <Image
                    src="/images/delete.png"
                    alt="delete"
                    width={20}
                    height={20}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Steps Section */}
        <section style={{ marginTop: 28 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h2 style={{ fontSize: 20 }}>Recipe Steps</h2>
            <button
              onClick={addStep}
              style={{
                background: '#78C047',
                color: '#fff',
                borderRadius: 8,
                padding: '8px 12px',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
              }}
            >
              + Add Step
            </button>
          </div>

          <div style={{ marginTop: 12 }}>
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="steps">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    {recipe.steps.map((step: string, idx: number) => (
                      <Draggable
                        key={String(idx)}
                        draggableId={String(idx)}
                        index={idx}
                      >
                        {(providedDraggable) => (
                          <div
                            ref={providedDraggable.innerRef}
                            {...providedDraggable.draggableProps}
                            style={{
                              display: 'flex',
                              gap: 12,
                              alignItems: 'flex-start',
                              padding: 12,
                              borderRadius: 10,
                              border: '1px solid #eee',
                              background: 'var(--colour1)',
                              boxShadow: '0 3px 8px rgba(0,0,0,0.03)',
                              ...providedDraggable.draggableProps.style,
                            }}
                          >
                            {/* drag handle (small area) */}
                            <div
                              {...providedDraggable.dragHandleProps}
                              style={{ cursor: 'grab', paddingTop: 6 }}
                            >
                              <div
                                style={{
                                  width: 22,
                                  height: 22,
                                  borderRadius: 6,
                                  background: '#e6e6e6',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: 12,
                                }}
                              >
                                ☰
                              </div>
                            </div>

                            {/* step number */}
                            <div
                              style={{
                                minWidth: 28,
                                fontWeight: 700,
                                color: 'var(--foreground)',
                                paddingTop: 8,
                              }}
                            >
                              {idx + 1}.
                            </div>

                            {/* auto-sizing textarea for step body */}
                            <textarea
                              ref={(el) => {
                                stepsRefs.current[idx] = el;
                              }}
                              value={step}
                              onChange={(e) => {
                                const updated = [...recipe.steps];
                                updated[idx] = e.target.value;
                                setRecipe({ ...recipe, steps: updated });

                                const ta = stepsRefs.current[idx];
                                if (ta) {
                                  ta.style.height = 'auto';
                                  ta.style.height = `${Math.max(80, ta.scrollHeight)}px`;
                                }
                              }}
                              placeholder="Step instructions..."
                              style={{
                                flex: 1,
                                minHeight: 60,
                                maxHeight: 1000,
                                padding: 10,
                                borderRadius: 8,
                                border: '1px solid #e5e7eb',
                                fontSize: 16,
                                lineHeight: 1.5,
                                resize: 'none',
                                overflow: 'auto',
                                whiteSpace: 'pre-wrap',
                                background: 'var(--colour1)',
                                color: 'var(--foreground)',
                              }}
                            />

                            {/* delete button */}
                            <div style={{ marginLeft: 8 }}>
                              <button
                                onClick={() => removeStep(idx)}
                                style={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: 8,
                                  background: '#ff4d4f',
                                  border: 'none',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  padding: 6,
                                }}
                                aria-label={`Delete step ${idx + 1}`}
                              >
                                <Image
                                  src="/images/delete.png"
                                  alt="delete"
                                  width={20}
                                  height={20}
                                />
                              </button>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        </section>
        <div
          style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}
        ></div>

        {/* Save */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginTop: 22,
            gap: 15,
          }}
        >
          <button
            className={`flex items-center justify-center min-w-[120px] p-2 sm:px-3 sm:py-2 rounded-md transition active:scale-[0.98]
               bg-[var(--default-field-color)] text-[var(--default-font-color)] 
               shadow-md hover:shadow-xl active:shadow-md hover:bg-gray-10 cursor-pointer`}
            onClick={() =>
              !recipe.isPublic
                ? handleVisibility('public')
                : handleVisibility('private')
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
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              background: '#78C047',
              color: '#fff',
              padding: '10px 16px',
              borderRadius: 8,
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </main>
    </div>
  );
}

type Props = React.SVGProps<SVGSVGElement>;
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
