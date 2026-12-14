'use client';

import { useState, useEffect } from 'react';
import { PortableText } from '@portabletext/react';
import Link from 'next/link';
import { useCart } from '@/store/useCart';

export default function ProductClient({ product }: { product: any }) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<string>('');
  
  // Cart States
  const cart = useCart();
  const [showError, setShowError] = useState(false);
  const [addedText, setAddedText] = useState("Add to Cart");

  // Combine cover image with gallery images
  const allImages = [product?.imageUrl, ...(product?.galleryUrls || [])].filter(Boolean);

  useEffect(() => {
    if (allImages.length > 0) setActiveImage(allImages[0]);
  }, [product]);

  const handleAddToCart = () => {
    if (product.availableSizes?.length > 0 && !selectedSize) {
      setShowError(true);
      return;
    }
    
    setShowError(false);
    cart.addItem({
      _id: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      size: selectedSize || 'One Size',
      quantity: quantity
    });

    setAddedText("Added to Bag!");
    setTimeout(() => setAddedText("Add to Cart"), 2000);
  };

  if (!product) return <div>Product not found</div>;

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8 py-12 md:py-24">
      
      {/* TOP SECTION: Product Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 mb-24">
        
        {/* LEFT: Image Gallery */}
        <div className="w-full flex flex-col gap-4">
          <div className="w-full aspect-[3/4] bg-stone-100 relative overflow-hidden transition-all duration-500">
            <img 
              src={activeImage || '/hero.jpg'} 
              alt={product.name} 
              className="w-full h-full object-cover object-center"
            />
          </div>
          {allImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {allImages.map((img: string, idx: number) => (
                <button 
                  key={idx} 
                  onClick={() => setActiveImage(img)}
                  className={`w-20 md:w-24 aspect-[3/4] flex-shrink-0 border-2 transition-all ${activeImage === img ? 'border-black' : 'border-transparent opacity-60 hover:opacity-100'}`}
                >
                  <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Product Info & Actions */}
        <div className="flex flex-col items-start justify-center">
          
          <h1 className="text-3xl md:text-5xl font-serif text-stone-900 mb-4">{product.name}</h1>
          <p className="text-lg md:text-xl text-stone-600 mb-2">₹{product.price?.toLocaleString('en-IN')} INR</p>
          <p className="text-[10px] tracking-widest text-stone-500 uppercase mb-8">By AVURAA Essentials</p>

          {/* Size Selector */}
          {product.availableSizes && product.availableSizes.length > 0 && (
            <div className="w-full mb-8">
              <div className="flex justify-between items-end mb-3">
                <p className="text-xs text-stone-900">Size</p>
                {showError && <p className="text-[10px] text-red-500 tracking-widest uppercase animate-pulse">Please select a size</p>}
              </div>
              <div className="flex flex-wrap gap-3">
                {product.availableSizes.map((size: string) => (
                  <button
                    key={size}
                    onClick={() => {
                      setSelectedSize(size);
                      setShowError(false);
                    }}
                    className={`px-4 py-3 text-[10px] tracking-widest uppercase border transition-colors ${
                      selectedSize === size ? 'border-black bg-black text-white' : 'border-stone-300 text-stone-600 hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="w-full mb-8">
            <p className="text-xs text-stone-900 mb-3">Quantity</p>
            <div className="flex items-center border border-stone-300 w-32">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center text-stone-500 hover:text-black transition-colors">−</button>
              <div className="flex-1 flex items-center justify-center text-xs font-medium">{quantity}</div>
              <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 flex items-center justify-center text-stone-500 hover:text-black transition-colors">+</button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full flex flex-col gap-3 mb-12">
            <button 
              onClick={handleAddToCart}
              className={`w-full border border-black py-4 text-[10px] tracking-[0.2em] uppercase font-medium transition-colors ${addedText === "Added to Bag!" ? 'bg-green-600 text-white border-green-600' : 'bg-transparent text-black hover:bg-stone-50'}`}
            >
              {addedText}
            </button>
            <button className="w-full border border-black bg-black text-white py-4 text-[10px] tracking-[0.2em] uppercase font-medium hover:bg-stone-900 transition-colors">
              Buy It Now
            </button>
          </div>

          {/* Rich Text Details */}
          {product.details && (
            <div className="w-full prose prose-sm prose-stone mb-12 text-stone-600 text-sm leading-relaxed">
              <PortableText value={product.details} />
            </div>
          )}

          {/* Dynamic Dark Mode Size Chart */}
          {product.sizeChart && product.sizeChart.length > 0 && (
            <div className="w-full bg-[#1C1C1C] text-white p-6 md:p-8 rounded-xl shadow-2xl">
              <div className="flex justify-between items-end mb-8 border-b border-stone-700 pb-4">
                <h3 className="text-3xl font-sans font-semibold tracking-tight">Size Chart</h3>
                <p className="text-[9px] tracking-widest uppercase text-stone-400 border border-stone-600 px-3 py-1 rounded-full">{product.name}</p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-center text-[10px] md:text-xs tracking-widest uppercase">
                  <thead>
                    <tr className="text-stone-400 border-b border-stone-700">
                      <th className="pb-4 font-medium">Size</th>
                      <th className="pb-4 font-medium">Shoulder</th>
                      <th className="pb-4 font-medium">Chest</th>
                      <th className="pb-4 font-medium">Length</th>
                      <th className="pb-4 font-medium">Sleeve</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.sizeChart.map((row: any, i: number) => (
                      <tr key={i} className="border-b border-stone-800 last:border-0 hover:bg-stone-800/50 transition-colors">
                        <td className="py-4 font-bold text-white border border-stone-600 rounded-full w-12 h-8 inline-flex items-center justify-center mt-2">{row.size}</td>
                        <td className="py-4 text-stone-300">{row.shoulder}</td>
                        <td className="py-4 text-stone-300">{row.chest}</td>
                        <td className="py-4 text-stone-300">{row.length}</td>
                        <td className="py-4 text-stone-300">{row.sleeve}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM SECTION: You May Also Like */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <div className="w-full border-t border-stone-200 pt-16 md:pt-24 flex flex-col items-center">
          <h2 className="text-3xl md:text-4xl font-serif tracking-widest uppercase mb-12 text-center">
            You May Also Like
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-x-3 md:gap-x-8 gap-y-12 md:gap-y-16 w-full max-w-[1400px]">
            {product.relatedProducts.map((item: any) => (
              <Link href={`/product/${item.slug}`} key={item._id} className="flex flex-col items-center text-center group cursor-pointer">
                <div className="w-full aspect-[3/4] bg-stone-200 relative mb-4 md:mb-6 overflow-hidden">
                  <img src={item.imageUrl || "/hero.jpg"} alt={item.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700" />
                </div>
                <h3 className="text-[9px] md:text-[10px] tracking-[0.2em] uppercase font-medium mb-1 md:mb-2 px-1 line-clamp-1">{item.name}</h3>
                <p className="text-[10px] md:text-[11px] text-stone-500 mb-3 md:mb-4">₹{item.price?.toLocaleString('en-IN')}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}