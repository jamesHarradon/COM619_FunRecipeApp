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
