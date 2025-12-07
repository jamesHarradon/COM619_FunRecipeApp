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

/**
 * scripts/populate.ts
 *
 * Populate script (server-side DB writes).
 * - Wipes users & recipes
 * - Creates sample users (passwords hashed)
 * - Creates sample recipes (images stored as Buffer + contentType)
 *
 * This avoids fragile client-cookie authentication and is intended for local/dev use.
 */

import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

const dotenvPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: dotenvPath });

async function readImageAsBuffer(filePath: string) {
  if (!fs.existsSync(filePath)) return undefined;
  const data = fs.readFileSync(filePath);
  const ext = path.extname(filePath).slice(1) || 'jpeg';
  return { data: data, contentType: `image/${ext}` };
}

import bcrypt from 'bcryptjs';

async function populate() {
  // dynamic imports to use your project's code
  const mongoose = (await import('mongoose')).default;
  const { connectToDatabase } = await import('../app/lib/mongoose');
  const { User } = await import('../app/models/User');
  const { Recipe } = await import('../app/models/Recipe');

  // connect
  await connectToDatabase();

  console.log('Clearing existing data...');
  await Recipe.deleteMany({});
  await User.deleteMany({});

  // users to create
  const usersData = [
    {
      username: 'James Harradon',
      password: 'password123',
      theme: 'light',
      preferredUnits: 'default',
      imageFile: 'James.jpg',
    },
    {
      username: 'Kenton Wheeler',
      password: 'password123',
      theme: 'light',
      preferredUnits: 'default',
      imageFile: 'Kenton.jpg',
    },
    {
      username: 'Daniel Olabanji',
      password: 'password123',
      theme: 'dark',
      preferredUnits: 'default',
      imageFile: 'Daniel.jpg',
    },
    {
      username: 'Sofia Martinez',
      password: 'password123',
      theme: 'dark',
      preferredUnits: 'metric',
      imageFile: 'Sofia.jpg',
    },
    {
      username: 'Liam O’Connor',
      password: 'password123',
      theme: 'light',
      preferredUnits: 'default',
      imageFile: 'Liam.jpg',
    },
  ];

  const createdUsers: Record<string, any> = {};

  for (const u of usersData) {
    try {
      const imagePath = path.resolve(
        process.cwd(),
        'public',
        'images',
        u.imageFile,
      );
      const profileImage = await readImageAsBuffer(imagePath);
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(u.password, salt);

      const createObj: any = {
        username: u.username,
        passwordHash: hash,
        theme: u.theme,
        preferredUnits: u.preferredUnits,
      };

      if (profileImage) {
        createObj.profileImage = {
          data: profileImage.data,
          contentType: profileImage.contentType,
        };
      }

      const created = await User.create(createObj);
      createdUsers[u.username] = created;
      console.log('Created User:', created.username);
    } catch (err) {
      console.error('Failed to create user', u.username, err);
    }
  }

  // recipe payloads (shortened for readability; use your full objects)
  const recipePayload = [
    {
      title: 'Ōra King Salmon',
      description: `Ōra King salmon, often called the “Wagyu of the sea,” is a premium, sustainably farmed salmon from New Zealand, 
prized for its rich marbling, buttery texture, and delicate flavor. Served over refreshing green tea–infused soba noodles, 
this dish balances umami depth with a light, earthy finish.`,
      imageFile: 'OraKingSalmon.jpg',
      timeEstimate: 20,
      difficulty: 'Moderate',
      estimatedIngredientCost: 24.0,
      ingredients: [
        { unit: 'quantity', amount: 2, name: 'Ōra King salmon fillets' },
        { unit: 'grams', amount: 180, name: 'green tea soba noodles' },
        { unit: 'tbsp', amount: 2, name: 'soy sauce' },
        { unit: 'tbsp', amount: 1, name: 'mirin' },
        { unit: 'tsp', amount: 1, name: 'sesame oil' },
        { unit: 'tbsp', amount: 1, name: 'vegetable oil (for searing)' },
        { unit: 'quantity', amount: 1, name: 'spring onion' },
        { unit: 'tsp', amount: 1, name: 'toasted sesame seeds' },
        {
          unit: 'quantity',
          amount: 1,
          name: 'Optional: fresh herbs, microgreens',
        },
      ],
      steps: [
        `Prepare the noodles:

- Bring a pot of salted water to a boil.
- Cook the green tea soba noodles for 5–6 minutes (or according to packet).
- Drain, rinse under cold water to stop cooking, and toss with sesame oil to prevent sticking.`,

        `Make the Sauce:

- Bring a pot of salted water to a boil.
- Cook the green tea soba noodles for 5–6 minutes (or according to packet).
- Drain, rinse under cold water to stop cooking, and toss with sesame oil to prevent sticking.`,

        `Cook the Salmon:

- Pat salmon fillets dry and season lightly with salt.
- Heat vegetable oil in a non-stick or cast iron pan over medium-high heat.
- Place salmon skin-side down and sear 4–5 minutes, pressing gently for even contact.
- Flip and cook 2–3 minutes more, until the flesh is just opaque but still moist in the center (medium is ideal for Ōra King).
- Rest for 2 minutes before serving.`,

        `Assemble:

- Toss soba noodles with half of the soy–mirin dressing.
- Plate noodles in a nest, place salmon fillet on top.
- Drizzle remaining dressing over the fish, garnish with sliced spring onion, sesame seeds, and optional herbs or lemon wedge.`,
      ],
      authorUsername: 'James Harradon',
      isPublic: false,
      comments: [
        {
          userId: 'Kenton Wheeler',
          username: 'Kenton Wheeler',
          text: `I tried the Ōra King salmon with green tea soba noodles recipe and it turned out beautifully - 
the salmon was buttery and tender, and the soba with the soy–mirin dressing made a perfect balance. 
It was surprisingly quick to put together for such a refined dish. My only issue was that the sauce quantity 
felt a bit light, so I doubled it and it worked perfectly. Otherwise, absolutely loved it!`,
        },
        {
          userId: 'Daniel Olabanji',
          username: 'Daniel Olabanji',
          text: `I was excited to try the Ōra King salmon with green tea soba noodles recipe, but it didn’t quite hit 
the mark for me. While the salmon cooked nicely and had great flavor, I found the noodles a bit bland even with the sauce. 
It looked impressive on the plate, but I felt it needed a stronger dressing or an extra element to really bring it together.`,
        },
      ],
    },
    {
      title: 'Classic Beef Stroganoff',
      description: `This Classic Beef Stroganoff is a rich, comforting dish perfect for cozy dinners. Tender strips of beef are seared and simmered in a creamy mushroom and onion sauce, 
with a hint of Dijon mustard and a splash of white wine for depth. Served over egg noodles or rice, this dish is indulgent yet balanced, evoking a true homestyle classic.`,
      imageFile: 'BeefStroganoff.jpg',
      timeEstimate: 30,
      difficulty: 'Easy',
      estimatedIngredientCost: 18.5,
      ingredients: [
        { unit: 'grams', amount: 400, name: 'beef sirloin, thinly sliced' },
        { unit: 'tbsp', amount: 2, name: 'butter' },
        { unit: 'grams', amount: 200, name: 'mushrooms, sliced' },
        { unit: 'quantity', amount: 1, name: 'onion, finely chopped' },
        { unit: 'tbsp', amount: 1, name: 'flour' },
        { unit: 'ml', amount: 150, name: 'beef stock' },
        { unit: 'tbsp', amount: 1, name: 'Dijon mustard' },
        { unit: 'ml', amount: 100, name: 'sour cream' },
        { unit: 'pinch', amount: 1, name: 'salt and pepper' },
        { unit: 'grams', amount: 200, name: 'egg noodles or rice, to serve' },
      ],
      steps: [
        `Prepare the beef:
- Season the beef strips with salt and pepper.
- Heat butter in a large skillet over medium-high heat.
- Sear the beef quickly until browned but not fully cooked. Remove and set aside.`,

        `Cook the vegetables:
- In the same pan, sauté onions until translucent.
- Add mushrooms and cook until soft and lightly browned.`,

        `Make the sauce:
- Sprinkle flour over the vegetables and stir to combine.
- Gradually add beef stock, stirring until smooth and slightly thickened.
- Stir in Dijon mustard.`,

        `Combine and finish:
- Return beef to the pan and simmer for 5–7 minutes until cooked through.
- Remove from heat, stir in sour cream, adjust seasoning with salt and pepper.`,

        `Serve:
- Plate over cooked egg noodles or rice and garnish with fresh parsley if desired.
- Serve immediately for a comforting, hearty meal.`,
      ],
      authorUsername: 'Kenton Wheeler',
      isPublic: true,
      comments: [
        {
          userId: 'Kenton Wheeler',
          username: 'Kenton Wheeler',
          text: `The Classic Beef Stroganoff recipe turned out incredibly well! The beef was tender and the mushroom sauce was rich and flavorful. 
It felt like a restaurant-quality dish at home. I added a touch more mustard for extra depth and it worked perfectly.`,
        },
        {
          userId: 'Daniel Olabanji',
          username: 'Daniel Olabanji',
          text: `I loved how creamy and hearty this Stroganoff was. The instructions were easy to follow and the flavor balance was spot on. 
Served over egg noodles, it made a perfect comfort dinner for the family.`,
        },
      ],
    },
    {
      title: 'Vegan Buddha Bowl',
      description: `This vibrant Vegan Buddha Bowl is a colorful medley of nutrient-rich ingredients, designed to satisfy both your taste buds and your body. 
With a base of fluffy quinoa and roasted sweet potatoes, layered with crunchy fresh vegetables, creamy avocado, and a tangy tahini-lemon dressing, 
each bite is a balance of textures and flavors. Perfect for a wholesome lunch or light dinner, it’s as beautiful on the plate as it is nourishing.`,
      imageFile: 'BuddhaBowl.jpg',
      timeEstimate: 25,
      difficulty: 'Easy',
      estimatedIngredientCost: 12.0,
      ingredients: [
        { unit: 'grams', amount: 150, name: 'quinoa' },
        { unit: 'grams', amount: 200, name: 'sweet potatoes, cubed' },
        { unit: 'grams', amount: 100, name: 'chickpeas, drained' },
        { unit: 'quantity', amount: 1, name: 'avocado, sliced' },
        { unit: 'grams', amount: 50, name: 'red cabbage, shredded' },
        { unit: 'tbsp', amount: 2, name: 'olive oil' },
        { unit: 'tbsp', amount: 2, name: 'tahini' },
        { unit: 'tbsp', amount: 1, name: 'lemon juice' },
        { unit: 'tsp', amount: 1, name: 'maple syrup' },
        { unit: 'pinch', amount: 1, name: 'salt and pepper' },
      ],
      steps: [
        `Cook the quinoa:
- Rinse quinoa thoroughly under cold water.
- Bring 300ml water to a boil, add quinoa, reduce heat, cover, and simmer for 15 minutes until fluffy.`,

        `Roast the sweet potatoes:
- Preheat oven to 200°C (400°F).
- Toss sweet potato cubes in 1 tbsp olive oil, salt, and pepper.
- Roast on a baking tray for 20–25 minutes until tender and lightly caramelized.`,

        `Prepare the chickpeas and dressing:
- In a pan, sauté chickpeas in 1 tbsp olive oil for 5–7 minutes until lightly crispy.
- Mix tahini, lemon juice, maple syrup, salt, and pepper in a small bowl to create the dressing.`,

        `Assemble the bowl:
- Layer quinoa at the base, top with roasted sweet potatoes, chickpeas, red cabbage, and avocado slices.
- Drizzle generously with tahini-lemon dressing and sprinkle with sesame seeds or microgreens if desired.`,
      ],
      authorUsername: 'Daniel Olabanji',
      isPublic: true,
      comments: [
        {
          userId: 'Kenton Wheeler',
          username: 'Kenton Wheeler',
          text: `Absolutely loved this Vegan Buddha Bowl! The roasted sweet potatoes were caramelized to perfection, 
and the tahini-lemon dressing added a rich, tangy note that pulled everything together. A very satisfying and filling meal!`,
        },
        {
          userId: 'Daniel Olabanji',
          username: 'Daniel Olabanji',
          text: `I was impressed by how vibrant and flavorful this bowl was. Each bite had a nice mix of textures, 
from the crunchy cabbage to creamy avocado. The dressing is very easy to make and elevates the whole dish. Highly recommend!`,
        },
      ],
    },
  ];

  recipePayload.push(
    {
      title: 'Creamy Garlic Parmesan Chicken',
      description: `A rich and comforting dish featuring pan-seared chicken breasts enveloped in a velvety garlic parmesan cream sauce. Perfect with mashed potatoes or buttered pasta.`,
      imageFile: 'GarlicParmesanChicken.jpg',
      timeEstimate: 30,
      difficulty: 'Easy',
      estimatedIngredientCost: 14.5,
      ingredients: [
        { unit: 'quantity', amount: 2, name: 'chicken breasts' },
        { unit: 'tbsp', amount: 2, name: 'butter' },
        { unit: 'cloves', amount: 3, name: 'garlic, minced' },
        { unit: 'ml', amount: 200, name: 'double cream' },
        { unit: 'grams', amount: 50, name: 'parmesan, grated' },
        { unit: 'pinch', amount: 1, name: 'salt and pepper' },
      ],
      steps: [
        'Season and sear chicken in butter for 6–7 minutes per side.',
        'Add garlic, cook 1 minute.',
        'Pour in cream, stir in parmesan, simmer until thick.',
        'Return chicken to sauce and coat well.',
      ],
      authorUsername: 'Sofia Martinez',
      isPublic: true,
      comments: [],
    },
    {
      title: 'Mediterranean Couscous Salad',
      description: `A refreshing cold salad with fluffy couscous, cherry tomatoes, feta cheese, olives, and a lemon-herb dressing.`,
      imageFile: 'CouscousSalad.jpg',
      timeEstimate: 15,
      difficulty: 'Easy',
      estimatedIngredientCost: 9.0,
      ingredients: [
        { unit: 'grams', amount: 150, name: 'couscous' },
        { unit: 'grams', amount: 100, name: 'cherry tomatoes, halved' },
        { unit: 'grams', amount: 60, name: 'feta cheese, crumbled' },
        { unit: 'tbsp', amount: 1, name: 'olive oil' },
        { unit: 'tbsp', amount: 1, name: 'lemon juice' },
      ],
      steps: [
        'Cover couscous with boiling water and rest 5 minutes.',
        'Fluff and mix with tomatoes, feta, olives, and herbs.',
        'Toss with lemon juice and olive oil.',
      ],
      authorUsername: 'Liam O’Connor',
      isPublic: true,
      comments: [],
    },
    {
      title: 'Spicy Korean Gochujang Noodles',
      description: `Quick, fiery, and deeply savory Korean-style noodles coated in a silky gochujang–soy–sesame sauce.`,
      imageFile: 'GochujangNoodles.jpg',
      timeEstimate: 20,
      difficulty: 'Moderate',
      estimatedIngredientCost: 11.0,
      ingredients: [
        { unit: 'grams', amount: 180, name: 'wheat noodles' },
        { unit: 'tbsp', amount: 1, name: 'gochujang' },
        { unit: 'tbsp', amount: 1, name: 'soy sauce' },
        { unit: 'tsp', amount: 1, name: 'sesame oil' },
        { unit: 'quantity', amount: 1, name: 'spring onion, sliced' },
      ],
      steps: [
        'Cook noodles according to instructions.',
        'Whisk gochujang, soy, sesame oil, and a splash of hot water.',
        'Toss noodles in sauce and garnish with onions and sesame seeds.',
      ],
      authorUsername: 'James Harradon',
      isPublic: true,
      comments: [],
    },
    {
      title: 'Italian Tuscan White Bean Soup',
      description: `A rustic, wholesome soup made with cannellini beans, rosemary, tomatoes, and garlic simmered in a rich vegetable broth.`,
      imageFile: 'TuscanBeanSoup.jpg',
      timeEstimate: 40,
      difficulty: 'Easy',
      estimatedIngredientCost: 7.0,
      ingredients: [
        { unit: 'grams', amount: 300, name: 'cannellini beans' },
        { unit: 'quantity', amount: 2, name: 'garlic cloves' },
        { unit: 'quantity', amount: 1, name: 'onion' },
        { unit: 'grams', amount: 150, name: 'tomatoes, diced' },
      ],
      steps: [
        'Sauté onions and garlic.',
        'Add tomatoes and beans, then broth.',
        'Simmer 25 minutes and season to taste.',
      ],
      authorUsername: 'Kenton Wheeler',
      isPublic: true,
      comments: [],
    },

    {
      title: 'Pesto Chicken Panini',
      description: `A warm, toasted café-style sandwich with grilled chicken, basil pesto, mozzarella, and roasted tomatoes.`,
      imageFile: 'PestoPanini.jpg',
      timeEstimate: 12,
      difficulty: 'Easy',
      estimatedIngredientCost: 8.5,
      ingredients: [
        { unit: 'quantity', amount: 1, name: 'ciabatta roll' },
        { unit: 'tbsp', amount: 1, name: 'pesto' },
        { unit: 'grams', amount: 80, name: 'grilled chicken' },
        { unit: 'grams', amount: 50, name: 'mozzarella' },
      ],
      steps: ['Spread pesto, layer fillings, and press in a panini grill.'],
      authorUsername: 'Daniel Olabanji',
      isPublic: true,
      comments: [],
    },

    {
      title: 'Thai Green Curry',
      description:
        'A fragrant curry with coconut milk, chicken, Thai basil, and green curry paste.',
      imageFile: 'ThaiGreenCurry.jpg',
      timeEstimate: 35,
      difficulty: 'Moderate',
      estimatedIngredientCost: 13.0,
      ingredients: [
        { unit: 'quantity', amount: 2, name: 'chicken thighs' },
        { unit: 'tbsp', amount: 2, name: 'green curry paste' },
        { unit: 'ml', amount: 300, name: 'coconut milk' },
        { unit: 'quantity', amount: 1, name: 'lime' },
      ],
      steps: [
        'Sear chicken, add curry paste, stir in coconut milk.',
        'Simmer 20 minutes and finish with lime.',
      ],
      authorUsername: 'Sofia Martinez',
      isPublic: true,
      comments: [],
    },

    {
      title: 'Japanese Chicken Katsu',
      description:
        'Crispy panko-coated chicken cutlets served with homemade katsu sauce.',
      imageFile: 'ChickenKatsu.jpg',
      timeEstimate: 25,
      difficulty: 'Easy',
      estimatedIngredientCost: 10.0,
      ingredients: [
        { unit: 'quantity', amount: 2, name: 'chicken breasts' },
        { unit: 'grams', amount: 80, name: 'panko breadcrumbs' },
        { unit: 'quantity', amount: 1, name: 'egg' },
        { unit: 'tbsp', amount: 1, name: 'flour' },
      ],
      steps: [
        'Bread chicken and fry until golden.',
        'Serve with rice and katsu sauce.',
      ],
      authorUsername: 'Liam O’Connor',
      isPublic: true,
      comments: [],
    },

    {
      title: 'Moroccan Chicken Tagine',
      description:
        'Slow-cooked aromatic chicken with apricots, cumin, cinnamon, and preserved lemon.',
      imageFile: 'ChickenTagine.jpg',
      timeEstimate: 60,
      difficulty: 'Moderate',
      estimatedIngredientCost: 16.0,
      ingredients: [
        { unit: 'quantity', amount: 4, name: 'chicken thighs' },
        { unit: 'grams', amount: 50, name: 'dried apricots' },
        { unit: 'tsp', amount: 1, name: 'cumin' },
        { unit: 'tsp', amount: 1, name: 'cinnamon' },
      ],
      steps: [
        'Brown chicken, add spices and apricots.',
        'Simmer covered for 45 minutes.',
      ],
      authorUsername: 'James Harradon',
      isPublic: true,
      comments: [],
    },
  );

  for (const r of recipePayload) {
    try {
      const imagePath = path.resolve(
        process.cwd(),
        'public',
        'images',
        r.imageFile,
      );
      const img = await readImageAsBuffer(imagePath);
      const recipeObj: any = {
        title: r.title,
        description: r.description,
        imagesData: img
          ? [{ data: img.data, contentType: img.contentType }]
          : [],
        timeEstimate: r.timeEstimate,
        difficulty: r.difficulty,
        estimatedIngredientCost: r.estimatedIngredientCost,
        ingredients: r.ingredients,
        steps: r.steps,
        comments: r.comments,
        authorUsername: r.authorUsername,
        isPublic: r.isPublic,
      };

      const created = await Recipe.create(recipeObj);
      console.log(
        'Created Recipe:',
        created.title,
        created._id?.toString?.() || '',
      );
    } catch (err) {
      console.error('Failed to create recipe', r.title, err);
    }
  }

  // close connection
  await mongoose.disconnect();
  console.log('Population complete!');
}

populate().catch((err) => {
  console.error(err);
  process.exit(1);
});
