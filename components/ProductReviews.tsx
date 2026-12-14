'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from 'next-sanity';

const client = createClient({
  projectId: 'jcbqexxc',
  dataset: 'production',
  apiVersion: '2023-05-03',
  useCdn: false,
});

export default function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [formData, setFormData] = useState({ author: '', title: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!productId) return;
    const fetchReviews = async () => {
      const data = await client.fetch(
        `*[_type == "review" && approved == true && product._ref == $productId] | order(_createdAt desc){
          _id, author, rating, title, text, isVerified, "date": _createdAt
        }`,
        { productId }
      );
      setReviews(data);
    };
    fetchReviews();
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, rating, productId })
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

  // UI Helper: Renders the golden stars
  const renderStars = (count: number) => (
    <div className="flex gap-1">
      {[...Array(5)].map((_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill={i < count ? "#EAB308" : "#E5E5E5"} className={i < count ? "text-yellow-500" : "text-stone-200"}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  );

  // Math for the distribution chart
  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(2) : "5.00";
  
  const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    if (ratingCounts[r.rating as keyof typeof ratingCounts] !== undefined) {
      ratingCounts[r.rating as keyof typeof ratingCounts]++;
    }
  });

  return (
    <div className="w-full border-t border-stone-200 mt-16 pt-16">
      
      {/* SUMMARY DASHBOARD */}
      <div className="flex flex-col items-center max-w-md mx-auto mb-16">
        <h2 className="text-3xl font-serif mb-4 text-center">Customer Reviews</h2>
        
        <div className="flex items-center gap-3 mb-2">
          {renderStars(Math.round(Number(averageRating)))}
          <span className="text-sm text-stone-600">{averageRating} out of 5</span>
        </div>
        <p className="text-sm text-stone-500 mb-8">Based on {totalReviews} reviews</p>

        {/* DISTRIBUTION BARS */}
        <div className="w-full flex flex-col gap-3 mb-8">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = ratingCounts[star as keyof typeof ratingCounts];
            const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-4 w-full">
                <div className="flex gap-1 shrink-0">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} width="12" height="12" viewBox="0 0 24 24" fill={i < star ? "#EAB308" : "none"} stroke={i < star ? "#EAB308" : "#D6D3D1"} strokeWidth="2">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  ))}
                </div>
                <div className="flex-1 h-3 bg-stone-100 rounded-sm overflow-hidden">
                  <div className="h-full bg-black transition-all duration-500" style={{ width: `${percentage}%` }} />
                </div>
                <span className="text-xs text-stone-600 w-4">{count}</span>
              </div>
            );
          })}
        </div>

        <button 
          onClick={() => setIsFormOpen(true)}
          className="w-full bg-black text-white py-4 text-sm font-medium hover:bg-stone-800 transition-colors"
        >
          Write a review
        </button>
      </div>

      <div className="flex justify-between items-center border-b border-stone-200 pb-4 mb-8">
        <span className="text-sm text-stone-800">Most Recent <span className="text-xs">▼</span></span>
      </div>

      {/* INDIVIDUAL REVIEWS */}
      <div className="flex flex-col gap-10">
        {reviews.length === 0 ? (
          <p className="text-sm text-stone-500 text-center py-4">Be the first to review this product.</p>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="flex flex-col border-b border-stone-100 pb-10">
              <div className="flex justify-between items-start mb-4">
                {renderStars(review.rating)}
                <span className="text-xs text-stone-400">
                  {new Date(review.date).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })}
                </span>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-stone-100 rounded flex items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-stone-600"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <span className="text-sm text-stone-800 font-medium">{review.author}</span>
              </div>
              <h4 className="text-sm font-semibold mb-2 text-stone-900">{review.title}</h4>
              <p className="text-sm text-stone-600 leading-relaxed">{review.text}</p>
            </div>
          ))
        )}
      </div>

      {/* WRITE REVIEW MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-[500px] p-8 relative shadow-2xl rounded-sm">
            <button onClick={() => setIsFormOpen(false)} className="absolute top-4 right-4 text-stone-400 hover:text-black">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
            
            {submitted ? (
              <div className="text-center py-12">
                <h3 className="text-xl font-serif mb-2">Thank you!</h3>
                <p className="text-sm text-stone-500">Your review has been submitted for approval.</p>
              </div>
            ) : (
              <>
                <h3 className="text-2xl font-serif mb-6 text-center">Write a review</h3>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="flex flex-col items-center gap-2 mb-2">
                    <div className="flex gap-2 cursor-pointer">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg key={star} onClick={() => setRating(star)} width="28" height="28" viewBox="0 0 24 24" fill={star <= rating ? "#EAB308" : "#E5E5E5"} className="transition-transform hover:scale-110 cursor-pointer">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                      ))}
                    </div>
                  </div>
                  <input required type="text" placeholder="Name" value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="border border-stone-200 p-3 text-sm outline-none focus:border-black" />
                  <input required type="text" placeholder="Review Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="border border-stone-200 p-3 text-sm outline-none focus:border-black" />
                  <textarea required placeholder="Your Review" rows={4} value={formData.text} onChange={e => setFormData({...formData, text: e.target.value})} className="border border-stone-200 p-3 text-sm outline-none focus:border-black resize-none" />
                  <button disabled={isSubmitting} type="submit" className="w-full bg-black text-white py-4 text-sm font-medium mt-2 hover:bg-stone-800 disabled:opacity-50 transition-all">
                    {isSubmitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}