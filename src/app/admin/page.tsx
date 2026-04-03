'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Product, UploadedImage } from '@/types';
import { getProductImageSrc } from '@/lib/imageFallback';

interface ProductFormState {
  name: string;
  description: string;
  price: string;
  image: string;
  category: string;
  inStock: boolean;
  rating: string;
  reviews: string;
  isListed: boolean;
}

const emptyForm: ProductFormState = {
  name: '',
  description: '',
  price: '',
  image: '',
  category: '',
  inStock: true,
  rating: '4.8',
  reviews: '0',
  isListed: true,
};

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm);

  const loadProducts = async () => {
    const response = await fetch('/api/admin/products', { cache: 'no-store' });

    if (response.status === 401) {
      setIsAuthenticated(false);
      setProducts([]);
      setIsChecking(false);
      return;
    }

    if (!response.ok) {
      throw new Error('Failed to load products');
    }

    const data = (await response.json()) as Product[];
    setProducts(data);
    setIsAuthenticated(true);
    setIsChecking(false);
  };

  useEffect(() => {
    fetch('/api/admin/products', { cache: 'no-store' })
      .then(async (response) => {
        if (response.status === 401) {
          setIsAuthenticated(false);
          setProducts([]);
          setIsChecking(false);
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load products');
        }

        const data = (await response.json()) as Product[];
        setProducts(data);
        setIsAuthenticated(true);
        setIsChecking(false);
      })
      .catch(() => {
        setError('Unable to load admin data.');
        setIsChecking(false);
      });
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      setError('Invalid admin password.');
      return;
    }

    setPassword('');
    await loadProducts();
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setIsAuthenticated(false);
    setProducts([]);
    resetForm();
    setMessage('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setMessage('');

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      image: form.image,
      category: form.category,
      inStock: form.inStock,
      rating: Number(form.rating),
      reviews: Number(form.reviews),
      isListed: form.isListed,
    };

    const response = await fetch(
      editingId ? `/api/admin/products/${editingId}` : '/api/admin/products',
      {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );

    setIsSaving(false);

    if (!response.ok) {
      setError('Unable to save product.');
      return;
    }

    resetForm();
    setMessage(editingId ? 'Product updated.' : 'Product added.');
    await loadProducts();
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsUploading(true);
    setError('');
    setMessage('');

    const data = new FormData();
    data.append('file', file);

    const response = await fetch('/api/admin/upload', {
      method: 'POST',
      body: data,
    });

    setIsUploading(false);
    event.target.value = '';

    if (!response.ok) {
      setError('Unable to upload image.');
      return;
    }

    const body = (await response.json()) as UploadedImage;
    setForm((current) => ({ ...current, image: body.src }));
    setMessage(body.storage === 'blob' ? 'Image uploaded to cloud storage.' : 'Image uploaded locally.');
  };

  const handleToggleListed = async (id: string) => {
    const response = await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle-listed' }),
    });

    if (!response.ok) {
      setError('Unable to update listing state.');
      return;
    }

    await loadProducts();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this product?')) {
      return;
    }

    const response = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      setError('Unable to delete product.');
      return;
    }

    if (editingId === id) {
      resetForm();
    }

    await loadProducts();
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      image: product.image,
      category: product.category,
      inStock: product.inStock,
      rating: String(product.rating),
      reviews: String(product.reviews),
      isListed: product.isListed,
    });
  };

  if (isChecking) {
    return <div className="py-20 text-center text-[color:var(--muted)]">Loading admin panel...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto w-full max-w-xl rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_24px_60px_rgba(31,24,16,0.08)]">
        <span className="text-sm font-semibold uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">
          Admin Login
        </span>
        <h1 className="mt-3 text-4xl font-black text-[color:var(--ink)]">Catalog Manager</h1>
        <p className="mt-4 text-[color:var(--muted)]">
          Sign in to add products, edit details, and list or unlist items.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Admin password"
            className="w-full rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 text-[color:var(--ink)] outline-none focus:border-[color:var(--ink)]"
          />
          {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
          <button
            type="submit"
            className="rounded-full bg-[color:var(--ink)] px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white hover:bg-[color:var(--accent-strong)]"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8">
      <div className="flex flex-col gap-4 rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_24px_60px_rgba(31,24,16,0.08)] md:flex-row md:items-center md:justify-between">
        <div>
          <span className="text-sm font-semibold uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">
            Admin Panel
          </span>
          <h1 className="mt-3 text-4xl font-black text-[color:var(--ink)]">Manage catalog</h1>
          <p className="mt-3 text-[color:var(--muted)]">
            Add products, edit existing items, and control whether a product is listed publicly.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="/admin/orders"
            className="rounded-full border border-[color:var(--line)] bg-white px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-[color:var(--ink)] hover:border-[color:var(--ink)]"
          >
            View Orders
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-[color:var(--line)] bg-white px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-[color:var(--ink)] hover:border-[color:var(--ink)]"
          >
            Log Out
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <form
          onSubmit={handleSubmit}
          className="rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_18px_40px_rgba(31,24,16,0.08)]"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-black text-[color:var(--ink)]">
              {editingId ? 'Edit product' : 'Add product'}
            </h2>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--muted)]"
              >
                Cancel
              </button>
            ) : null}
          </div>

          <div className="mt-6 space-y-4">
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Product name" className="w-full rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 outline-none focus:border-[color:var(--ink)]" />
            <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" rows={4} className="w-full rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 outline-none focus:border-[color:var(--ink)]" />
            <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-white p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-[color:var(--ink)]">
                    Product Image
                  </p>
                  <p className="mt-1 text-sm text-[color:var(--muted)]">
                    Upload a JPG, PNG, WEBP, or GIF file.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[color:var(--line)] bg-[color:var(--panel)] px-5 py-3 text-sm font-bold uppercase tracking-[0.16em] text-[color:var(--ink)] hover:border-[color:var(--ink)]">
                  {isUploading ? 'Uploading...' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={isUploading}
                  />
                </label>
              </div>
              <input
                value={form.image}
                readOnly
                placeholder="No image uploaded yet"
                className="mt-4 w-full rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] px-5 py-3 text-sm text-[color:var(--muted)] outline-none"
              />
              {form.image ? (
                <Image
                  src={getProductImageSrc(form.image)}
                  alt="Product preview"
                  width={160}
                  height={160}
                  className="mt-4 h-40 w-40 rounded-2xl border border-[color:var(--line)] object-cover"
                />
              ) : null}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Category" className="rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 outline-none focus:border-[color:var(--ink)]" />
              <input value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="Price" type="number" min="0" step="0.01" className="rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 outline-none focus:border-[color:var(--ink)]" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <input value={form.rating} onChange={(event) => setForm({ ...form, rating: event.target.value })} placeholder="Rating" type="number" min="0" max="5" step="0.1" className="rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 outline-none focus:border-[color:var(--ink)]" />
              <input value={form.reviews} onChange={(event) => setForm({ ...form, reviews: event.target.value })} placeholder="Reviews" type="number" min="0" step="1" className="rounded-2xl border border-[color:var(--line)] bg-white px-5 py-3 outline-none focus:border-[color:var(--ink)]" />
            </div>
            <div className="flex flex-wrap gap-6 text-sm font-semibold text-[color:var(--ink)]">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={form.inStock} onChange={(event) => setForm({ ...form, inStock: event.target.checked })} />
                In stock
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={form.isListed} onChange={(event) => setForm({ ...form, isListed: event.target.checked })} />
                Listed
              </label>
            </div>
          </div>

          {error ? <p className="mt-4 text-sm font-semibold text-red-600">{error}</p> : null}
          {message ? <p className="mt-4 text-sm font-semibold text-green-700">{message}</p> : null}

          <button
            type="submit"
            disabled={isSaving}
            className="mt-6 rounded-full bg-[color:var(--ink)] px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white hover:bg-[color:var(--accent-strong)] disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : editingId ? 'Update product' : 'Add product'}
          </button>
        </form>

        <div className="rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_18px_40px_rgba(31,24,16,0.08)]">
          <h2 className="text-2xl font-black text-[color:var(--ink)]">All products</h2>
          <div className="mt-6 space-y-4">
            {products.map((product) => (
              <div key={product.id} className="rounded-[1.5rem] border border-[color:var(--line)] bg-white p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-strong)]">
                      {product.category}
                    </p>
                    <h3 className="mt-2 text-xl font-black text-[color:var(--ink)]">{product.name}</h3>
                    <p className="mt-2 text-sm text-[color:var(--muted)]">
                      ${product.price} · {product.inStock ? 'In stock' : 'Sold out'} · {product.isListed ? 'Listed' : 'Unlisted'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleEdit(product)} className="rounded-full border border-[color:var(--line)] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[color:var(--ink)] hover:border-[color:var(--ink)]">
                      Edit
                    </button>
                    <button type="button" onClick={() => handleToggleListed(product.id)} className="rounded-full border border-[color:var(--line)] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[color:var(--ink)] hover:border-[color:var(--ink)]">
                      {product.isListed ? 'Unlist' : 'List'}
                    </button>
                    <button type="button" onClick={() => handleDelete(product.id)} className="rounded-full border border-red-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-red-600 hover:bg-red-50">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
