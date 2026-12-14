import CollectionSlider from '@/components/CollectionSlider';
import Navbar from '@/components/Navbar';
import HeroCarousel from '@/components/HeroCarousel';
import { createClient } from 'next-sanity';
import Link from 'next/link';

// 🔌 Connect to your exact Sanity Database
const client = createClient({
  projectId: 'jcbqexxc',
  dataset: 'production',
  apiVersion: '2023-05-03',
  useCdn: false,
});

export const revalidate = 0;
export const dynamic = 'force-dynamic';

export default async function Home() {
  const data = await client.fetch(`{
    "store": *[_type == "storeSettings"] | order(_updatedAt desc)[0]{
      announcementText, // 🔥 Fetching the new dynamic announcement banner text!
      heroBanners[]{
        heroTitle,
        buttonText,
        link,
        "desktopUrl": desktopImage.asset->url,
        "mobileUrl": mobileImage.asset->url,
        linkedCategory->{ title } 
      },
      featuredCollections[]->{
        _id,
        title,
        "products": *[_type == "product" && references(^._id)] | order(_createdAt desc)[0...8]{
          _id,
          name,
          price,
          "slug": slug.current,
          "imageUrl": coalesce(images[0].asset->url, image[0].asset->url, image.asset->url)
        }
      },
      campaignSections[]{
        heroTitle,
        buttonText,
        link,
        "desktopUrl": desktopImage.asset->url,
        "mobileUrl": mobileImage.asset->url,
        linkedCategory->{
          _id,
          title,
          "products": *[_type == "product" && references(^._id)] | order(_createdAt desc)[0...8]{
            _id,
            name,
            price,
            "slug": slug.current,
            "imageUrl": coalesce(images[0].asset->url, image[0].asset->url, image.asset->url)
          }
        }
      }
    }
  }`);

  // 🔥 Fallback text safety check
  const announcementText = data?.store?.announcementText || "Free shipping on all orders over ₹5000 • All Over India Delivery Available";

  // SMART ROUTING for Top Banners: If a category is linked, force the button to go to that exact collection page!
  const topBanners = (data?.store?.heroBanners || []).map((banner: any) => ({
    ...banner,
    link: banner.linkedCategory ? `/collections/${encodeURIComponent(banner.linkedCategory.title)}` : banner.link
  }));

  const featuredCollections = data?.store?.featuredCollections || [];
  const campaignSections = data?.store?.campaignSections || [];

  return (
    <main className="min-h-screen bg-[#FDFCF8] flex flex-col font-sans text-stone-900">
      
      {/* 🔥 UPGRADED DYNAMIC ANNOUNCEMENT BAR */}
      <div className="w-full bg-black text-white text-[8px] md:text-[9px] tracking-[0.2em] uppercase text-center py-2 px-4 transition-all duration-300">
        {announcementText}
      </div>

      <Navbar />
      
      {/* 1. 🎬 DYNAMIC TOP HERO SLIDER */}
      <section className="relative w-full h-[85vh] md:h-screen">
        <HeroCarousel banners={topBanners} />
      </section>

      {/* 2. 🛍️ DYNAMIC COLLECTION SLIDERS */}
      <section className="w-full pt-20 md:pt-32 flex flex-col items-center">
        {featuredCollections.map((collection: any) => (
          <CollectionSlider 
            key={collection._id} 
            title={collection.title} 
            products={collection.products} 
          />
        ))}
      </section>

      {/* 3. 🔥 CAMPAIGN BLOCKS */}
      {campaignSections.map((campaign: any, index: number) => {
        const campaignBanner = {
          ...campaign,
          link: campaign.linkedCategory ? `/collections/${encodeURIComponent(campaign.linkedCategory.title)}` : campaign.link
        };

        return (
          <div key={index} className="w-full flex flex-col mt-4 md:mt-0 mb-12">
            
            <section className="w-full h-[60vh] relative overflow-hidden bg-stone-300">
              <HeroCarousel banners={[campaignBanner]} />
            </section>

            {campaign.linkedCategory && (
              <section className="w-full pt-16 md:pt-24 flex flex-col items-center">
                <p className="text-[9px] tracking-[0.3em] uppercase text-stone-500 mb-2">Shop The Campaign</p>
                
                {campaign.linkedCategory.products?.length === 0 ? (
                  <p className="text-xs tracking-widest uppercase text-stone-400 mt-8">No products added to this campaign yet.</p>
                ) : (
                  <CollectionSlider 
                    title={campaign.linkedCategory.title} 
                    products={campaign.linkedCategory.products} 
                  />
                )}
              </section>
            )}
          </div>
        );
      })}

      {/* 4. ✨ DETAILED GRACE EDITORIAL */}
      <section className="w-full max-w-[800px] mx-auto px-6 md:px-16 py-24 flex flex-col items-center text-center">
        <p className="text-[9px] tracking-[0.3em] uppercase text-stone-500 mb-6">Abaya Edit</p>
        <h2 className="text-4xl md:text-6xl font-serif mb-8 text-stone-900 leading-tight">Detailed Grace.</h2>
        <p className="text-sm md:text-base text-stone-600 leading-relaxed mb-8">
          AVURAA ESSENTIALS bridges the gap between traditional silhouettes and contemporary luxury. Every stitch is placed with intent, designed for the modern woman who finds beauty in the details.
        </p>
        <div className="w-12 h-[1px] bg-stone-300"></div>
      </section>

      {/* 5. 💬 TESTIMONIALS */}
      <section className="w-full px-4 md:px-16 py-16 border-t border-stone-200">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div className="flex flex-col items-center">
            <h4 className="text-[10px] tracking-[0.2em] uppercase font-medium mb-4">Design</h4>
            <p className="text-xs text-stone-500 italic mb-4">"The fabric falls perfectly. It feels like absolute luxury."</p>
            <p className="text-[9px] tracking-widest uppercase text-stone-400">— Fatima A.</p>
          </div>
          <div className="flex flex-col items-center">
            <h4 className="text-[10px] tracking-[0.2em] uppercase font-medium mb-4">Quality</h4>
            <p className="text-xs text-stone-500 italic mb-4">"Unmatched detailing. The modesty meets high fashion effortlessly."</p>
            <p className="text-[9px] tracking-widest uppercase text-stone-400">— Zainab S.</p>
          </div>
          <div className="flex flex-col items-center">
            <h4 className="text-[10px] tracking-[0.2em] uppercase font-medium mb-4">Ethos</h4>
            <p className="text-xs text-stone-500 italic mb-4">"Finally, a brand that understands what modern modesty truly looks like."</p>
            <p className="text-[9px] tracking-widest uppercase text-stone-400">— Aisha R.</p>
          </div>
        </div>
      </section>

      {/* 6. 🖤 PREMIUM FOOTER */}
      <footer className="w-full bg-[#1A1A1A] text-white py-20 px-8 md:px-16">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="flex flex-col">
            <h2 className="text-2xl font-serif tracking-[0.3em] uppercase mb-6">AVURAA</h2>
            <p className="text-[10px] text-stone-400 leading-relaxed max-w-xs">
              Modern modest wear crafted with contemporary elegance. Designed for the everyday elevated.
            </p>
          </div>
          
          <div className="flex flex-col gap-4">
            <h4 className="text-[9px] tracking-[0.3em] uppercase text-stone-500 mb-2">Boutique</h4>
            <Link href="/shop" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">All Products</Link>
            <Link href="/abaya" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">Abayas</Link>
            <Link href="/collections" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">Collections</Link>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="text-[9px] tracking-[0.3em] uppercase text-stone-500 mb-2">Assistance</h4>
            <Link href="/contact" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">Contact Us</Link>
            <Link href="/shipping" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">Shipping & Returns</Link>
            <Link href="/faq" className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-white transition-colors">FAQ</Link>
          </div>

          <div className="flex flex-col">
            <h4 className="text-[9px] tracking-[0.3em] uppercase text-stone-500 mb-6">Newsletter</h4>
            <div className="flex border-b border-stone-600 pb-2">
              <input 
                type="email" 
                placeholder="EMAIL ADDRESS" 
                className="bg-transparent w-full text-[10px] tracking-widest text-white outline-none placeholder:text-stone-600"
              />
              <button className="text-[9px] tracking-[0.2em] uppercase hover:text-stone-400 transition-colors">Submit</button>
            </div>
          </div>
        </div>
        
        <div className="w-full mt-24 pt-8 border-t border-stone-800 text-center flex flex-col items-center">
          <p className="text-[8px] tracking-[0.3em] uppercase text-stone-600">
            © 2026 AVURAA ESSENTIALS. All Rights Reserved.
          </p>
        </div>
      </footer>

    </main>
  );
}