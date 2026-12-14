'use client';

import React, { useEffect, useState, use, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from 'next-sanity';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProductReviews from '@/components/ProductReviews';
import { useCart } from '@/store/useCart';

const client = createClient({
  projectId: 'jcbqexxc',
  dataset: 'production',
  apiVersion: '2023-05-03',
  useCdn: false,
});

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const router = useRouter();
  const addItem = useCart((state) => state.addItem);
  
  // 🔥 Added a reference to control the slider scrolling
  const sliderRef = useRef<HTMLDivElement>(null);
  
  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchData = async () => {
      const productData = await client.fetch(
        `*[_type == "product" && slug.current == $slug][0]{
          _id, name, price, description, collection, "imageUrl": coalesce(images[0].asset->url, image[0].asset->url, image.asset->url)
        }`,
        { slug: slug }
      );
      
      setProduct(productData);

      if (productData) {
        let relatedData = await client.fetch(
          `*[_type == "product" && collection == $collectionName && _id != $id][0...8]{
            _id, name, "slug": slug.current, price, "imageUrl": coalesce(images[0].asset->url, image[0].asset->url, image.asset->url)
          }`,
          { id: productData._id, collectionName: productData.collection || "unknown" }
        );

        if (relatedData.length === 0) {
          relatedData = await client.fetch(
            `*[_type == "product" && _id != $id][0...8]{
              _id, name, "slug": slug.current, price, "imageUrl": coalesce(images[0].asset->url, image[0].asset->url, image.asset->url)
            }`,
            { id: productData._id }
          );
        }
        setRelatedProducts(relatedData);
      }
      setLoading(false);
    };
    fetchData();
  }, [slug]);

  const increaseQuantity = () => setQuantity(prev => prev + 1);
  const decreaseQuantity = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  const handleBuyItNow = () => {
    addItem({ ...product, quantity });
    router.push('/cart');
  };

  // 🔥 Functions to slide left and right when the brackets are clicked
  const slideLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const slideRight = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FDFCF8] flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-xs tracking-widest uppercase text-stone-400">Loading Product...</div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-[#FDFCF8] flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-xs tracking-widest uppercase text-stone-400">Product not found.</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFCF8] flex flex-col font-sans text-stone-900">
      <div className="w-full bg-black text-white text-[8px] md:text-[9px] tracking-[0.2em] uppercase text-center py-2">
        Free shipping on all orders over ₹5000 • Worldwide Delivery Available
      </div>
      
      <Navbar />

      <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8 py-12 md:py-20">
        
        <div className="flex flex-col md:flex-row gap-10 md:gap-16 lg:gap-24 mb-24">
          <div className="w-full md:w-1/2">
            <div className="aspect-[3/4] bg-stone-100 overflow-hidden relative">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-stone-300">No Image</div>
              )}
            </div>
          </div>

          <div className="w-full md:w-1/2 flex flex-col pt-4 md:pt-10">
            <h1 className="text-3xl md:text-5xl font-serif uppercase tracking-widest text-stone-900 mb-4">{product.name}</h1>
            <div className="flex flex-col gap-1 mb-10">
              <span className="text-lg text-stone-700">₹{product.price} INR</span>
              <span className="text-[10px] tracking-widest uppercase text-stone-500">BY AVURAA ESSENTIALS</span>
            </div>

            <div className="flex flex-col gap-3 mb-8">
              <span className="text-xs tracking-widest uppercase text-stone-600">Quantity</span>
              <div className="flex items-center border border-stone-300 w-fit">
                <button onClick={decreaseQuantity} className="px-4 py-3 text-stone-500 hover:text-black hover:bg-stone-50 transition-colors">−</button>
                <span className="px-4 py-3 text-xs w-12 text-center">{quantity}</span>
                <button onClick={increaseQuantity} className="px-4 py-3 text-stone-500 hover:text-black hover:bg-stone-50 transition-colors">+</button>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <button onClick={() => addItem({ ...product, quantity })} className="w-full border border-black bg-transparent text-black py-4 text-[10px] tracking-widest uppercase font-medium hover:bg-stone-50 transition-colors">
                Add to Cart
              </button>
              <button onClick={handleBuyItNow} className="w-full bg-[#0f172a] text-white py-4 text-[10px] tracking-widest uppercase font-medium hover:bg-black transition-colors">
                Buy It Now
              </button>
            </div>

            <div className="mt-12 pt-8 border-t border-stone-200">
              <p className="text-sm text-stone-600 leading-relaxed">{product.description || "Experience premium quality and elegant design with our latest collection."}</p>
            </div>
          </div>
        </div>

        <ProductReviews productId={product._id} />

        {/* 🔥 THE NEW HORIZONTAL SLIDER WITH < > ARROWS & VIEW ALL */}
        {relatedProducts.length > 0 && (
          <div className="mt-24 pt-16 border-t border-stone-200 flex flex-col w-full">
            
            <div className="flex flex-col items-center mb-10">
              {/* Brackets and Title */}
              <div className="flex items-center gap-4 md:gap-8 mb-3">
                <button onClick={slideLeft} className="text-2xl md:text-3xl font-light text-stone-400 hover:text-black transition-colors">
                  &lt;
                </button>
                <h2 className="text-2xl md:text-3xl font-serif uppercase text-center tracking-widest">
                  {product.collection ? product.collection : "You May Also Like"}
                </h2>
                <button onClick={slideRight} className="text-2xl md:text-3xl font-light text-stone-400 hover:text-black transition-colors">
                  &gt;
                </button>
              </div>

              {/* View All Button */}
              {product.collection && (
                <Link 
                  href={`/collections/${encodeURIComponent(product.collection)}`} 
                  className="text-[10px] tracking-widest uppercase text-stone-500 border-b border-stone-300 pb-0.5 hover:text-black hover:border-black transition-colors"
                >
                  View All
                </Link>
              )}
            </div>

            {/* The Horizontal Swipe Slider */}
            <div 
              ref={sliderRef}
              className="flex overflow-x-auto gap-4 md:gap-6 w-full snap-x snap-mandatory scroll-smooth pb-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            >
              {relatedProducts.map((item) => (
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
        )}

      </div>
    </main>
  );
}