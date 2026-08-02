const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Read db.json
  const dbPath = path.join(__dirname, '../db.json');
  const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

  // 1. Create or upsert categories
  const categoriesMap = {};
  const categoryNames = [...new Set(dbData.products.map(p => p.category))];
  
  for (const catName of categoryNames) {
    const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const category = await prisma.productCategory.upsert({
      where: { name: catName },
      update: {},
      create: {
        name: catName,
        slug: slug,
        description: `Handcrafted ${catName}`,
        isActive: true
      }
    });
    categoriesMap[catName] = category.id;
    console.log(`Upserted category: ${catName} (${category.id})`);
  }

  // 2. Create products
  const productsMap = {};
  for (const prod of dbData.products) {
    // Map db.json images to JSON array
    const imageList = prod.images || [prod.image];
    const imageJson = imageList.map((url, index) => ({
      url,
      alt_text: prod.name,
      is_primary: index === 0,
      display_order: index
    }));

    const product = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        price: prod.price || 0.00,
        stockQuantity: prod.stockQuantity || 10,
        material: prod.material,
        dimensions: prod.dimensions,
        careInstructions: prod.careInstructions,
        tags: prod.tags || [],
        images: imageJson
      },
      create: {
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        longDescription: prod.longDescription,
        price: prod.price || 0.00,
        stockQuantity: prod.stockQuantity || 10,
        sku: prod.sku,
        material: prod.material,
        dimensions: prod.dimensions,
        careInstructions: prod.careInstructions,
        tags: prod.tags || [],
        isActive: true,
        categoryId: categoriesMap[prod.category],
        images: imageJson
      }
    });
    productsMap[prod.id] = product.id;
    console.log(`Upserted product: ${prod.name} (${product.id})`);
  }

  // 3. Create users & reviews
  for (const rev of dbData.reviews) {
    const reviewerEmail = `${rev.authorName.toLowerCase().replace(/[^a-z0-9]+/g, '')}@example.com`;
    const user = await prisma.user.upsert({
      where: { email: reviewerEmail },
      update: {},
      create: {
        email: reviewerEmail,
        fullName: rev.authorName
      }
    });

    const realProductId = productsMap[rev.productId];
    if (realProductId) {
      await prisma.review.create({
        data: {
          productId: realProductId,
          userId: user.id,
          rating: rev.rating,
          title: rev.title,
          content: rev.content,
          isApproved: rev.isApproved || true,
          createdAt: rev.createdAt ? new Date(rev.createdAt) : new Date()
        }
      });
      console.log(`Created review for product ID: ${realProductId} by ${rev.authorName}`);
    }
  }

  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
