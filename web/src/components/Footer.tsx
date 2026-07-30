export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400 py-12 mt-auto border-t border-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-white font-serif font-bold text-lg mb-4">Crochet Dwell</h3>
          <p className="text-sm">
            Handcrafted crochet and jewelry created with love in Faisalabad, Pakistan. Every piece tells a story of artistry and care.
          </p>
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm mb-4">Shop</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="/shop?category=Scarves" className="hover:text-white transition-colors">Scarves</a></li>
            <li><a href="/shop?category=Accessories" className="hover:text-white transition-colors">Accessories</a></li>
            <li><a href="/shop?category=Jewelry" className="hover:text-white transition-colors">Jewelry</a></li>
            <li><a href="/shop?category=Bags" className="hover:text-white transition-colors">Bags & Pouches</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm mb-4">Customer Care</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="/contact" className="hover:text-white transition-colors">Contact Us</a></li>
            <li><a href="/about" className="hover:text-white transition-colors">About Us</a></li>
            <li><a href="/contact#shipping" className="hover:text-white transition-colors">Shipping Info</a></li>
            <li><a href="/contact#returns" className="hover:text-white transition-colors">Returns & Exchanges</a></li>
            <li><a href="/contact#faq" className="hover:text-white transition-colors">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm mb-4">About</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="/about#our-story" className="hover:text-white transition-colors">Our Story</a></li>
            <li><a href="/about#sustainability" className="hover:text-white transition-colors">Sustainability</a></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-8 border-t border-gray-900 text-center text-xs">
        <p>© 2026 Crochet Dwell. All rights reserved.</p>
        <p className="mt-1 text-gray-600">Made with ❤️ in Faisalabad, Pakistan 🇵🇰</p>
      </div>
    </footer>
  );
}
