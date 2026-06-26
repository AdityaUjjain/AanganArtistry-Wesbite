"use client";

import { Archive, ArrowLeft, ImagePlus, PackagePlus, Pencil, RotateCcw, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatCurrency } from "@/lib/data";

type AdminProduct = {
  id: string; name: string; slug: string; sku: string; shortDescription: string; description: string;
  price: number; discountPrice: number | null; fragrance: string; material: string; burnTime: string;
  stockQuantity: number; minimumStock: number; status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  featured: boolean; bestSeller: boolean; limitedEdition: boolean; newArrival: boolean;
  metaTitle: string | null; metaDescription: string | null; tags: string; imageUrl: string; imageAlt: string;
  imagePosition: string; tone: string; deletedAt: string | null; [key: string]: unknown;
};

const blank = {
  name: "", slug: "", sku: "", shortDescription: "", description: "", price: 0, discountPrice: null,
  fragrance: "", material: "Premium wax blend", burnTime: "", stockQuantity: 0, minimumStock: 5,
  status: "DRAFT", featured: false, bestSeller: false, limitedEdition: false, newArrival: false,
  metaTitle: "", metaDescription: "", tags: "", imageUrl: "/assets/candles.png", imageAlt: "Handcrafted candle",
  imagePosition: "50% 50%", tone: "#F4A261"
} satisfies Omit<AdminProduct, "id" | "deletedAt">;

