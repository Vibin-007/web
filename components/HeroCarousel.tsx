'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export default function HeroCarousel({ banners }: { banners: any[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-play the slider every 5 seconds
  useEffect(() => {
    if (!banners || banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [banners]);

  if (!banners || banners.length === 0) return null;

  return (
    // 🔥 FIX: Changed min-h-[85vh] to h-full so it adapts to whatever section it sits inside!
    <div className="relative w-full h-full flex items-center justify-center bg-stone-300 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full"
        >
          {/* DESKTOP IMAGE */}
          <div className="hidden md:block absolute inset-0">
            <img 
              src={banners[currentIndex].desktopUrl || '/hero.jpg'} 
              alt={banners[currentIndex].heroTitle || 'Hero Banner'} 
              className="w-full h-full object-cover object-center" 
            />
          </div>

          {/* MOBILE IMAGE */}
          <div className="block md:hidden absolute inset-0">
            <img 
              src={banners[currentIndex].mobileUrl || banners[currentIndex].desktopUrl || '/hero.jpg'} 
              alt={banners[currentIndex].heroTitle || 'Hero Banner'} 
              className="w-full h-full object-cover object-center" 
            />
          </div>
          
          <div className="absolute inset-0 bg-black/25 z-10"></div>
          
          {/* Typography & Button Box */}
          <div className="relative z-20 flex flex-col items-center justify-center text-white text-center w-full h-full px-4">
            <h1 className="text-6xl md:text-[9rem] font-serif tracking-[0.15em] mb-6 md:mb-10 drop-shadow-2xl uppercase w-full max-w-[1400px] leading-tight">
              {banners[currentIndex].heroTitle}
            </h1>
            
            {/* The Button! */}
            {/* 🔥 FIX: Changed href to use the dynamic link from Sanity! */}
            <Link 
              href={banners[currentIndex].link || "/shop"} 
              className="bg-white text-black px-8 py-3 md:px-12 md:py-4 text-[10px] md:text-xs tracking-[0.3em] uppercase hover:bg-stone-100 transition-colors font-medium shadow-2xl"
            >
              {banners[currentIndex].buttonText || "EXPLORE COLLECTION"}
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Dots */}
      <div className="absolute bottom-6 md:bottom-10 z-30 flex gap-4">
        {banners.map((_, index) => (
          <button 
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-2 h-2 rounded-full transition-all duration-500 ${index === currentIndex ? 'bg-white scale-150' : 'bg-white/40 hover:bg-white/70'}`}
          />
        ))}
      </div>
    </div>
  );
}