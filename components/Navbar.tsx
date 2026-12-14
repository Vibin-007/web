'use client';

import { SignInButton, UserButton, useUser } from "@clerk/nextjs";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/store/useCart';
import { useRouter } from 'next/navigation';
import { createClient } from 'next-sanity'; // 🔥 ADDED: Sanity client for live search

// Initialize Sanity inside the Navbar to fetch live results
const client = createClient({
  projectId: 'jcbqexxc',
  dataset: 'production',
  apiVersion: '2023-05-03',
  useCdn: false,
});

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openMobileDropdown, setOpenMobileDropdown] = useState<string | null>(null);
  
  // Search States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [liveResults, setLiveResults] = useState<any[]>([]); // Stores the live items
  const [isSearching, setIsSearching] = useState(false); // Shows a loading state while typing
  
  const router = useRouter();
  const cartItems = useCart((state) => state.items);
  const { isSignedIn } = useUser();

  const navItems = [
    { name: 'CLOTHING', sublinks: ['ABAYAS', 'SHRUGS', 'CO-ORD SETS', 'TOPS'] },
    { name: 'HIJABS', sublinks: ['JERSEY', 'CHIFFON'] },
    { name: 'REVIEWS' },
  ];

  const toggleDropdown = (name: string) => {
    setOpenMobileDropdown(openMobileDropdown === name ? null : name);
  };

  // 🔥 THE MAGIC: Listens to you typing and fetches matching products instantly
  useEffect(() => {
    const fetchLiveResults = async () => {
      if (searchQuery.trim().length < 2) {
        setLiveResults([]); // Clear results if query is too short
        return;
      }
      
      setIsSearching(true);
      try {
       // Fetch max 4 matching products and guarantee the image loads
        const data = await client.fetch(
          `*[_type == "product" && (name match $keyword || category match $keyword)][0...4]{
            _id, name, "slug": slug.current, price, "imageUrl": coalesce(images[0].asset->url, image[0].asset->url, image.asset->url)
          }`,
          { keyword: `*${searchQuery}*` }
        );
        setLiveResults(data);
      } catch (error) {
        console.error("Live search failed:", error);
      } finally {
        setIsSearching(false);
      }
    };

    // Debounce: Wait 300ms after you stop typing before hitting the database
    const timeoutId = setTimeout(() => {
      fetchLiveResults();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false); 
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`); 
      setSearchQuery(''); 
      setLiveResults([]);
    }
  };

  // Helper to close search completely
  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setLiveResults([]);
  };

  return (
    <>
      <header className="w-full bg-[#FDFCF8] border-b border-stone-200 sticky top-0 z-40">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
          
          <div className="flex items-center gap-3 w-1/3">
            <button className="md:hidden p-1 -ml-1" onClick={() => setIsMobileMenuOpen(true)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setIsSearchOpen(true)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-stone-800 group-hover:text-black">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <span className="hidden md:block text-xs text-stone-500 tracking-widest uppercase group-hover:text-black">Search</span>
            </div>
          </div>

          <div className="w-1/3 flex justify-center items-center">
            <Link href="/" className="text-xl md:text-2xl font-serif tracking-[0.2em] font-bold text-center leading-tight">
              AVURAA<br/>
              <span className="text-[8px] md:text-[9px] tracking-[0.4em] font-sans font-normal text-stone-500 uppercase block mt-1">
                Essentials
              </span>
            </Link>
          </div>

          <div className="flex items-center justify-end gap-4 w-1/3">
            {!isSignedIn ? (
              <SignInButton mode="modal">
                <button className="text-[10px] tracking-widest uppercase hover:text-stone-500 transition-colors">
                  Account
                </button>
              </SignInButton>
            ) : (
              <UserButton />
            )}

            <Link href="/cart" className="flex items-center gap-2 text-stone-800 hover:text-black relative group">
              <span className="hidden md:block text-xs text-stone-500 tracking-widest uppercase group-hover:text-black">Cart</span>
              <div className="relative">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                {cartItems.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-black text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-medium shadow-md">
                    {cartItems.reduce((total, item) => total + item.quantity, 0)}
                  </span>
                )}
              </div>
            </Link>
          </div>
        </div>

        <div className="hidden md:flex justify-center items-center gap-12 py-4 border-t border-stone-100 relative max-w-[1400px] mx-auto">
          {navItems.map((item) => (
            <div key={item.name} className="group pb-4 -mb-4">
              <Link href={`/${item.name.toLowerCase().replace(/\s+/g, '-')}`} className="text-[10px] tracking-[0.15em] text-stone-600 hover:text-black transition-colors">
                {item.name}
              </Link>
              {item.sublinks && (
                <div className="absolute left-0 top-full w-full bg-[#FDFCF8] shadow-xl border-t border-stone-200 hidden group-hover:flex px-16 py-8 z-50">
                  <div className="flex flex-col gap-3">
                    {item.sublinks.map((sub) => (
                      <Link key={sub} href={`/shop/${sub.toLowerCase().replace(/\s+/g, '-')}`} className="text-[11px] tracking-widest text-stone-500 hover:text-black transition-colors">
                        {sub}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </header>

      {/* FULL SCREEN SEARCH OVERLAY WITH LIVE RESULTS */}
      {isSearchOpen && (
        <div className="fixed inset-0 bg-[#FDFCF8]/95 backdrop-blur-sm z-[100] flex flex-col transition-all overflow-y-auto">
          <div className="flex justify-between items-center p-6 border-b border-stone-200 shrink-0">
            <h2 className="text-xs font-serif tracking-widest uppercase">Search Store</h2>
            <button onClick={closeSearch} className="text-stone-500 hover:text-black">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          
          <div className="flex-1 flex flex-col items-center pt-20 px-4">
            <form onSubmit={handleSearch} className="w-full max-w-2xl relative">
              <input
                autoFocus
                type="text"
                placeholder="Search for Abayas, Hijabs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xl md:text-3xl font-serif border-b-2 border-stone-300 py-4 outline-none placeholder:text-stone-300 focus:border-black transition-colors bg-transparent text-center"
              />
            </form>

            {/* LIVE GOOGLE-STYLE DROPDOWN AREA */}
            <div className="w-full max-w-2xl mt-8 min-h-[250px]">
              {searchQuery.trim().length >= 2 ? (
                isSearching ? (
                  <p className="text-[10px] tracking-widest text-stone-400 text-center uppercase animate-pulse">Searching...</p>
                ) : liveResults.length > 0 ? (
                  <div className="flex flex-col gap-2 w-full max-w-lg mx-auto">
                    <p className="text-[9px] tracking-widest text-stone-400 border-b border-stone-200 pb-2 uppercase mb-2">Products</p>
                    
                    {liveResults.map((product) => (
                      <Link 
                        key={product._id} 
                        href={`/product/${product.slug}`}
                        onClick={closeSearch}
                        className="flex items-center gap-4 hover:bg-stone-100 p-2 transition-colors rounded-sm group"
                      >
                        <div className="w-12 h-16 bg-stone-200 shrink-0 overflow-hidden">
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] tracking-widest uppercase font-medium">{product.name}</span>
                          <span className="text-[10px] text-stone-500 tracking-widest">₹{product.price} INR</span>
                        </div>
                      </Link>
                    ))}

                    <button 
                      onClick={handleSearch}
                      className="text-[9px] tracking-widest uppercase text-stone-500 hover:text-black mt-4 py-3 border border-stone-200 hover:border-black transition-colors w-full"
                    >
                      View all results for "{searchQuery}"
                    </button>
                  </div>
                ) : (
                  <p className="text-[10px] tracking-widest text-stone-400 text-center uppercase">No products found</p>
                )
              ) : (
                <p className="text-[9px] tracking-widest text-stone-400 mt-2 uppercase text-center">Press enter to search</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE MENU */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      <div className={`fixed top-0 left-0 h-full w-[85vw] max-w-[400px] bg-[#FDFCF8] z-50 shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex justify-between items-center p-4 border-b border-stone-200">
          <button onClick={() => setIsMobileMenuOpen(false)} className="p-2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          {navItems.map((item) => (
            <div key={item.name} className="border-b border-stone-100">
              <div 
                className="flex justify-between items-center px-6 py-4 cursor-pointer"
                onClick={() => item.sublinks ? toggleDropdown(item.name) : setIsMobileMenuOpen(false)}
              >
                <Link href={`/${item.name.toLowerCase().replace(/\s+/g, '-')}`} className="text-xs tracking-[0.15em] text-stone-800">
                  {item.name}
                </Link>
                {item.sublinks && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`transform transition-transform ${openMobileDropdown === item.name ? 'rotate-90' : ''}`}>
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                )}
              </div>
              {item.sublinks && openMobileDropdown === item.name && (
                <div className="bg-stone-50 px-6 py-2 pb-4 flex flex-col gap-4">
                  {item.sublinks.map((sub) => (
                    <Link key={sub} href={`/shop/${sub.toLowerCase().replace(/\s+/g, '-')}`} className="text-[11px] tracking-widest text-stone-500" onClick={() => setIsMobileMenuOpen(false)}>
                      {sub}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}