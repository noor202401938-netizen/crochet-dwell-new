const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ── Admin User ─────────────────────────────────────────
  const adminPasswordHash = await bcrypt.hash('Admin@2026!Secure', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@crochetdwell.com' },
    update: { passwordHash: adminPasswordHash },
    create: {
      email: 'admin@crochetdwell.com',
      fullName: 'Shop Admin',
      passwordHash: adminPasswordHash,
      isAdmin: true,
      isVerified: true,
    },
  });
  console.log(`✅ Admin user: ${admin.email}`);

  // ── Categories ─────────────────────────────────────────
  const categories = [
    { name: 'Headbands', slug: 'headbands' },
    { name: 'Jewelry', slug: 'jewelry' },
    { name: 'Accessories', slug: 'accessories' },
    { name: 'Bags', slug: 'bags' },
    { name: 'Home Decor', slug: 'home-decor' },
  ];

  for (const cat of categories) {
    await prisma.productCategory.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }
  console.log(`✅ ${categories.length} categories`);

  // ── Products ───────────────────────────────────────────
  const headbandsCat = await prisma.productCategory.findUnique({ where: { name: 'Headbands' } });
  const jewelryCat = await prisma.productCategory.findUnique({ where: { name: 'Jewelry' } });
  const accessoriesCat = await prisma.productCategory.findUnique({ where: { name: 'Accessories' } });

  const products = [
    {
      name: 'Hederment',
      slug: 'hederment',
      description: 'Handcrafted premium quality crochet headband. Warm, stylish, and perfect for any occasion.',
      longDescription: 'Add an artisan touch to your look with this intricately handcrafted crochet headband. Made from high-quality natural yarn for comfort and style.',
      price: 850.00,
      stockQuantity: 10,
      sku: 'CD-HB-HEDER',
      images: [{ url: '/images/product_headband.png', alt_text: 'Hederment Headband', is_primary: true, display_order: 0 }],
      material: '100% Organic Cotton',
      dimensions: 'One Size',
      careInstructions: 'Hand wash only',
      tags: ['headband', 'artisan', 'cotton', 'cozy'],
      categoryId: headbandsCat?.id,
    },
    {
      name: 'Egrroches',
      slug: 'egrroches',
      description: 'Elegant handcrafted round crochet drop earrings.',
      longDescription: 'A beautiful pair of lightweight round crochet drop earrings featuring warm ochre and yellow tones. Crafted with precision for a unique boho-chic statement.',
      price: 1550.00,
      stockQuantity: 15,
      sku: 'CD-ER-EGRRO',
      images: [{ url: '/images/product_earrings.png', alt_text: 'Egrroches Earrings', is_primary: true, display_order: 0 }],
      material: 'Mercerized Cotton & Brass hoops',
      dimensions: '2 inches',
      careInstructions: 'Keep away from water',
      tags: ['earrings', 'jewelry', 'boho', 'chic'],
      categoryId: jewelryCat?.id,
    },
    {
      name: 'Barrettes',
      slug: 'barrettes',
      description: 'Handcrafted dark brown crochet bow hair clip.',
      longDescription: 'A classic brown crochet bow hair clip, double-stitched for durability. Elegant and charming accessory for styling your hair.',
      price: 1100.00,
      stockQuantity: 8,
      sku: 'CD-HC-BARR',
      images: [{ url: '/images/product_bow_clip.png', alt_text: 'Barrettes Hair Clip', is_primary: true, display_order: 0 }],
      material: 'Premium Acrylic Yarn & Steel clip',
      dimensions: '4 inches',
      careInstructions: 'Wipe with a damp cloth',
      tags: ['barrette', 'bow', 'clip', 'hair'],
      categoryId: accessoriesCat?.id,
    },
  ];

  for (const prod of products) {
    await prisma.product.upsert({
      where: { sku: prod.sku },
      update: {},
      create: prod,
    });
  }
  console.log(`✅ ${products.length} products`);

  console.log('\n🎉 Seeding complete!');
  console.log('─────────────────────────────────────');
  console.log('Admin login:');
  console.log('  Email:    admin@crochetdwell.com');
  console.log('  Password: Admin@2026!Secure');
  console.log('─────────────────────────────────────');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
