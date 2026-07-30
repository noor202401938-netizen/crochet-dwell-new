import { Sparkles, Heart, Users, MapPin } from 'lucide-react';
import Link from 'next/link';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6 border border-primary/20">
          <Sparkles className="w-4 h-4" /> Every Stitch Tells a Story
        </div>
        <h1 className="text-4xl md:text-6xl font-serif font-bold text-gray-900 mb-6">About Crochet Dwell</h1>
        <p className="text-lg md:text-xl text-gray-600 leading-relaxed font-light">
          Where traditional craftsmanship meets contemporary design, crafted directly in the heart of Faisalabad, Pakistan.
        </p>
      </div>

      {/* Narrative Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-8 border-y border-gray-150">
        <div className="space-y-6">
          <h2 id="our-story" className="text-3xl font-serif font-bold text-gray-900 scroll-mt-24">Our Humble Beginnings</h2>
          <p className="text-gray-700 leading-relaxed">
            Crochet Dwell was founded with a simple goal: to preserve the beautiful art of handmade crochet and beaded jewelry while creating sustainable opportunities for local women artisans in Faisalabad.
          </p>
          <p className="text-gray-700 leading-relaxed">
            In a fast-paced world dominated by industrial factories, we choose to slow down. We believe that there is an irreplaceable magic in objects made by human hands—objects that carry the maker's care, time, and spirit.
          </p>
          <div className="p-4 bg-card rounded-2xl border border-border/50 text-xs italic text-gray-600">
            "When you choose handmade, you're supporting a legacy of artistic heritage passed down through generations."
          </div>
          
          <h2 id="sustainability" className="text-2xl font-serif font-bold text-gray-900 pt-4 border-t border-gray-100 scroll-mt-24">Commitment to Sustainability</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Sustainability is at the core of slow fashion. We focus on zero-waste hand knitting, local sourcing of organic natural fibers, and fair wages for local craftsmen to prevent environmental degradation and support the Faisalabad community.
          </p>
        </div>
        
        {/* Process Image */}
        <div className="w-full aspect-[4/3] max-h-96 bg-card rounded-3xl overflow-hidden border border-border/80 relative shadow-premium transition-smooth hover:scale-[1.01]">
          <img 
            src="/images/hero_crochet_collection.png" 
            alt="Artisans Crafting Process" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Brand Values Grid */}
      <div className="space-y-12">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Our Core Values</h2>
          <p className="text-sm text-gray-500">The pillars that define our daily work and creations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-white border border-gray-150 rounded-2xl shadow-premium">
            <Heart className="w-8 h-8 text-primary mb-4" />
            <h3 className="font-bold text-gray-900 text-lg mb-2">100% Handcrafted</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              We never use mass production machinery. Every stitch on our blankets and bead on our necklaces is placed by hand.
            </p>
          </div>
          <div className="p-6 bg-white border border-gray-150 rounded-2xl shadow-premium">
            <Users className="w-8 h-8 text-primary mb-4" />
            <h3 className="font-bold text-gray-900 text-lg mb-2">Artisan Empowerment</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              We provide fair-wage employment, flexible working hours, and a supportive community environment for our craftsmen.
            </p>
          </div>
          <div className="p-6 bg-white border border-gray-150 rounded-2xl shadow-premium">
            <MapPin className="w-8 h-8 text-primary mb-4" />
            <h3 className="font-bold text-gray-900 text-lg mb-2">Faisalabad Heritage</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Rooted in Pakistan's historic textile capital, we leverage local premium cotton and traditional thread arts.
            </p>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-gray-900 text-white rounded-3xl p-10 text-center space-y-6">
        <h2 className="text-2xl md:text-3xl font-serif font-bold">Experience the Artisan Touch</h2>
        <p className="text-gray-400 max-w-xl mx-auto text-sm">
          Browse our collection of hand-knit home throw blankets, warm beanies, and floral necklaces.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/shop"
            className="px-6 py-3 bg-white text-gray-900 rounded-full font-semibold hover:bg-gray-100 transition-smooth text-sm"
          >
            Shop Collection
          </Link>
          <Link
            href="/contact"
            className="px-6 py-3 border border-white/20 hover:border-white text-white rounded-full font-semibold transition-smooth text-sm"
          >
            Get in Touch
          </Link>
        </div>
      </div>
    </div>
  );
}
