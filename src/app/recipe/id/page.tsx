"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import css from "./page.module.css";

export default function RecipePage() {
  const { id } = useParams(); // 🔹 Get recipe ID from URL
  const [recipe, setRecipe] = useState<any>(null);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch a single recipe by ID
  useEffect(() => {
    if (!id) return;
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    fetch(`${baseUrl}/api/recipe?id=${id}`, { next: { revalidate: 0 } })
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then((data) => setRecipe(Array.isArray(data) ? data[0] : data))
      .catch((err) => console.error("Error loading recipe:", err));
  }, [id]);

  // Post a comment
  const handlePostComment = async () => {
    if (!commentText.trim() || !id) return;
    setLoading(true);
    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
      const res = await fetch(
        `${baseUrl}/api/recipe?id=${id}&action=comment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: commentText }),
        }
      );
      if (res.ok) {
        const updatedRecipe = await res.json();
        setRecipe(updatedRecipe);
        setCommentText("");
      } else {
        console.error("Failed to post comment:", await res.text());
      }
    } catch (err) {
      console.error("Error posting comment:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!recipe) {
    return (
      <div style={{ padding: 24 }}>
        <Navbar />
        <h1>Loading recipe...</h1>
      </div>
    );
  }

  // Convert recipe image correctly
  const firstImage = recipe.imagesData?.[0];
  const imageSrc =
    firstImage?.data && firstImage?.contentType
      ? `data:${firstImage.contentType};base64,${firstImage.data}`
      : recipe.images?.[0] || "/next.svg";

  const placeholderBase64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=";
  const placeholderDataUrl = `data:image/png;base64,${placeholderBase64}`;

  return (
    <div className={css.page}>
      <Navbar />
      <main className={css.container}>
        <div className={css.header}>
          <div className={css.imageWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc || placeholderDataUrl}
              alt={recipe.title || "recipe"}
              className={css.image}
            />
          </div>

          <div className={css.titleBlock}>
            <h1 className={css.title}>{recipe.title}</h1>
            <p className={css.description}>{recipe.description}</p>

            <div className={css.metaRow}>
              <div>
                Time Estimate: <strong>{recipe.timeEstimate || "—"}</strong>
              </div>
              <div>
                Difficulty Level: <strong>{recipe.difficulty || "—"}</strong>
              </div>
              <div>
                Estimated Ingredient Cost:{" "}
                <strong>
                  {recipe.estimatedIngredientCost
                    ? `£${recipe.estimatedIngredientCost}`
                    : "—"}
                </strong>
              </div>
            </div>
          </div>

          <div className={css.headerRight}>
            <div className={css.authorWrap}>
              <div className={css.authorAvatar}>
                {recipe.profileImage?.data ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`data:${recipe.profileImage.contentType};base64,${recipe.profileImage.data}`}
                    alt={recipe.authorUsername || "author"}
                  />
                ) : (
                  (recipe.authorUsername || "A")[0]
                )}
              </div>
              <div className={css.authorUsername}>
                {recipe.authorUsername || recipe.authorId}
              </div>
            </div>
          </div>
        </div>

        <div className={css.content}>
          <section className={css.ingredients}>
            <h3 className={css.sectionTitle}>Ingredients</h3>
            <ul className={css.ingredientsList}>
              {recipe.ingredients?.map((ing: any, i: number) => (
                <li key={i} className={css.ingredientItem}>
                  <span style={{ color: "#333", marginRight: 6 }}>•</span>
                  <div style={{ color: "#333" }}>
                    {ing.amount
                      ? `${ing.amount}${
                          ing.unit?.toLowerCase() !== "quantity"
                            ? ` ${ing.unit}`
                            : ""
                        } `
                      : ""}
                    {ing.name}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className={css.steps}>
            <h3 className={css.sectionTitle}>Recipe</h3>
            {recipe.steps?.map((s: string, idx: number) => (
              <div key={idx} style={{ marginBottom: 12 }}>
                <p style={{ margin: 0, color: "#333" }}>{s}</p>
              </div>
            ))}

            {/* Comment input box */}
            <div style={{ marginTop: 24, display: "flex", gap: 8 }}>
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                  fontSize: 14,
                }}
              />
              <button
                onClick={handlePostComment}
                disabled={loading}
                style={{
                  backgroundColor: "#78C047",
                  color: "white",
                  padding: "10px 16px",
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                {loading ? "Posting..." : "Post"}
              </button>
            </div>

            {/* Existing comments */}
            <div className={css.commentBox}>
              {recipe.comments?.map((c: any, i: number) => (
                <div key={i} className={css.commentRow}>
                  <div className={css.avatar}>
                    {c.profileImage?.data ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`data:${c.profileImage.contentType};base64,${c.profileImage.data}`}
                        alt={c.username || "user"}
                      />
                    ) : (
                      (c.username || "U")[0]
                    )}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>
                      {c.username || "Unknown"}
                    </div>
                    <div className={css.commentText}>{c.text}</div>
                    <div style={{ color: "#999", fontSize: 12 }}>
                      {c.createdAt
                        ? new Date(c.createdAt).toLocaleString()
                        : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
