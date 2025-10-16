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
  const recipeImagePath = path.resolve(
    process.cwd(),
    'public',
    'images',
    'OraKingSalmon.jpg',
  );
  const recipeImage = await readImage(recipeImagePath);
  const recipePayload = {
    title: 'Ōra King Salmon',
    description: `Ōra King salmon, often called the “Wagyu of the sea,” is a premium, sustainably farmed salmon from New Zealand, 
        prized for its rich marbling, buttery texture, and delicate flavor. Served over refreshing green tea–infused soba noodles, 
        this dish balances umami depth with a light, earthy finish.`,
    imagesData: recipeImage,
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
      `Prepare the noodles:\n\n

        - Bring a pot of salted water to a boil.
        - Cook the green tea soba noodles for 5–6 minutes (or according to packet).
        - Drain, rinse under cold water to stop cooking, and toss with sesame oil to prevent sticking.`,

      `Make the Sauce:\n\n
        
        - Bring a pot of salted water to a boil.
        - Cook the green tea soba noodles for 5–6 minutes (or according to packet).
        - Drain, rinse under cold water to stop cooking, and toss with sesame oil to prevent sticking.`,

      `Cook the Salmon:\n\n
        
        - Pat salmon fillets dry and season lightly with salt.
        - Heat vegetable oil in a non-stick or cast iron pan over medium-high heat.
        - Place salmon skin-side down and sear 4–5 minutes, pressing gently for even contact.
        - Flip and cook 2–3 minutes more, until the flesh is just opaque but still moist in the center (medium is ideal for Ōra King).
        - Rest for 2 minutes before serving.`,

      `Assemble:\n\n

        - Toss soba noodles with half of the soy–mirin dressing.
        - Plate noodles in a nest, place salmon fillet on top.
        - Drizzle remaining dressing over the fish, garnish with sliced spring onion, sesame seeds, and optional herbs or lemon wedge.`,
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
  };

  const recipeRes = await fetch(`${baseUrl}/api/recipe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(recipePayload),
  });

  if (!recipeRes.ok) {
    const text = await recipeRes.text();
    console.error('Failed to create recipe:', text);
    return;
  }

  const createdRecipe = await recipeRes.json();
  console.log('Created Recipe:', createdRecipe.title, createdRecipe._id);

  await mongoose.disconnect();
}

populate().catch((err) => {
  console.error(err);
  process.exit(1);
});
