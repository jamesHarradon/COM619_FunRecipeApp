import dotenv from 'dotenv';
import path from 'path';

/*
This script is used to generate a sample recipe for testing.
It uses images from public/images

WARNING!
This script will completly wipe the database
*/

// Load environment variables
const dotenvPath = path.resolve(process.cwd(), '.env.local');
const dotenvResult = dotenv.config({ path: dotenvPath });
if (dotenvResult.error) {
  console.warn(`dotenv: failed to load ${dotenvPath}:`, dotenvResult.error);
} else {
  console.log(`dotenv: loaded ${dotenvPath}`);
}

async function readImage(filePath: string) {
  const fs = await import('fs');
  if (!fs.existsSync(filePath)) return undefined;
  const data = fs.readFileSync(filePath);
  const ext = path.extname(filePath).slice(1);
  return { data: data, contentType: `image/${ext}` };
}

async function populate() {
  // import modules
  const mongoose = (await import('mongoose')).default;
  const { connectToDatabase } = await import('../app/lib/mongoose');
  const { Recipe } = await import('../app/models/Recipe');
  const { User } = await import('../app/models/User');
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  // --- Connect to the database and clear everything from it ---
  await connectToDatabase();
  await Recipe.deleteMany({});
  await User.deleteMany({});

  // --- Create users via API POST ---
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
      imageFile: 'Kenton.jpg',
    },
    {
      username: 'Daniel Olabanji',
      password: 'password123',
      theme: 'dark',
      imageFile: 'Daniel.jpg',
    },
  ];

  const createdUsers: Record<string, any> = {};

  for (const u of usersData) {
    const imagePath = path.resolve(
      process.cwd(),
      'public',
      'images',
      u.imageFile,
    );
    const profileImage = await readImage(imagePath);

    const res = await fetch(`${baseUrl}/api/user`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...u, profileImage }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`Failed to create user ${u.username}:`, text);
      continue;
    }

    const created = await res.json();
    createdUsers[u.username] = created;
    console.log('Created User:', created.username);
  }

  // --- Create recipe via API POST ---
  const recipePayload = [
    {
      title: 'Ōra King Salmon',
      description: `Ōra King salmon, often called the “Wagyu of the sea,” is a premium, sustainably farmed salmon from New Zealand, 
        prized for its rich marbling, buttery texture, and delicate flavor. Served over refreshing green tea–infused soba noodles, 
        this dish balances umami depth with a light, earthy finish.`,
      imageFile: 'OraKingSalmon.jpg',
      timeEstimate: '20 minutes',
      difficulty: 'Moderate',
      estimatedIngredientCost: '24.00',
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
        `Prepare the noodles:\n

        - Bring a pot of salted water to a boil.
        \n- Cook the green tea soba noodles for 5–6 minutes (or according to packet).
        \n- Drain, rinse under cold water to stop cooking, and toss with sesame oil to prevent sticking.\n`,

        `\nMake the Sauce:\n
        
        - Bring a pot of salted water to a boil.
        \n- Cook the green tea soba noodles for 5–6 minutes (or according to packet).
        \n- Drain, rinse under cold water to stop cooking, and toss with sesame oil to prevent sticking.\n`,

        `\nCook the Salmon:\n
        
        - Pat salmon fillets dry and season lightly with salt.
        \n- Heat vegetable oil in a non-stick or cast iron pan over medium-high heat.
        \n- Place salmon skin-side down and sear 4–5 minutes, pressing gently for even contact.
        \n- Flip and cook 2–3 minutes more, until the flesh is just opaque but still moist in the center (medium is ideal for Ōra King).
        \n- Rest for 2 minutes before serving.\n`,

        `\nAssemble:\n

        - Toss soba noodles with half of the soy–mirin dressing.
        \n- Plate noodles in a nest, place salmon fillet on top.
        \n- Drizzle remaining dressing over the fish, garnish with sliced spring onion, sesame seeds, and optional herbs or lemon wedge.\n`,
      ],
      authorUsername: 'James Harradon',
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
      title: 'Modern Beef Stroganoff',
      description: `This Modern Beef Stroganoff is a rich, comforting dish perfect for cozy dinners. Tender strips of beef are seared and simmered in a creamy mushroom and onion sauce, 
                with a hint of Dijon mustard and a splash of white wine for depth. Served over egg noodles or rice, this dish is indulgent yet balanced, evoking a true homestyle classic.`,
      imageFile: 'BeefStroganoff.jpg',
      timeEstimate: '30 minutes',
      difficulty: 'Easy',
      estimatedIngredientCost: '18.50',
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
        `Prepare the beef:\n
          - Season the beef strips with salt and pepper.
          \n- Heat butter in a large skillet over medium-high heat.
          \n- Sear the beef quickly until browned but not fully cooked. Remove and set aside.\n`,
        `Cook the vegetables:\n
          - In the same pan, sauté onions until translucent.
          \n- Add mushrooms and cook until soft and lightly browned.\n`,
        `Make the sauce:\n
          - Sprinkle flour over the vegetables and stir to combine.
          \n- Gradually add beef stock, stirring until smooth and slightly thickened.
          \n- Stir in Dijon mustard.\n`,
        `Combine and finish:\n
          - Return beef to the pan and simmer for 5–7 minutes until cooked through.
          \n- Remove from heat, stir in sour cream, adjust seasoning with salt and pepper.\n`,
        `Serve:\n
          - Plate over cooked egg noodles or rice and garnish with fresh parsley if desired.
          \n- Serve immediately for a comforting, hearty meal.\n`,
      ],
      authorUsername: 'James Harradon',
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
      title: 'Classic Beef Stroganoff',
      description: `This Classic Beef Stroganoff is a rich, comforting dish perfect for cozy dinners. Tender strips of beef are seared and simmered in a creamy mushroom and onion sauce, 
                with a hint of Dijon mustard and a splash of white wine for depth. Served over egg noodles or rice, this dish is indulgent yet balanced, evoking a true homestyle classic.`,
      imageFile: 'BeefStroganoff.jpg',
      timeEstimate: '30 minutes',
      difficulty: 'Easy',
      estimatedIngredientCost: '18.50',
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
        `Prepare the beef:\n
          - Season the beef strips with salt and pepper.
          \n- Heat butter in a large skillet over medium-high heat.
          \n- Sear the beef quickly until browned but not fully cooked. Remove and set aside.\n`,
        `Cook the vegetables:\n
          - In the same pan, sauté onions until translucent.
          \n- Add mushrooms and cook until soft and lightly browned.\n`,
        `Make the sauce:\n
          - Sprinkle flour over the vegetables and stir to combine.
          \n- Gradually add beef stock, stirring until smooth and slightly thickened.
          \n- Stir in Dijon mustard.\n`,
        `Combine and finish:\n
          - Return beef to the pan and simmer for 5–7 minutes until cooked through.
          \n- Remove from heat, stir in sour cream, adjust seasoning with salt and pepper.\n`,
        `Serve:\n
          - Plate over cooked egg noodles or rice and garnish with fresh parsley if desired.
          \n- Serve immediately for a comforting, hearty meal.\n`,
      ],
      authorUsername: 'Kenton Wheeler',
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
      timeEstimate: '25 minutes',
      difficulty: 'Easy',
      estimatedIngredientCost: '12.00',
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
        `Cook the quinoa:\n
          - Rinse quinoa thoroughly under cold water.
          \n- Bring 300ml water to a boil, add quinoa, reduce heat, cover, and simmer for 15 minutes until fluffy.\n`,
        `Roast the sweet potatoes:\n
          - Preheat oven to 200°C (400°F).
          \n- Toss sweet potato cubes in 1 tbsp olive oil, salt, and pepper.
          \n- Roast on a baking tray for 20–25 minutes until tender and lightly caramelized.\n`,
        `Prepare the chickpeas and dressing:\n
          - In a pan, sauté chickpeas in 1 tbsp olive oil for 5–7 minutes until lightly crispy.
          \n- Mix tahini, lemon juice, maple syrup, salt, and pepper in a small bowl to create the dressing.\n`,
        `Assemble the bowl:\n
          - Layer quinoa at the base, top with roasted sweet potatoes, chickpeas, red cabbage, and avocado slices.
          \n- Drizzle generously with tahini-lemon dressing and sprinkle with sesame seeds or microgreens if desired.\n`,
      ],
      authorUsername: 'Daniel Olabanji',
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

  for (const r of recipePayload) {
    const imagePath = path.resolve(
      process.cwd(),
      'public',
      'images',
      r.imageFile,
    );
    const recipeImage = await readImage(imagePath);

    const payload = { ...r, imagesData: recipeImage };
    const res = await fetch(`${baseUrl}/api/recipe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      console.error(`Failed to create recipe ${r.title}:`, await res.text());
      continue;
    }

    const createdRecipe = await res.json();
    console.log('Created Recipe:', createdRecipe.title, createdRecipe._id);
  }

  await mongoose.disconnect();
}

populate().catch((err) => {
  console.error(err);
  process.exit(1);
});
