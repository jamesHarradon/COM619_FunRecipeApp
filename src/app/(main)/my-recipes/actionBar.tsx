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

import React from 'react';

interface ActionBarProps {
  searchTerm: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddRecipe?: () => void;
}

export const ActionBar = React.memo<ActionBarProps>(
  ({ searchTerm, onSearchChange, onAddRecipe }) => {
    return (
      <div className="bg-[var(--login-bg)] p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-gray-300 rounded-t-lg">
        <div className="flex items-center w-full md:max-w-xs bg-[var(--default-field-color)] rounded-md shadow-sm order-2 md:order-1">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={onSearchChange}
            className="p-2 w-full border-none outline-none rounded-l-md text-[#333] placeholder:text-[var(--default-font-color)]"
          />
          <button
            className="p-2 border-none rounded-r-md cursor-pointer text-[#555] hover:text-[#333]"
            style={{ color: 'var(--default-font-color)' }}
          >
            <Search className="w-5 h-5" />
          </button>
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold text-[var(--default-font-colour)] flex-grow text-left md:text-center order-1 md:order-2">
          My Recipes
        </h2>
        <a
          className="bg-[#78C047] text-[var(--default-font-colour)] p-3 rounded-md font-semibold transition hover:opacity-90 active:scale-[0.98] flex items-center justify-center gap-2 w-full md:w-auto order-3"
          href={`/recipe/add`}
        >
          Add New Recipe <Plus className="w-5 h-5" />
        </a>
      </div>
    );
  },
);

ActionBar.displayName = 'ActionBar';

type Props = React.SVGProps<SVGSVGElement>;
const Search = (props: Props) => (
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
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);
const Plus = (props: Props) => (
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
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </svg>
);
