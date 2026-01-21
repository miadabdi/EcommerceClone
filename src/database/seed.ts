import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import {
  productImages,
  products,
  productVariants,
  profiles,
  reviews,
} from './schema';

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error('❌ DATABASE_URL environment variable is required');
    process.exit(1);
  }

  console.log('🌱 Starting database seed...\n');

  const client = postgres(databaseUrl, { prepare: false });
  const db = drizzle(client, { schema });

  try {
    // Clean existing data (in reverse order of dependencies)
    console.log('🧹 Cleaning existing data...');
    await db.delete(reviews);
    await db.delete(productVariants);
    await db.delete(productImages);
    await db.delete(products);
    await db.delete(profiles);
    console.log('✅ Existing data cleaned\n');

    // Create mock profiles
    console.log('👤 Creating profiles...');
    const [profile1] = await db
      .insert(profiles)
      .values({
        id: '550e8400-e29b-41d4-a716-446655440001',
        username: 'NullEe_',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=NullEe',
      })
      .returning();

    const [profile2] = await db
      .insert(profiles)
      .values({
        id: '550e8400-e29b-41d4-a716-446655440002',
        username: 'ShopperJane',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
      })
      .returning();

    console.log(
      `✅ Created profiles: ${profile1.username}, ${profile2.username}\n`,
    );

    // Create Product 1: "A Product With a Long Title"
    console.log('📦 Creating products...');
    const [product1] = await db
      .insert(products)
      .values({
        title: 'A Product With a Long Title',
        description:
          'This is a premium product with exceptional quality. Made from the finest materials, this product offers durability and style. Perfect for everyday use or special occasions. Features include: premium construction, elegant design, and long-lasting performance. Customer satisfaction guaranteed.',
        basePrice: '43.00',
        averageRating: 0,
      })
      .returning();

    // Create Product 2: "A Shoes With a Long Title"
    const [product2] = await db
      .insert(products)
      .values({
        title: 'A Shoes With a Long Title',
        description:
          'Step into comfort with these amazing shoes. Designed for both style and functionality, these shoes provide excellent support for all-day wear. The breathable material keeps your feet cool while the cushioned sole ensures maximum comfort. Available in multiple sizes to fit everyone.',
        basePrice: '34.00',
        averageRating: 0,
      })
      .returning();

    console.log(`✅ Created products: ${product1.title}, ${product2.title}\n`);

    // Create product images
    console.log('🖼️  Creating product images...');
    await db.insert(productImages).values([
      // Product 1 images
      {
        productId: product1.id,
        imageUrl: 'https://picsum.photos/seed/prod1-main/400/400',
        displayOrder: 0,
      },
      {
        productId: product1.id,
        imageUrl: 'https://picsum.photos/seed/prod1-side/400/400',
        displayOrder: 1,
      },
      {
        productId: product1.id,
        imageUrl: 'https://picsum.photos/seed/prod1-back/400/400',
        displayOrder: 2,
      },
      // Product 2 images
      {
        productId: product2.id,
        imageUrl: 'https://picsum.photos/seed/prod2-main/400/400',
        displayOrder: 0,
      },
      {
        productId: product2.id,
        imageUrl: 'https://picsum.photos/seed/prod2-angle/400/400',
        displayOrder: 1,
      },
    ]);
    console.log('✅ Created product images\n');

    // Create product variants
    console.log('🎨 Creating product variants...');
    // Product 1 variants (colors only)
    const product1Variants = await db
      .insert(productVariants)
      .values([
        {
          productId: product1.id,
          colorName: 'Black',
          colorHex: '#000000',
          size: null,
          stockQuantity: 50,
          priceAdjustment: '0.00',
        },
        {
          productId: product1.id,
          colorName: 'White',
          colorHex: '#FFFFFF',
          size: null,
          stockQuantity: 45,
          priceAdjustment: '0.00',
        },
      ])
      .returning();

    // Product 2 variants (color + sizes)
    const product2Variants = await db
      .insert(productVariants)
      .values([
        {
          productId: product2.id,
          colorName: 'Red',
          colorHex: '#FF0000',
          size: 'SM',
          stockQuantity: 25,
          priceAdjustment: '0.00',
        },
        {
          productId: product2.id,
          colorName: 'Red',
          colorHex: '#FF0000',
          size: 'MD',
          stockQuantity: 30,
          priceAdjustment: '0.00',
        },
        {
          productId: product2.id,
          colorName: 'Red',
          colorHex: '#FF0000',
          size: 'LG',
          stockQuantity: 20,
          priceAdjustment: '2.00', // Slightly more for larger size
        },
      ])
      .returning();

    console.log(
      `✅ Created ${product1Variants.length + product2Variants.length} product variants\n`,
    );

    // Create reviews for Product 1
    console.log('⭐ Creating reviews...');
    await db.insert(reviews).values([
      {
        productId: product1.id,
        userId: profile1.id,
        rating: 5,
        comment:
          'Absolutely love this product! The quality exceeded my expectations. Would definitely recommend to anyone looking for a reliable option.',
      },
      {
        productId: product1.id,
        userId: profile2.id,
        rating: 4,
        comment:
          'Great product overall. Shipping was fast and the item was exactly as described. Minor packaging issues but the product itself is excellent.',
      },
    ]);

    // Create a review for Product 2
    await db.insert(reviews).values([
      {
        productId: product2.id,
        userId: profile1.id,
        rating: 5,
        comment:
          'These shoes are incredibly comfortable! Perfect fit and great style. Already ordered another pair in a different color.',
      },
    ]);

    console.log('✅ Created reviews\n');

    // Summary
    console.log('═══════════════════════════════════════');
    console.log('🎉 Database seeded successfully!');
    console.log('═══════════════════════════════════════');
    console.log('\n📊 Summary:');
    console.log('   • 2 Profiles created');
    console.log('   • 2 Products created');
    console.log('   • 5 Product images created');
    console.log('   • 5 Product variants created');
    console.log('   • 3 Reviews created');
    console.log('\n📝 Test Data:');
    console.log(
      `   • Product 1 ID: ${product1.id} - "$43.00 - Black/White variants"`,
    );
    console.log(
      `   • Product 2 ID: ${product2.id} - "$34.00 - Red, SM/MD/LG sizes"`,
    );
    console.log(`   • Profile 1: ${profile1.username} (ID: ${profile1.id})`);
    console.log(`   • Profile 2: ${profile2.username} (ID: ${profile2.id})`);
    console.log(
      '\n✨ The average_rating trigger will automatically update ratings!\n',
    );
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
