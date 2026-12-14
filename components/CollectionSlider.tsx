'use client';

import React, { useRef } from 'react';
import Link from 'next/link';

// Defines what the product data looks like
interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string;
}

export default function CollectionSlider({ title, products }: { title: string, products: Product[] }) {
  const sliderRef = useRef<HTMLDivElement>(null);

  const slideLeft = () => {
    if (sliderRef.current) sliderRef.current.scrollBy({ left: -300, behavior: 'smooth' });
  };

  const slideRight = () => {
    if (sliderRef.current) sliderRef.current.scrollBy({ left: 300, behavior: 'smooth' });
  };

  // If there are no products passed in, don't render the section
  if (!products || products.length === 0) return null;

  return (
    <div className="flex flex-col items-center w-full mb-24 max-w-[1400px] mx-auto px-4 md:px-8">
      <span className="text-[10px] tracking-widest uppercase text-stone-500 mb-4 block">The Collection</span>
      
      {/* Brackets and Title */}
      <div className="flex items-center justify-center gap-4 md:gap-8 mb-4 w-full">
        <button onClick={slideLeft} className="text-3xl md:text-4xl font-light text-stone-400 hover:text-black transition-colors">
          &lt;
        </button>
        <h2 className="text-3xl md:text-5xl font-serif uppercase tracking-widest text-center">
          {title}
        </h2>
        <button onClick={slideRight} className="text-3xl md:text-4xl font-light text-stone-400 hover:text-black transition-colors">
          &gt;
        </button>
      </div>

      {/* View All Button */}
      <Link 
        href={`/collections/${encodeURIComponent(title)}`} 
        className="text-[10px] tracking-widest uppercase text-stone-500 border-b border-stone-300 pb-0.5 hover:text-black hover:border-black transition-colors mb-12"
      >
        View All
      </Link>

      {/* The Horizontal Swipe Slider */}
      <div 
        ref={sliderRef} 
        className="flex overflow-x-auto gap-4 md:gap-6 w-full snap-x snap-mandatory scroll-smooth pb-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {products.map((item) => (
          <Link key={item._id} href={`/product/${item.slug}`} className="group flex flex-col cursor-pointer shrink-0 snap-start w-[70vw] md:w-[280px]">
            <div className="w-full aspect-[3/4] bg-stone-100 overflow-hidden mb-4 relative">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700 ease-out" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-stone-300">No Image</div>
              )}
            </div>
            <h3 className="text-[11px] md:text-xs tracking-widest uppercase mb-1 text-stone-800">{item.name}</h3>
            <p className="text-[11px] md:text-xs tracking-widest text-stone-500">₹{item.price} INR</p>
          </Link>
        ))}
      </div>
    </div>
  );
}