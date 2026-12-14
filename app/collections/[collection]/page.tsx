'use client';

import React, { useEffect, useState, use } from 'react';
import { createClient } from 'next-sanity';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

const client = createClient({
  projectId: 'jcbqexxc',
  dataset: 'production',
  apiVersion: '2023-05-03',
  useCdn: false,
});

export default function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const resolvedParams = use(params);
  // Decode the URL so things like "THE%20PREMIER%20COLLECTION" turn back into "THE PREMIER COLLECTION"
  const collectionName = decodeURIComponent(resolvedParams.collection);
  
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const fetchCollection = async () => {
      // 🔥 THE FIX: We use 'match' instead of '==' so it ignores uppercase/lowercase!
      const data = await client.fetch(
        `*[_type == "product" && references(*[_type == "category" && title match $collectionName]._id)]{
          _id, name, "slug": slug.current, price, "size", "imageUrl": coalesce(images[0].asset->url, image[0].asset->url, image.asset->url)
        }`,
        { collectionName: collectionName }
      );
      setProducts(data);
      setLoading(false);
    };

    fetchCollection();
  }, [collectionName]);

  return (
    <main className="min-h-screen bg-[#FDFCF8] flex flex-col font-sans text-stone-900">
      <div className="w-full bg-black text-white text-[8px] md:text-[9px] tracking-[0.2em] uppercase text-center py-2">
        Free shipping on all orders over ₹5000 • All Over India Delivery Available
      </div>
      
      <Navbar />

      <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8 py-12 md:py-20 flex flex-col items-center">
        
        {/* Collection Header */}
        <div className="mb-16 text-center flex flex-col items-center">
          <span className="text-[10px] tracking-widest uppercase text-stone-500 mb-4 block">Collection</span>
          <h1 className="text-3xl md:text-5xl font-serif uppercase tracking-widest">
            {collectionName}
          </h1>
          <p className="text-xs text-stone-500 mt-4 uppercase tracking-widest">{products.length} Products</p>
        </div>

        {loading ? (
          <div className="text-sm tracking-widest uppercase text-stone-400 py-20">Loading Collection...</div>
        ) : products.length > 0 ? (
          /* The Full Grid Layout */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-12 w-full">
            {products.map((product) => (
              <Link key={product._id} href={`/product/${product.slug}`} className="group flex flex-col cursor-pointer">
                <div className="w-full aspect-[3/4] bg-stone-100 overflow-hidden mb-4 relative">
                  {product.imageUrl ? (
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700 ease-out" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-300">No Image</div>
                  )}
                </div>
                <h3 className="text-[11px] md:text-xs tracking-widest uppercase mb-2 text-stone-800">{product.name}</h3>
                <p className="text-[11px] md:text-xs tracking-widest text-stone-500">₹{product.price} INR</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 flex flex-col items-center">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-stone-300 mb-4"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <p className="text-sm tracking-widest uppercase text-stone-500">No products found in this collection.</p>
            <Link href="/" className="mt-8 border-b border-black text-[10px] tracking-widest uppercase pb-1 hover:text-stone-500 hover:border-stone-500 transition-colors">
              Return to Shop
            </Link>
          </div>
        )}

      </div>
    </main>
  );
}