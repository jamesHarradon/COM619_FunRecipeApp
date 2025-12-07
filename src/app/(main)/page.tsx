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

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

const DashboardPage: React.FC = () => {
  const router = useRouter();

  return (
    <div className="h-[calc(100vh-70px)] overflow-hidden flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <main className="flex-1 flex items-center overflow-hidden">
        <section className="w-full grid md:grid-cols-2 h-full overflow-hidden">
          {/* Left panel */}
          <div className="px-8 sm:px-12 py-14 md:py-20 flex flex-col justify-center gap-6 bg-[var(--background)] text-[var(--foreground)]">
            <h2 className="text-green-600 text-6xl font-semibold tracking-wide font-[family-name:var(--font-lobster)]">
              Welcome
            </h2>

            <h1 className="text-4xl leading-tight sm:text-7xl text-[var(--foreground)]">
              Fun Recipes
              <br />
              <span className="font-normal">for everyone, anytime</span>
            </h1>

            <div>
              <button
                id="find-out-more"
                onClick={() => router.push('/search')}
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
              </button>
            </div>
          </div>

          {/* Right panel */}
          <div className="relative h-full w-full">
            <Image
              src="/images/pizza.jpg"
              alt="Sliced pizza on a board"
              sizes="(max-width: 768px) 100vw, 50vw"
              fill
              className="object-cover object-center"
              priority
            />
          </div>
        </section>
      </main>
    </div>
  );
};

export default DashboardPage;
