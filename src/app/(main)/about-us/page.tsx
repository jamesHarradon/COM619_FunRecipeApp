/*
 * Copyright (C) 2024 FunRecipe
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import Image from 'next/image';

export default function AboutUs() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--default-font-color)]">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Page Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-16">
          About Us
        </h1>
        {/* What We Do Section */}
        <div className="grid md:grid-cols-2 gap-8 items-center mb-20">
          <div className="order-2 md:order-1">
            <h2 className="text-3xl font-bold mb-6">What We Do</h2>
            <p className="text-base leading-relaxed">
              At Fun Recipe, we bring people together through the joy of
              cooking. Our platform lets you share your favorite recipes,
              discover new dishes, and connect with others who love food as much
              as you do. Whether it&apos;s a quick family dinner, a creative
              dessert, or a recipe that&apos;s been passed down for generations,
              Fun Up is your space to upload, explore, and get inspired - one
              meal at a time.
            </p>
          </div>
          <div className="order-1 md:order-2">
            <div className="relative w-full h-64 md:h-80 rounded-lg overflow-hidden shadow-lg">
              <Image
                src="/images/GroupCooking.jpg"
                alt="Group cooking together"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
        {/* Our Mission Section */}
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="relative w-full h-64 md:h-80 rounded-lg overflow-hidden shadow-lg">
              <Image
                src="/images/ChildCooking.jpg"
                alt="Child cooking with parent"
                fill
                className="object-cover"
              />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
            <p className="text-base leading-relaxed mb-4">
              Our mission is simple: to make cooking fun, social, and accessible
              for everyone.
            </p>
            <p className="text-base leading-relaxed">
              We believe food is more than just what&apos;s on the plate -
              it&apos;s about creativity, connection, and shared experiences. By
              encouraging people to cook together, share ideas, and celebrate
              their kitchen successes (and even the occasional mishaps!),
              we&apos;re building a community that turns everyday cooking into
              something joyful and memorable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
