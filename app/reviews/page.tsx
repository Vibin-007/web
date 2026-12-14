'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function ReviewsPage() {
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [formData, setFormData] = useState({ author: '', title: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Existing Dummy Reviews (until you approve real ones!)
  const reviews = [
    {
      id: 1, productName: "The Noor Velvet Abaya", rating: 5, date: "06/15/26", author: "Fatima A.",
      verified: true, title: "Perfect addition to my wardrobe",
      text: "The fabric falls perfectly. It feels like absolute luxury. I've bought abayas from luxury brands in Dubai, and AVURAA's quality easily matches them. Highly recommended!"
    },
    {
      id: 2, productName: "Crepe Button Down Top - Green", rating: 4, date: "06/10/26", author: "Zainab S.",
      verified: true, title: "Beautiful color, slightly long",
      text: "Please restock this in other colors! The quality is amazing, though the sleeves were a tiny bit long for me."
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Send the review to the secret backend API we built
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, rating })
      });
      
      if (res.ok) {
        setSubmitted(true);
        setTimeout(() => { setIsFormOpen(false); setSubmitted(false); }, 3000);
      }
    } catch (error) {
      console.error("Failed to submit", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (count: number) => (
    <div className="flex gap-[2px]">
      {[...Array(5)].map((_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i < count ? "#000000" : "#E5E5E5"} className="text-black">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#FDFCF8] flex flex-col font-sans text-stone-900 relative">
      <div className="w-full bg-black text-white text-[8px] md:text-[9px] tracking-[0.2em] uppercase text-center py-2">
        Free shipping on all orders over ₹5000 • Worldwide Delivery Available
      </div>
      
      <Navbar />

      <div className="w-full max-w-[800px] mx-auto px-4 md:px-8 py-12 md:py-20 flex flex-col">
        <div className="flex flex-col items-center text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-serif tracking-widest uppercase mb-4">Real Words</h1>
        </div>

        <div className="flex flex-col items-center w-full mb-12 border-b border-stone-200 pb-12">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 w-full mb-8">
            <div className="flex flex-col items-center text-center">
              {renderStars(5)}
              <p className="text-sm font-medium mt-2">4.92 out of 5</p>
              <p className="text-[10px] tracking-widest uppercase text-stone-500 mt-1">Based on 1,284 reviews</p>
            </div>
          </div>

          <button 
            onClick={() => setIsFormOpen(true)}
            className="w-full max-w-[300px] border border-black bg-black text-white py-4 text-[10px] tracking-[0.2em] uppercase font-medium hover:bg-stone-900 transition-colors"
          >
            Write a Store Review
          </button>
        </div>

        {/* REVIEWS FEED */}
        <div className="flex flex-col w-full">
          {reviews.map((review) => (
            <div key={review.id} className="flex flex-col py-8 border-b border-stone-200 last:border-0">
              <div className="flex justify-between items-center mb-4">
                {renderStars(review.rating)}
                <span className="text-[9px] text-stone-400 tracking-widest uppercase">{review.date}</span>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-stone-200 rounded-full flex items-center justify-center text-[10px] font-medium tracking-widest text-stone-600">
                  {review.author.charAt(0)}
                </div>
                <div className="flex flex-col items-start gap-1">
                  <span className="text-xs tracking-widest uppercase font-medium">{review.author}</span>
                  {review.verified && <span className="bg-black text-white text-[8px] px-2 py-0.5 tracking-widest uppercase">Verified</span>}
                </div>
              </div>
              <h4 className="text-sm font-medium mb-2">{review.title}</h4>
              <p className="text-sm text-stone-600 leading-relaxed">{review.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* POPUP REVIEW FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#FDFCF8] w-full max-w-[500px] p-8 md:p-10 relative shadow-2xl">
            <button onClick={() => setIsFormOpen(false)} className="absolute top-4 right-4 text-stone-400 hover:text-black">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
            
            {submitted ? (
              <div className="text-center py-12">
                <h3 className="text-xl font-serif mb-2">Thank you!</h3>
                <p className="text-xs text-stone-500 uppercase tracking-widest">Your review has been submitted for approval.</p>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-serif tracking-widest uppercase mb-8 text-center">Share Your Experience</h3>
                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                  <div className="flex flex-col items-center gap-2 mb-2">
                    <p className="text-[10px] uppercase tracking-widest text-stone-500">Rate your experience</p>
                    <div className="flex gap-2 cursor-pointer">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg key={star} onClick={() => setRating(star)} width="24" height="24" viewBox="0 0 24 24" fill={star <= rating ? "#000000" : "#E5E5E5"} className="transition-colors hover:scale-110">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                      ))}
                    </div>
                  </div>
                  
                  <input required type="text" placeholder="Your Name" value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="border border-stone-300 p-3 text-xs bg-transparent outline-none focus:border-black" />
                  <input required type="text" placeholder="Review Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="border border-stone-300 p-3 text-xs bg-transparent outline-none focus:border-black" />
                  <textarea required placeholder="Tell us what you think..." rows={4} value={formData.text} onChange={e => setFormData({...formData, text: e.target.value})} className="border border-stone-300 p-3 text-xs bg-transparent outline-none focus:border-black resize-none" />
                  
                  <button disabled={isSubmitting} type="submit" className="w-full bg-black text-white py-4 text-[10px] tracking-[0.2em] uppercase font-medium mt-4 hover:bg-stone-800 disabled:opacity-50 transition-all">
                    {isSubmitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}