export function ProductManager({ initialProducts }: { initialProducts: AdminProduct[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [imagePreview, setImagePreview] = useState(blank.imageUrl);
  const [uploading, setUploading] = useState(false);
  const filtered = useMemo(() => products.filter((product) => `${product.name} ${product.sku} ${product.fragrance}`.toLowerCase().includes(query.toLowerCase())), [products, query]);

  function validationMessage(result: { error?: string; issues?: { fieldErrors?: Record<string, string[]> } }) {
    const fieldErrors = result.issues?.fieldErrors;
    const firstIssue = fieldErrors && Object.entries(fieldErrors).find(([, errors]) => errors.length);
    return firstIssue ? `${firstIssue[0]}: ${firstIssue[1][0]}` : result.error || "Save failed.";
  }

  function closeEditor() {
    setCreating(false);
    setEditing(null);
    setUploading(false);
    setImagePreview(blank.imageUrl);
  }

  function startCreate() {
    setEditing(null);
    setCreating(true);
    setMessage("");
    setImagePreview(blank.imageUrl);
  }

  function startEdit(product: AdminProduct) {
    setEditing(product);
    setCreating(false);
    setMessage("");
    setImagePreview(product.imageUrl || blank.imageUrl);
  }

  async function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    const form = event.currentTarget.form;
    const imageUrlField = form?.elements.namedItem("imageUrl") as HTMLInputElement | null;
    const body = new FormData();
    body.set("file", file);
    setUploading(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error || "Upload failed.");
        return;
      }
      if (imageUrlField) imageUrlField.value = result.data.url;
      setImagePreview(result.data.url);
      setMessage("Image uploaded. Save the product to publish this change.");
    } finally {
      setUploading(false);
    }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const payload = {
      ...Object.fromEntries(data),
      price: Number(data.get("price")),
      discountPrice: data.get("discountPrice") ? Number(data.get("discountPrice")) : null,
      stockQuantity: Number(data.get("stockQuantity")),
      minimumStock: Number(data.get("minimumStock")),
      featured: data.has("featured"),
      bestSeller: data.has("bestSeller"),
      limitedEdition: data.has("limitedEdition"),
      newArrival: data.has("newArrival")
    };
    const target = editing ? `/api/admin/products/${editing.id}` : "/api/admin/products";
    const response = await fetch(target, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const result = await response.json();
    if (!response.ok) {
      setMessage(validationMessage(result));
      return;
    }
    setProducts((current) => editing ? current.map((product) => product.id === editing.id ? { ...product, ...result.data } : product) : [result.data, ...current]);
    closeEditor();
    setMessage("Product saved and storefront data updated.");
  }

  async function archive(product: AdminProduct) {
    if (!window.confirm(`Archive ${product.name}?`)) return;
    const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    const result = await response.json();
    if (response.ok) setProducts((current) => current.map((item) => item.id === product.id ? { ...item, ...result.data } : item));
  }

  async function restore(product: AdminProduct) {
    const response = await fetch(`/api/admin/products/${product.id}/restore`, { method: "POST" });
    const result = await response.json();
    if (response.ok) setProducts((current) => current.map((item) => item.id === product.id ? { ...item, ...result.data } : item));
  }

  const formProduct = editing ?? blank;
  return (
    <main className="product-admin-page">
      <header><div><Link className="text-link" href="/admin"><ArrowLeft /> Dashboard</Link><p className="kicker"><span /> Catalogue CMS</p><h1>Product management</h1><p>Create, publish, price and maintain every candle shown on the storefront.</p></div><button className="btn btn-primary" onClick={startCreate}><PackagePlus /> Add product</button></header>
      {message && <div className="admin-message" role="status">{message}<button onClick={() => setMessage("")}><X /></button></div>}
      <div className="product-admin-toolbar"><label><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, SKU or fragrance" /></label><span>{filtered.length} products</span></div>
      <div className="product-admin-table">
        <div className="product-admin-row product-admin-row--head"><span>Product</span><span>Price</span><span>Inventory</span><span>Status</span><span>Actions</span></div>
        {filtered.map((product) => <div className={`product-admin-row ${product.deletedAt ? "is-archived" : ""}`} key={product.id}><span><b>{product.name}</b><small>{product.sku} - {product.fragrance}</small></span><strong>{formatCurrency(product.discountPrice ?? product.price)}</strong><span><b>{product.stockQuantity - Number(product.reservedQuantity || 0)}</b><small>{product.stockQuantity <= product.minimumStock ? "Low stock" : "Available"}</small></span><span className={`status-pill status-${product.status.toLowerCase()}`}>{product.deletedAt ? "Deleted" : product.status}</span><span className="row-actions"><button onClick={() => startEdit(product)} aria-label={`Edit ${product.name}`}><Pencil /></button>{product.deletedAt ? <button onClick={() => restore(product)} aria-label={`Restore ${product.name}`}><RotateCcw /></button> : <button onClick={() => archive(product)} aria-label={`Archive ${product.name}`}><Archive /></button>}</span></div>)}
      </div>
      {(creating || editing) && <div className="product-editor-layer"><button className="editor-scrim" onClick={closeEditor} aria-label="Close editor" /><aside className="product-editor"><div className="editor-head"><div><p>{editing ? "Edit product" : "New product"}</p><h2>{editing?.name || "Create a candle"}</h2></div><button onClick={closeEditor} aria-label="Close editor"><X /></button></div><form onSubmit={save}>
        <section><h3>Essentials</h3><div className="editor-grid"><label>Product name<input name="name" defaultValue={formProduct.name} required /></label><label>Slug<input name="slug" defaultValue={formProduct.slug} pattern="[a-z0-9-]+" required /></label><label>SKU<input name="sku" defaultValue={formProduct.sku} required /></label><label>Status<select name="status" defaultValue={formProduct.status}><option>DRAFT</option><option>ACTIVE</option><option>ARCHIVED</option></select></label><label className="wide">Short description<textarea name="shortDescription" rows={2} defaultValue={formProduct.shortDescription} required /></label><label className="wide">Long description<textarea name="description" rows={5} defaultValue={formProduct.description} required /></label></div></section>
        <section><h3>Pricing & inventory</h3><div className="editor-grid"><label>Price (Rs)<input name="price" type="number" min="0" defaultValue={formProduct.price} required /></label><label>Discount price (Rs)<input name="discountPrice" type="number" min="0" defaultValue={formProduct.discountPrice ?? ""} /></label><label>Stock quantity<input name="stockQuantity" type="number" min="0" defaultValue={formProduct.stockQuantity} required /></label><label>Low stock alert<input name="minimumStock" type="number" min="0" defaultValue={formProduct.minimumStock} required /></label></div></section>
        <section><h3>Candle details</h3><div className="editor-grid"><label>Fragrance<input name="fragrance" defaultValue={formProduct.fragrance} required /></label><label>Material / wax<input name="material" defaultValue={formProduct.material} required /></label><label>Burn time<input name="burnTime" defaultValue={formProduct.burnTime} required /></label><label>Theme colour<input name="tone" type="color" defaultValue={formProduct.tone} /></label></div></section>
        <section><h3>Image & SEO</h3><div className="editor-grid"><div className="image-preview wide"><Image src={imagePreview || "/assets/candles.png"} alt={formProduct.imageAlt || "Product preview"} fill sizes="(max-width: 700px) 100vw, 640px" /></div><label className="wide">Image URL<input name="imageUrl" defaultValue={formProduct.imageUrl} required onChange={(event) => setImagePreview(event.currentTarget.value || "/assets/candles.png")} /></label><label className="wide upload-label"><ImagePlus /> {uploading ? "Uploading..." : "Upload image"}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadImage} disabled={uploading} /></label><label className="wide">Image alt text<input name="imageAlt" defaultValue={formProduct.imageAlt} required /></label><label>Image position<input name="imagePosition" defaultValue={formProduct.imagePosition} /></label><label>Tags<input name="tags" defaultValue={formProduct.tags} /></label><label className="wide">Meta title<input name="metaTitle" defaultValue={formProduct.metaTitle ?? ""} /></label><label className="wide">Meta description<textarea name="metaDescription" rows={2} defaultValue={formProduct.metaDescription ?? ""} /></label></div></section>
        <section className="editor-flags"><label><input type="checkbox" name="featured" defaultChecked={formProduct.featured} /> Featured</label><label><input type="checkbox" name="bestSeller" defaultChecked={formProduct.bestSeller} /> Best seller</label><label><input type="checkbox" name="newArrival" defaultChecked={formProduct.newArrival} /> New arrival</label><label><input type="checkbox" name="limitedEdition" defaultChecked={formProduct.limitedEdition} /> Limited edition</label></section>
        <button className="btn btn-primary" type="submit" disabled={uploading}>Save product</button>
      </form></aside></div>}
    </main>
  );
}
