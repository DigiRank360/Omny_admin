import { useEffect, useMemo, useState } from 'react';
import { Check, Edit2, ImagePlus, Plus, Search, Trash2, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const blankCategory = { name: '', description: '', active: true };
const blankProduct = { name: '', brand: '', model: '', category: '', grade: 'A', price: '', stock: '', description: '', image: '', active: true };
const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024;
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);

function CatalogField({ label, children, className = '', hint }) {
  return <label className={`block text-xs font-semibold text-slate-700 ${className}`}>{label}{hint && <span className="ml-1 font-normal text-slate-400">{hint}</span>}<span className="mt-1.5 block font-normal">{children}</span></label>;
}

export default function ProductCatalog() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const view = pathname === '/categories' ? 'categories' : 'products';
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [categoryDraft, setCategoryDraft] = useState(blankCategory);
  const [categoryId, setCategoryId] = useState('');
  const [productDraft, setProductDraft] = useState(blankProduct);
  const [productId, setProductId] = useState('');
  const [showProductForm, setShowProductForm] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [categoryResponse, productResponse] = await Promise.all([api.get('/categories'), api.get('/products')]);
      setCategories(categoryResponse.data);
      setProducts(productResponse.data);
    } catch (error) {
      if (error.response?.status === 401) logout();
      else toast.error(errMsg(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter(product => !term || [product.name, product.brand, product.model, product.category?.name].some(value => value?.toLowerCase().includes(term)));
  }, [products, query]);

  const saveCategory = async event => {
    event.preventDefault();
    try {
      if (categoryId) await api.patch(`/categories/${categoryId}`, categoryDraft);
      else await api.post('/categories', categoryDraft);
      toast.success(categoryId ? 'Category updated' : 'Category created');
      setCategoryDraft(blankCategory);
      setCategoryId('');
      await load();
    } catch (error) { toast.error(errMsg(error)); }
  };

  const editCategory = category => {
    setCategoryDraft({ name: category.name, description: category.description || '', active: category.active });
    setCategoryId(category._id);
  };

  const removeCategory = async category => {
    if (!window.confirm(`Delete category “${category.name}”?`)) return;
    try { await api.delete(`/categories/${category._id}`); toast.success('Category deleted'); await load(); }
    catch (error) { toast.error(errMsg(error)); }
  };

  const openProduct = product => {
    if (product) {
      setProductDraft({
        name: product.name,
        brand: product.brand,
        model: product.model || '',
        category: product.category?._id || product.category || '',
        grade: product.grade,
        price: product.price,
        stock: product.stock,
        description: product.description || '',
        image: product.image || '',
        active: product.active,
      });
      setProductId(product._id);
    } else {
      setProductDraft({ ...blankProduct, category: categories.find(category => category.active)?._id || '' });
      setProductId('');
    }
    setShowProductForm(true);
  };

  const saveProduct = async event => {
    event.preventDefault();
    const payload = { ...productDraft, price: Number(productDraft.price), stock: Number(productDraft.stock) };
    try {
      if (productId) await api.patch(`/products/${productId}`, payload);
      else await api.post('/products', payload);
      toast.success(productId ? 'Product updated' : 'Product created');
      setShowProductForm(false);
      setProductDraft(blankProduct);
      setProductId('');
      await load();
    } catch (error) { toast.error(errMsg(error)); }
  };

  const removeProduct = async product => {
    if (!window.confirm(`Delete “${product.name}”?`)) return;
    try { await api.delete(`/products/${product._id}`); toast.success('Product deleted'); await load(); }
    catch (error) { toast.error(errMsg(error)); }
  };

  const setProduct = key => event => setProductDraft(current => ({ ...current, [key]: event.target.value }));

  const chooseImage = event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error('Image must be 1.5 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProductDraft(current => ({ ...current, image: String(reader.result || '') }));
    reader.onerror = () => toast.error('Could not read this image. Please try another file.');
    reader.readAsDataURL(file);
  };

  return (
    <main>
      <div className="admin-panel overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">Catalog workspace</p><h2 className="mt-1 text-base font-bold text-navy-950">{view === 'products' ? 'Products' : 'Categories'}</h2><p className="mt-1 text-xs text-slate-500">{view === 'products' ? 'Manage inventory, pricing, availability and dealer-facing product details.' : 'Organize products into clear groups that dealers can browse.'}</p></div>
          {view === 'products' && <button className="btn-primary shrink-0" onClick={() => openProduct()}><Plus size={17} /> Add product</button>}
        </div>

        <div className="grid gap-px border-b border-slate-200 bg-slate-200 sm:grid-cols-3">
          {view === 'products' ? <>
            <div className="bg-white px-4 py-3 sm:px-5"><p className="text-[11px] font-semibold text-slate-500">Total products</p><p className="mt-1 text-xl font-bold text-navy-950">{products.length}</p></div>
            <div className="bg-white px-4 py-3 sm:px-5"><p className="text-[11px] font-semibold text-slate-500">Active products</p><p className="mt-1 text-xl font-bold text-emerald-700">{products.filter(product => product.active).length}</p></div>
            <div className="bg-white px-4 py-3 sm:px-5"><p className="text-[11px] font-semibold text-slate-500">Categories</p><p className="mt-1 text-xl font-bold text-brand">{categories.length}</p></div>
          </> : <>
            <div className="bg-white px-4 py-3 sm:px-5"><p className="text-[11px] font-semibold text-slate-500">Total categories</p><p className="mt-1 text-xl font-bold text-navy-950">{categories.length}</p></div>
            <div className="bg-white px-4 py-3 sm:px-5"><p className="text-[11px] font-semibold text-slate-500">Active categories</p><p className="mt-1 text-xl font-bold text-emerald-700">{categories.filter(category => category.active).length}</p></div>
            <div className="bg-white px-4 py-3 sm:px-5"><p className="text-[11px] font-semibold text-slate-500">Products</p><p className="mt-1 text-xl font-bold text-brand">{products.length}</p></div>
          </>}
        </div>

        {view === 'products' ? <section className="p-4 sm:p-5">
        <label className="relative mb-4 block max-w-md"><span className="sr-only">Search products</span><Search size={16} className="absolute left-3 top-3 text-slate-400" /><input className="input pl-9" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search product, brand, model, category" /></label>
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
          <table className="admin-table min-w-[820px]">
            <thead><tr>{['Product', 'Category', 'Grade', 'Price', 'Stock', 'Status', 'Actions'].map(label => <th key={label}>{label}</th>)}</tr></thead>
            <tbody>{visibleProducts.map(product => <tr key={product._id}>
              <td><div className="flex items-center gap-3">{product.image ? <img src={product.image} alt="" className="h-11 w-14 rounded border border-slate-200 object-cover" /> : <span className="flex h-11 w-14 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-300"><ImagePlus size={17} /></span>}<span><b className="text-slate-800">{product.name}</b><span className="block text-xs text-slate-500">{product.brand}{product.model ? ` · ${product.model}` : ''}</span></span></div></td>
              <td>{product.category?.name || 'Uncategorised'}</td><td>{product.grade}</td>
              <td className="whitespace-nowrap font-semibold">{money(product.price)}</td><td>{product.stock}</td>
              <td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{product.active ? 'Active' : 'Hidden'}</span></td>
              <td><div className="flex justify-end gap-1"><button className="admin-icon-button" title="Edit product" aria-label={`Edit ${product.name}`} onClick={() => openProduct(product)}><Edit2 size={16} /></button><button className="admin-icon-button hover:bg-red-50 hover:text-red-600" title="Delete product" aria-label={`Delete ${product.name}`} onClick={() => removeProduct(product)}><Trash2 size={16} /></button></div></td>
            </tr>)}
            {!loading && !visibleProducts.length && <tr><td colSpan={7} className="p-10 text-center text-sm text-slate-500">{products.length ? 'No products match this search.' : 'No products yet. Add the first product to your catalog.'}</td></tr>}
            {loading && <tr><td colSpan={7} className="p-10 text-center text-sm text-slate-500">Loading catalog…</td></tr>}
            </tbody>
          </table>
        </div>
      </section> : <section className="grid items-start gap-5 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.75fr)] sm:p-5">
        <div className="admin-panel overflow-x-auto">
          <table className="admin-table min-w-[540px]">
            <thead><tr>{['Category', 'Products', 'Status', 'Actions'].map(label => <th key={label}>{label}</th>)}</tr></thead>
            <tbody>{categories.map(category => <tr key={category._id}>
              <td><b>{category.name}</b>{category.description && <span className="block max-w-xs truncate text-xs text-slate-500">{category.description}</span>}</td>
              <td>{category.productCount ?? 0}</td><td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${category.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{category.active ? 'Active' : 'Hidden'}</span></td>
              <td><div className="flex justify-end gap-1"><button className="admin-icon-button" title="Edit category" aria-label={`Edit ${category.name}`} onClick={() => editCategory(category)}><Edit2 size={16} /></button><button className="admin-icon-button hover:bg-red-50 hover:text-red-600" title="Delete category" aria-label={`Delete ${category.name}`} onClick={() => removeCategory(category)}><Trash2 size={16} /></button></div></td>
            </tr>)}
            {!loading && !categories.length && <tr><td colSpan={4} className="p-8 text-center text-slate-500">No categories yet. Add a category to organize products.</td></tr>}
            </tbody>
          </table>
        </div>
        <form onSubmit={saveCategory} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">Catalog setup</p><h2 className="mt-1 font-bold text-navy-950">{categoryId ? 'Edit category' : 'Create a category'}</h2><p className="mt-1 text-xs leading-5 text-slate-500">Group products so dealers can browse your inventory easily.</p></div>{categoryId && <button type="button" aria-label="Cancel editing category" onClick={() => { setCategoryId(''); setCategoryDraft(blankCategory); }} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={18} /></button>}</div>
          <CatalogField label="Category name" hint="Required"><input className="input" value={categoryDraft.name} onChange={event => setCategoryDraft(current => ({ ...current, name: event.target.value }))} placeholder="e.g. Refurbished business laptops" autoComplete="off" required /></CatalogField>
          <CatalogField label="Description" hint="Optional" className="mt-4"><textarea className="input min-h-24 resize-y" value={categoryDraft.description} onChange={event => setCategoryDraft(current => ({ ...current, description: event.target.value }))} placeholder="What products belong in this category? Add a short note for your team." /></CatalogField>
          <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700"><input className="mt-0.5 accent-brand" type="checkbox" checked={categoryDraft.active} onChange={event => setCategoryDraft(current => ({ ...current, active: event.target.checked }))} /><span><b className="block text-xs">Category is active</b><span className="mt-0.5 block text-[11px] leading-4 text-slate-500">Active categories can be assigned to products.</span></span></label>
          <button className="btn-primary mt-5 w-full" type="submit"><Check size={16} />{categoryId ? 'Save category' : 'Create category'}</button>
        </form>
      </section>}

      </div>

      {showProductForm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget) setShowProductForm(false); }}>
        <form onSubmit={saveProduct} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-5 shadow-xl sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">Inventory catalog</p><h2 className="mt-1 text-xl font-bold text-navy-950">{productId ? 'Edit product' : 'Add a product'}</h2><p className="mt-1 text-sm text-slate-500">Add accurate product details and a clear image for the storefront.</p></div><button type="button" aria-label="Close" onClick={() => setShowProductForm(false)} className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"><X /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <CatalogField label="Product name" hint="Required"><input className="input" value={productDraft.name} onChange={setProduct('name')} placeholder="e.g. Latitude 5420 Business Laptop" autoComplete="off" required /></CatalogField>
            <CatalogField label="Category" hint="Required"><select className="input" value={productDraft.category} onChange={setProduct('category')} required><option value="">Select a product category</option>{categories.map(category => <option key={category._id} value={category._id}>{category.name}{!category.active ? ' (inactive)' : ''}</option>)}</select></CatalogField>
            <CatalogField label="Brand" hint="Required"><input className="input" value={productDraft.brand} onChange={setProduct('brand')} placeholder="e.g. Dell, HP, Lenovo" autoComplete="off" required /></CatalogField>
            <CatalogField label="Model" hint="Optional"><input className="input" value={productDraft.model} onChange={setProduct('model')} placeholder="e.g. Latitude 5420" autoComplete="off" /></CatalogField>
            <CatalogField label="Condition grade"><select className="input" value={productDraft.grade} onChange={setProduct('grade')}><option value="A+">A+ · Like new</option><option value="A">A · Excellent</option><option value="B">B · Good</option><option value="C">C · Fair</option></select></CatalogField>
            <CatalogField label="Dealer price (INR)" hint="Required"><input className="input" type="number" min="0" step="1" value={productDraft.price} onChange={setProduct('price')} placeholder="e.g. 24500" required /></CatalogField>
            <CatalogField label="Available stock" hint="Units"><input className="input" type="number" min="0" step="1" value={productDraft.stock} onChange={setProduct('stock')} placeholder="e.g. 12" required /></CatalogField>
            <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700"><input type="checkbox" checked={productDraft.active} onChange={event => setProductDraft(current => ({ ...current, active: event.target.checked }))} />Visible / active</label>
            <CatalogField label="Product image" className="sm:col-span-2">
              <div className="flex flex-col gap-3 rounded-md border border-dashed border-slate-300 bg-slate-50 p-3 sm:flex-row sm:items-center">
                {productDraft.image ? <img src={productDraft.image} alt="Product preview" className="h-28 w-full rounded object-cover sm:w-40" /> : <div className="flex h-28 w-full items-center justify-center rounded bg-white text-slate-300 sm:w-40"><ImagePlus size={28} /></div>}
                <div className="flex flex-wrap items-center gap-2">
                  <label className="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"><ImagePlus size={15} />{productDraft.image ? 'Replace image' : 'Upload image'}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} /></label>
                  {productDraft.image && <button type="button" onClick={() => setProductDraft(current => ({ ...current, image: '' }))} className="btn border border-slate-300 bg-white text-slate-600 hover:text-red-600">Remove</button>}
                  <p className="w-full text-[11px] leading-4 text-slate-500">Use a clear, well-lit product photo. JPG, PNG or WebP, up to 1.5 MB.</p>
                </div>
              </div>
            </CatalogField>
            <CatalogField label="Product description" hint="Optional" className="sm:col-span-2"><textarea className="input min-h-24 resize-y" value={productDraft.description} onChange={setProduct('description')} placeholder="Mention key specifications, included accessories, and condition details." /></CatalogField>
          </div>
          {!categories.length && <p className="mt-3 text-xs text-amber-700">Create a category before adding a product.</p>}
          <div className="mt-5 flex justify-end gap-2"><button type="button" className="btn border border-slate-300 text-slate-700" onClick={() => setShowProductForm(false)}>Cancel</button><button className="btn-primary" type="submit" disabled={!categories.length}>{productId ? 'Save product' : 'Create product'}</button></div>
        </form>
      </div>}
    </main>
  );
}