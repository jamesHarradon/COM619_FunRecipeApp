'use client';
import Navbar from '../components/Navbar';

export default function RecipesPage() {
  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">My Recipes</h1>
          <p className="text-gray-600">Recipe listing page coming soon!</p>
        </div>
      </main>
    </div>
  );
}
