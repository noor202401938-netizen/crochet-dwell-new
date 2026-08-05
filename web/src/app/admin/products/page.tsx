"use client";

import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, X, Check, Save } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stockQuantity: number;
  sku: string;
  category: string;
  material: string;
  dimensions: string;
  careInstructions: string;
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Form toggles
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(0);
  const [category, setCategory] = useState('Bags');
  const [description, setDescription] = useState('');
  const [sku, setSku] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    setLoading(true);
    fetch(`/api/products?nocache=${Date.now()}`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : (data.data || []);
        setProducts(list);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  };

  const openCreateModal = () => {
    setName('');
    setPrice(0);
    setStock(0);
    setCategory('Bags');
    setDescription('');
    setSku('');
    setEditingProductId(null);
    setModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setName(prod.name);
    setPrice(prod.price);
    setStock(prod.stockQuantity);
    setCategory(prod.category);
    setDescription(prod.description);
    setSku(prod.sku);
    setEditingProductId(prod.id);
    setModalOpen(true);
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const isEdit = editingProductId !== null;

    try {
      const url = isEdit ? `/api/products/${editingProductId}` : '/api/products';
      const method = isEdit ? 'PATCH' : 'POST';
      const body = {
        name,
        slug,
        description,
        longDescription: description,
        price: parseFloat(price.toString()),
        stockQuantity: parseInt(stock.toString()),
        sku,
        category,
        image: isEdit ? undefined : '/placeholder.jpg',
        images: isEdit ? undefined : ['/placeholder.jpg'],
        material: 'Cotton Blend',
        dimensions: 'One Size',
        careInstructions: 'Hand wash, dry flat',
        isActive: true,
        tags: [category.toLowerCase(), name.toLowerCase().split(' ')[0]]
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        fetchProducts();
        setModalOpen(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-center py-20">Loading products...</div>;

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Products Management</h1>
          <p className="text-sm text-gray-500">Manage your catalog inventory and items.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-5 py-3 bg-primary text-white rounded-full font-semibold flex items-center gap-2 hover:bg-primary/95 transition-smooth shadow-premium"
        >
          <Plus className="w-5 h-5" /> Add Product
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-premium overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-gray-500 font-bold">
                <th className="p-6">Product Details</th>
                <th className="p-6">SKU</th>
                <th className="p-6">Category</th>
                <th className="p-6 text-right">Price</th>
                <th className="p-6 text-right">Stock</th>
                <th className="p-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => (
                <tr key={prod.id} className="border-b border-gray-100 last:border-none text-gray-700 hover:bg-gray-50/50">
                  <td className="p-6 font-semibold text-gray-900">{prod.name}</td>
                  <td className="p-6 text-xs font-mono">{prod.sku}</td>
                  <td className="p-6">{prod.category}</td>
                  <td className="p-6 text-right font-semibold">Rs. {prod.price.toLocaleString()}</td>
                  <td className={`p-6 text-right font-semibold ${prod.stockQuantity <= 5 ? 'text-red-500 font-bold' : ''}`}>
                    {prod.stockQuantity} items
                  </td>
                  <td className="p-6 flex items-center justify-center gap-3">
                    <button
                      onClick={() => openEditModal(prod)}
                      className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-smooth"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(prod.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-smooth"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal overlay */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-8 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-900 rounded-full"
            >
              <X className="w-6 h-6" />
            </button>

            <h2 className="text-2xl font-serif font-bold text-gray-900">
              {editingProductId !== null ? 'Edit Product' : 'Add New Product'}
            </h2>

            <form onSubmit={handleSubmitProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Product Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Cozy Woolen Throw"
                  className="w-full bg-card border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Price (PKR)</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(parseFloat(e.target.value))}
                    required
                    min={0}
                    className="w-full bg-card border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(parseInt(e.target.value))}
                    required
                    min={0}
                    className="w-full bg-card border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-card border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="Bags">Bags</option>
                    <option value="Scarves">Scarves</option>
                    <option value="Headbands">Headbands</option>
                    <option value="Jewelry">Jewelry</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">SKU</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    required
                    placeholder="CD-BL-WOOL"
                    className="w-full bg-card border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Short Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  placeholder="Detail the craftsmanship details..."
                  className="w-full bg-card border border-border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-gray-900 text-white rounded-full font-semibold hover:bg-primary transition-smooth disabled:opacity-50 flex items-center justify-center gap-1 shadow-premium"
              >
                <Save className="w-4 h-4" /> {submitting ? 'Saving Product...' : editingProductId !== null ? 'Save Changes' : 'Add to Catalog'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
