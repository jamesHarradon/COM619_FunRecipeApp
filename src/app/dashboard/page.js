// app/page.tsx (or any React component file)
// TailwindCSS required. In Next.js App Router, place this as app/page.tsx
// For CRA/Vite, export default and render in App.

import Image from "next/image"; // If not using Next.js, replace <Image> with <img>

export default function RecipeHeroPage() {
    return (
        <main className="h-screen bg-white flex items-center">
            <section className="w-full grid md:grid-cols-2 h-full">
                {/* Left panel: copy */}
                <div className="px-8 sm:px-12 py-14 md:py-20 flex flex-col justify-center gap-6">
                    <h2 className="text-green-600 text-5xl font-semibold tracking-wide font-[family-name:var(--font-lobster)]">Welcome</h2>

                    <h1 className="text-4xl leading-tight sm:text-5xl text-gray-900">
                        Fun Recipes
                        <br />
                        <span className="font-normal">for everyone, anytime</span>
                    </h1>

                    <div>
                        <a
                            href="#"
                            className="inline-flex items-center gap-3 rounded bg-green-600 px-5 py-3 text-white font-medium shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 transition"
                        >
                            Find out more
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="size-5"
                                aria-hidden="true"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M3.75 12a.75.75 0 0 1 .75-.75h13.19l-4.72-4.72a.75.75 0 1 1 1.06-1.06l6 6a.75.75 0 0 1 0 1.06l-6 6a.75.75 0 1 1-1.06-1.06l4.72-4.72H4.5A.75.75 0 0 1 3.75 12Z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </a>
                    </div>
                </div>

                {/* Right panel: image */}
                <div className="relative h-[320px] md:h-auto md:min-h-[420px]">
                    <Image
                        src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=781"
                        alt="Sliced pizza on a board"
                        fill
                        className="object-cover object-center"
                        priority
                    />
                </div>
            </section>
        </main>
    );
}
