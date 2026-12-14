import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { createClient } from 'next-sanity';

// 🔌 Connect to your exact Sanity Database
const client = createClient({
  projectId: 'jcbqexxc',
  dataset: 'production',
  apiVersion: '2023-05-03',
  useCdn: false,
});

// 🔥 Force Next.js to fetch fresh products every time
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export default async function ShopPage() {
  // 🔥 Fetch ALL products from the database, ordered by newest first
  const products = await client.fetch(`*[_type == "product"] | order(_createdAt desc){
    _id,
    name,
    price,
    "slug": slug.current,
    "imageUrl": image.asset->url,
    category->{
      title
    }
  }`);

  return (
    <main className="min-h-screen bg-[#FDFCF8] flex flex-col font-sans text-stone-900">
      
      {/* Announcement Bar */}
      <div className="w-full bg-black text-white text-[8px] md:text-[9px] tracking-[0.2em] uppercase text-center py-2">
        Free shipping on all orders over ₹5000 • Worldwide Delivery Available
      </div>
      
      <Navbar />

      <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8 py-16 md:py-24 flex flex-col items-center">
        
        {/* PREMIUM PAGE HEADER */}
        <div className="flex flex-col items-center text-center mb-16 md:mb-24">
          <p className="text-[9px] tracking-[0.3em] uppercase text-stone-500 mb-4">Discover</p>
          <h1 className="text-4xl md:text-5xl font-serif tracking-widest uppercase mb-6">
            The Collection
          </h1>
          <div className="w-12 h-[1px] bg-stone-300"></div>
        </div>

        {/* THE PRODUCT GRID */}
        {products.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-xs tracking-widest uppercase text-stone-500">No products found. Add some in Sanity!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 md:gap-x-8 gap-y-12 md:gap-y-16 w-full">
            {products.map((item: any) => (
              <Link href={`/product/${item.slug}`} key={item._id} className="flex flex-col items-center text-center group cursor-pointer">
                
                {/* Image Container with Hover Zoom */}
                <div className="w-full aspect-[3/4] bg-stone-100 relative mb-4 md:mb-6 overflow-hidden">
                  <img 
                    src={item.imageUrl || "/hero.jpg"} 
                    alt={item.name} 
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700" 
                  />
                  {/* Optional Category Tag overlay */}
                  {item.category?.title && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm px-3 py-1 text-[8px] tracking-widest uppercase text-black opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {item.category.title}
                    </div>
                  )}
                </div>
                
                {/* Product Details */}
                <h3 className="text-[9px] md:text-[10px] tracking-[0.2em] uppercase font-medium mb-1 md:mb-2 px-1 line-clamp-1">
                  {item.name}
                </h3>
                <p className="text-[10px] md:text-[11px] text-stone-500 mb-3 md:mb-4">
                  ₹{item.price?.toLocaleString('en-IN')}
                </p>
                <button className="text-[8px] md:text-[9px] tracking-[0.2em] uppercase border-b border-black pb-1 hover:text-stone-500 hover:border-stone-500 transition-colors">
                  View Details
                </button>
                
              </Link>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}