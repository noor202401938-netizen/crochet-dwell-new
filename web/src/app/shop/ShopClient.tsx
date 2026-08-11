"use client";

import { useEffect, useState, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { Star, ShoppingBag, Heart, Search, SlidersHorizontal, Sparkles, ShieldCheck, RefreshCw, Truck } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviewsCount: number;
  sku: string;
  material?: string;
  tags?: string[];
}

function ShopContent({ initialProducts }: { initialProducts: Product[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);
  const wishlistItems = useWishlistStore((state) => state.items);

  const [allProducts] = useState<Product[]>(initialProducts);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'default');
  const [priceRange, setPriceRange] = useState(5000);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const colors = [
    { name: 'Lilac', class: 'bg-[#9C7BA4]' },
    { name: 'Lavender', class: 'bg-[#D0D1E6]' },
    { name: 'Iris', class: 'bg-[#9293B5]' },
    { name: 'Navy', class: 'bg-[#0E2147]' },
    { name: 'Cream', class: 'bg-[#FAF2E6]' },
    { name: 'Gold', class: 'bg-[#E6C594]' }
  ];

  const materials = [
    'Cotton Yarn',
    'Acrylic Yarn',
    'Beads',
    'Stainless Steel',
    'Pearl',
    'Gemstone'
  ];

  // Sync search parameters from URL on navigation
  useEffect(() => {
    const categoryQuery = searchParams.get('category') || 'All';
    const searchQuery = searchParams.get('search') || '';
    const sortQuery = searchParams.get('sort') || 'default';

    setSelectedCategory(categoryQuery);
    setSearch(searchQuery);
    setSortBy(sortQuery);
  }, [searchParams]);

  // Compute category counts dynamically from full product list
  const categoryCounts = allProducts.reduce((acc: { [key: string]: number }, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  const categories = [
    { name: 'All', count: allProducts.length },
    { name: 'Bags', count: categoryCounts['Bags'] || 0 },
    { name: 'Toys', count: categoryCounts['Toys'] || 0 },
    { name: 'Necklaces', count: categoryCounts['Necklaces'] || 0 },
    { name: 'Earrings', count: categoryCounts['Earrings'] || 0 },
    { name: 'Accessories', count: categoryCounts['Accessories'] || 0 },
    { name: 'Headbands', count: categoryCounts['Headbands'] || 0 }
  ];

  // Dynamically filter and sort products on client
  useEffect(() => {
    let filtered = allProducts.filter((p: Product) => {
      // 1. Category Filter
      if (selectedCategory && selectedCategory !== 'All') {
        if (p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      // 2. Search Filter
      if (search) {
        const query = search.toLowerCase();
        const matchesSearch =
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.tags?.some((tag: string) => tag.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // 3. Price Filter
      if (p.price > priceRange) {
        return false;
      }

      // 4. Color Filter
      if (selectedColor) {
        const colorLower = selectedColor.toLowerCase();
        const matchesColor =
          p.name.toLowerCase().includes(colorLower) ||
          p.description.toLowerCase().includes(colorLower) ||
          p.tags?.some((tag: string) => tag.toLowerCase() === colorLower) ||
          p.material?.toLowerCase().includes(colorLower);
        if (!matchesColor) return false;
      }

      // 5. Material Filter
      if (selectedMaterials.length > 0) {
        const matchesMaterial = selectedMaterials.some((mat) => {
          const cleanMat = mat.replace(/\s+yarn/i, '').toLowerCase();
          return (
            p.material?.toLowerCase().includes(cleanMat) ||
            p.tags?.some((tag: string) => tag.toLowerCase().includes(cleanMat))
          );
        });
        if (!matchesMaterial) return false;
      }

      return true;
    });

    // Apply sorting
    if (sortBy === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else {
      // Default: Newest/default order
      filtered.sort((a, b) => b.id.localeCompare(a.id));
    }

    setProducts(filtered);
  }, [allProducts, selectedCategory, search, sortBy, priceRange, selectedColor, selectedMaterials]);

  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleMaterialToggle = (material: string) => {
    if (selectedMaterials.includes(material)) {
      setSelectedMaterials(selectedMaterials.filter(m => m !== material));
    } else {
      setSelectedMaterials([...selectedMaterials, material]);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSortBy('default');
    setPriceRange(5000);
    setSelectedColor(null);
    setSelectedMaterials([]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      {/* Toast Notification */}
      {notification && (
        <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-55 bg-foreground text-background px-6 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-border/20 animate-bounce">
          <Sparkles className="w-5 h-5 text-accent animate-pulse" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-wide">{notification}</span>
        </div>
      )}

      {/* Page Breadcrumb */}
      <div className="mb-12 text-center lg:text-left">
        <h1 className="text-4xl md:text-5xl font-serif font-light text-[#0E2147] mb-2">Shop</h1>
        <div className="text-xs text-gray-500 font-light flex items-center justify-center lg:justify-start gap-2">
          <a href="/" className="hover:text-primary">Home</a>
          <span>/</span>
          <span className="text-accent font-semibold">Shop</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Mobile Filters Toggle Button */}
        <div className="lg:hidden w-full">
          <button
            onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
            className="w-full flex items-center justify-between bg-card border border-border/30 rounded-2xl py-4 px-6 text-xs font-bold uppercase tracking-wider text-[#0E2147] hover:text-accent transition-smooth shadow-sm cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-accent" />
              Filters & Search
            </span>
            <span className="text-[10px] bg-[#0E2147]/5 text-[#0E2147] font-semibold px-2.5 py-1 rounded-full uppercase tracking-normal">
              {isMobileFiltersOpen ? 'Hide' : 'Show'}
            </span>
          </button>
        </div>

        {/* Sidebar Filters */}
        <div className={`w-full lg:w-68 shrink-0 flex flex-col space-y-8 bg-card border border-border/30 rounded-3xl p-8 shadow-sm transition-smooth ${
          isMobileFiltersOpen ? 'flex' : 'hidden lg:flex'
        }`}>
          {/* Search Bar */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Search</h2>
            <div className="relative">
              <input
                type="text"
                aria-label="Search products"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-background border border-border/40 px-4 py-2.5 pl-10 rounded-2xl text-xs font-semibold focus:outline-none focus:border-primary text-gray-700 transition-smooth"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" aria-hidden="true" />
            </div>
          </div>

          {/* Categories */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0E2147] mb-4">Categories</h2>
            <div className="flex flex-col space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`flex justify-between items-center px-3 py-2 rounded-xl text-xs font-semibold text-left transition-smooth ${
                    selectedCategory === cat.name
                      ? 'bg-accent/15 text-primary border border-accent/25'
                      : 'text-gray-700 hover:bg-gray-100/50 hover:text-[#0E2147] border border-transparent'
                  }`}
                >
                  <span>{cat.name === 'All' ? 'All Products' : cat.name}</span>
                  <span className="text-[10px] bg-background border border-border/10 text-gray-500 px-1.5 py-0.5 rounded-full font-light">({cat.count})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Filter by Price */}
          <div className="border-t border-border/20 pt-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0E2147] mb-4">Filter by</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 font-semibold flex justify-between mb-2">
                  <span>Price Range</span>
                  <span className="text-[#0E2147] font-bold">Max: Rs. {priceRange.toLocaleString()}</span>
                </label>
                <input
                  type="range"
                  min="500"
                  max="5000"
                  step="100"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0E2147]"
                />
                <div className="flex justify-between text-[10px] text-gray-500 font-light mt-1.5">
                  <span>Rs. 500</span>
                  <span>Rs. 5,000</span>
                </div>
              </div>
            </div>
          </div>

          {/* Color Circles */}
          <div className="border-t border-border/20 pt-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Color</h2>
            <div className="flex flex-wrap gap-2.5">
              {colors.map((color) => (
                <button
                  key={color.name}
                  onClick={() => setSelectedColor(color.name === selectedColor ? null : color.name)}
                  aria-label={`Filter by color ${color.name}`}
                  aria-pressed={selectedColor === color.name}
                  className={`w-6 h-6 rounded-full ${color.class} border relative transition-smooth hover:scale-110 shadow-sm ${
                    selectedColor === color.name
                      ? 'border-[#0E2147] ring-2 ring-[#0E2147]/20 scale-105'
                      : 'border-black/5'
                  }`}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Material Checkboxes */}
          <div className="border-t border-border/20 pt-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Material</h2>
            <div className="space-y-2.5">
              {materials.map((mat) => (
                <label key={mat} className="flex items-center gap-2.5 text-xs text-gray-700 font-medium cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={selectedMaterials.includes(mat)}
                    onChange={() => handleMaterialToggle(mat)}
                    className="w-3.5 h-3.5 rounded border-gray-300 text-[#0E2147] focus:ring-[#0E2147] accent-[#0E2147]"
                  />
                  <span>{mat}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Clear Filters Link */}
          <button
            onClick={handleClearFilters}
            className="text-xs font-semibold text-accent/90 hover:text-accent hover:underline text-left pt-2 border-t border-border/20"
          >
            — Clear All
          </button>
        </div>

        {/* Product Grid Area */}
        <div className="flex-grow">
          {/* Controls bar */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8 pb-4 border-b border-border/25">
            <div className="text-xs text-gray-500 font-light">
              Showing <span className="font-semibold text-foreground">{products.length}</span> results
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <SlidersHorizontal className="w-4 h-4 text-gray-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-card border border-border/30 px-4 py-2 rounded-full text-xs font-semibold focus:outline-none focus:border-primary text-gray-700 transition-smooth w-full sm:w-auto"
              >
                <option value="default">Sort by: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border/30">
              <p className="text-gray-500 text-base mb-4 font-light">No products found matching your criteria.</p>
              <button
                onClick={handleClearFilters}
                className="px-6 py-2.5 bg-primary text-primary-foreground rounded-full font-semibold hover:bg-primary/95 transition-smooth text-xs tracking-wider uppercase"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {products.map((prod) => {
                  const isWish = wishlistItems.some((w) => w.id === prod.id);
                  return (
                    <div
                      key={prod.id}
                      className="bg-card rounded-3xl overflow-hidden border border-border/30 shadow-sm group transition-smooth hover:shadow-premium hover:-translate-y-0.5 flex flex-col h-full"
                    >
                      <div className="h-72 bg-background relative flex items-center justify-center overflow-hidden cursor-pointer shrink-0" onClick={() => router.push(`/shop/${prod.slug}`)}>
                        <Image
                          src={prod.image}
                          alt={prod.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-smooth group-hover:scale-105"
                        />
                        <button
                          aria-label={`Add ${prod.name} to wishlist`}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToWishlist(prod);
                            triggerNotification(`Added ${prod.name} to Wishlist!`);
                          }}
                          className={`absolute top-4 right-4 z-10 p-2 rounded-full shadow-md transition-smooth border-none ${
                            isWish ? 'bg-accent text-white' : 'bg-white text-gray-400 hover:text-accent hover:scale-105'
                          }`}
                        >
                          <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="p-6 flex flex-col flex-grow">
                        <span className="text-[10px] font-semibold text-accent uppercase tracking-widest font-serif">
                          {prod.category}
                        </span>
                        <h3 className="font-serif font-bold text-base text-foreground mt-2 mb-1.5 hover:text-primary transition-smooth line-clamp-1">
                          <Link href={`/shop/${prod.slug}`}>{prod.name}</Link>
                        </h3>

                        <div className="flex items-center gap-1 mb-4">
                          <Star className="w-3 h-3 fill-accent text-accent" />
                          <span className="text-xs font-bold text-gray-800">{prod.rating}</span>
                          <span className="text-[10px] text-gray-500 font-light">({prod.reviewsCount} reviews)</span>
                        </div>

                        <div className="flex justify-between items-center pt-4 border-t border-border/20 mt-auto">
                          <span className="text-base font-bold text-foreground">Rs. {prod.price.toLocaleString()}</span>
                          <button
                            aria-label={`Add ${prod.name} to cart`}
                            onClick={() => {
                              addToCart({
                                id: prod.id,
                                name: prod.name,
                                price: prod.price,
                                image: prod.image,
                                sku: prod.sku,
                              });
                              triggerNotification(`Added ${prod.name} to Cart!`);
                            }}
                            className="p-2.5 bg-primary hover:bg-primary/95 text-primary-foreground rounded-full transition-smooth shadow-sm"
                          >
                            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination controls */}
              <div className="flex items-center justify-center gap-2 mt-16 pt-8 border-t border-border/20">
                <button className="w-8 h-8 rounded-full bg-[#1E1B4B] text-white flex items-center justify-center text-xs font-bold shadow-sm">1</button>
                <button className="w-8 h-8 rounded-full bg-card hover:bg-gray-100 border border-border/30 text-gray-600 text-xs font-semibold flex items-center justify-center transition-smooth">2</button>
                <button className="w-8 h-8 rounded-full bg-card hover:bg-gray-100 border border-border/30 text-gray-600 text-xs font-semibold flex items-center justify-center transition-smooth">3</button>
                <span className="text-gray-400 px-1 text-xs">...</span>
                <button className="w-8 h-8 rounded-full bg-card hover:bg-gray-100 border border-border/30 text-gray-600 text-xs font-semibold flex items-center justify-center transition-smooth">&gt;</button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Trust elements rows */}
      <div className="mt-24 pt-10 border-t border-border/30 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-card border border-border/20 rounded-2xl p-6 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/10">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Secure Payment</h4>
            <p className="text-xs text-gray-500 font-light mt-0.5">100% secure SSL checkout protection</p>
          </div>
        </div>
        <div className="bg-card border border-border/20 rounded-2xl p-6 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/10">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Easy Returns</h4>
            <p className="text-xs text-gray-500 font-light mt-0.5">Hassle-free 7-day exchange policies</p>
          </div>
        </div>
        <div className="bg-card border border-border/20 rounded-2xl p-6 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center shrink-0 border border-accent/10">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Worldwide Shipping</h4>
            <p className="text-xs text-gray-500 font-light mt-0.5">Carefully packaged & hand-delivered fast</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ShopClient({ initialProducts }: { initialProducts: Product[] }) {
  return (
    <Suspense fallback={<div className="text-center py-20 text-sm font-medium">Loading Shop...</div>}>
      <ShopContent initialProducts={initialProducts} />
    </Suspense>
  );
}
