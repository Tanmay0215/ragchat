"use client";

import { useState } from "react";
import Script from "next/script";
import Link from "next/link";
import {
  MapPin,
  Coffee,
  Wifi,
  Star,
  Building2,
  Search,
  Users,
  CheckCircle2,
  ArrowRight,
  Phone,
  Clock,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  Menu,
  X
} from "lucide-react";

// Mock Coworking Spaces data matching CoFynd layout
const mockSpaces = [
  {
    id: 1,
    name: "WeWork Forum",
    location: "DLF Cyber City, Gurugram",
    city: "Gurugram",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600",
    rating: 4.9,
    reviews: 184,
    price: "₹ 28,000",
    priceUnit: "month",
    type: "Coworking Space",
    amenities: ["High-speed Wi-Fi", "Fresh Coffee", "Meeting Rooms", "24/7 Access"],
    popular: true
  },
  {
    id: 2,
    name: "Stanza Living Dunkirk House",
    location: "sector 48, Gurgaon",
    city: "Gurugram",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=600",
    rating: 4.8,
    reviews: 120,
    price: "₹ 11,799",
    priceUnit: "month",
    type: "Coliving Space",
    amenities: ["High-speed Wi-Fi", "Homely Meals", "Recreation Zone", "Power Backup"],
    popular: true
  },
  {
    id: 3,
    name: "Awfis - Connaught Place",
    location: "Outer Circle, Connaught Place, New Delhi",
    city: "Delhi",
    image: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=600",
    rating: 4.7,
    reviews: 95,
    price: "₹ 8,500",
    priceUnit: "month",
    type: "Shared Office",
    amenities: ["High-speed Wi-Fi", "Tea & Coffee", "Printing Stations", "Lounge Area"],
    popular: false
  },
  {
    id: 4,
    name: "91springboard - Sector 62",
    location: "Block B, Sector 62, Noida",
    city: "Noida",
    image: "https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&q=80&w=600",
    rating: 4.8,
    reviews: 142,
    price: "₹ 6,800",
    priceUnit: "month",
    type: "Coworking Space",
    amenities: ["Wi-Fi", "Cafeteria", "Meeting Rooms", "Open Terrace"],
    popular: false
  },
  {
    id: 5,
    name: "The Executive Centre - Bandra Kurla Complex",
    location: "BKC, Bandra East, Mumbai",
    city: "Mumbai",
    image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=80&w=600",
    rating: 4.9,
    reviews: 74,
    price: "₹ 15,000",
    priceUnit: "month",
    type: "Premium Office",
    amenities: ["Secured Network", "Barista Coffee", "Video Conferencing", "Premium Lounge"],
    popular: true
  },
  {
    id: 6,
    name: "Spaces - Naylor Road",
    location: "Naylor Road, Koregaon Park, Pune",
    city: "Pune",
    image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=600",
    rating: 4.6,
    reviews: 58,
    price: "₹ 8,900",
    priceUnit: "month",
    type: "Coworking Space",
    amenities: ["High-speed Wi-Fi", "Gourmet Coffee", "Outdoor Patio", "Parking"],
    popular: false
  }
];

export default function CoFyndDemo() {
  const [activeCategory, setActiveCategory] = useState("coworking");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && phone && email) {
      setInquirySubmitted(true);
      setTimeout(() => {
        setInquirySubmitted(false);
        setName("");
        setPhone("");
        setEmail("");
      }, 4000);
    }
  };

  const filteredSpaces = mockSpaces.filter(space => {
    const matchesSearch = space.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          space.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = selectedCity === "All" || space.city === selectedCity;
    return matchesSearch && matchesCity;
  });

  return (
    <div className="min-h-screen bg-[#FCFCFD] text-[#1E293B] font-sans selection:bg-[#0073FF] selection:text-white">
      
      {/* ── NAV HEADER (Matching Screenshot logo & layout) ─────────────────── */}
      <header className="w-full bg-white border-b border-slate-100 shadow-sm relative z-40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between">
          
          {/* Logo Section */}
          <div className="flex items-center gap-3">
            <Link href="/demos/cofynd" className="flex items-center gap-2 select-none">
              <div className="flex items-center relative h-9 w-9 shrink-0">
                <div className="absolute left-0 w-[16px] h-8 rounded-l-full bg-[#FFC80D]"></div>
                <div className="absolute right-0 w-[16px] h-8 rounded-r-full bg-[#FFC80D]"></div>
                <div className="absolute left-1/2 top-0 w-[2px] h-9 bg-slate-900 -translate-x-1/2"></div>
              </div>
              <span className="text-2xl sm:text-3xl font-extrabold tracking-widest text-[#111111] font-sans">COFYND</span>
            </Link>
          </div>

          {/* Contact Info Pill (Middle Section of Header) */}
          <div className="hidden lg:flex items-center gap-3 border border-[#C0D5FC] bg-[#F4F8FF] rounded-lg px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1E293B]">
            <a href="tel:9355279999" className="flex items-center gap-1.5 hover:text-[#0073FF] transition-colors">
              <Phone size={14} className="text-[#0073FF]" />
              <span className="font-bold">9355 27 9999</span>
            </a>
            <span className="text-[#C2D7FC]">|</span>
            <a href="mailto:hello@cofynd.com" className="flex items-center gap-1.5 hover:text-[#0073FF] transition-colors">
              <span className="text-[#0073FF] text-base leading-none">✉</span>
              <span className="font-bold">hello@cofynd.com</span>
            </a>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden xl:flex items-center gap-6 font-bold text-sm text-[#2D3748]">
            <div className="flex items-center gap-1 cursor-pointer hover:text-[#0073FF] transition-colors">
              <span>Coworking</span> <ChevronDown size={14} className="text-[#0073FF]" />
            </div>
            <div className="flex items-center gap-1 cursor-pointer hover:text-[#0073FF] transition-colors">
              <span>Coliving</span> <ChevronDown size={14} className="text-[#0073FF]" />
            </div>
            <div className="flex items-center gap-1 cursor-pointer hover:text-[#0073FF] transition-colors">
              <span>Virtual Office</span> <ChevronDown size={14} className="text-[#0073FF]" />
            </div>
            <div className="flex items-center gap-1 cursor-pointer hover:text-[#0073FF] transition-colors">
              <span>Business Plans</span> <ChevronDown size={14} className="text-[#0073FF]" />
            </div>
          </nav>

          {/* Contact Us button (Solid Blue) */}
          <div className="hidden lg:flex items-center gap-4">
            <a
              href="#inquire"
              className="px-6 py-3 rounded-lg bg-[#0073FF] text-white hover:bg-[#005BE0] transition-all font-bold text-sm shadow-lg shadow-blue-500/10 active:scale-95"
            >
              Contact Us
            </a>
          </div>

          {/* Mobile menu button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-50 border border-slate-200"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute top-[100%] left-0 w-full bg-white border-b border-slate-200 shadow-xl py-6 px-6 space-y-4 animate-in slide-in-from-top duration-300 z-50 flex flex-col">
            <span className="font-bold text-[#0073FF] py-2 border-b border-slate-100 flex items-center justify-between">
              Coworking <ChevronDown size={14} />
            </span>
            <span className="font-bold text-[#475569] hover:text-[#0073FF] py-2 border-b border-slate-100 flex items-center justify-between">
              Coliving <ChevronDown size={14} />
            </span>
            <span className="font-bold text-[#475569] hover:text-[#0073FF] py-2 border-b border-slate-100 flex items-center justify-between">
              Virtual Office <ChevronDown size={14} />
            </span>
            <span className="font-bold text-[#475569] hover:text-[#0073FF] py-2 border-b border-slate-100 flex items-center justify-between">
              Business Plans <ChevronDown size={14} />
            </span>
            <div className="pt-4 flex flex-col gap-2">
              <a 
                href="#inquire" 
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 bg-[#0073FF] text-white text-center rounded-lg font-bold shadow-md shadow-blue-500/10"
              >
                Contact Us
              </a>
              <a 
                href="tel:9355279999"
                className="w-full py-3 border border-slate-200 text-slate-700 text-center rounded-lg font-bold hover:bg-slate-50 flex items-center justify-center gap-2"
              >
                <Phone size={15} /> 9355 27 9999
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ── HERO BANNER (Electric Blue split curved background layout) ──────────────────────── */}
      <section className="relative overflow-hidden bg-white">
        
        {/* The Wave Grid Container */}
        <div className="w-full grid lg:grid-cols-2 min-h-[580px]">
          
          {/* Left / Top side: Solid Electric Blue */}
          <div className="bg-[#0073FF] text-white p-8 sm:p-16 lg:p-24 flex flex-col justify-center relative rounded-br-[80px] lg:rounded-br-[250px] z-10 shadow-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-[4rem] leading-[1.1] font-black tracking-tight max-w-xl">
              Coworking & Coliving Spaces
            </h1>
            <p className="mt-6 text-blue-50 max-w-md text-base sm:text-lg font-medium leading-relaxed">
              Find verified office spaces and premium shared houses across India. Zero brokerage, custom plans.
            </p>

            {/* Outlined White Buttons */}
            <div className="mt-8 flex flex-wrap gap-4">
              <a 
                href="#inquire" 
                className="px-6 py-3 border-2 border-white text-white rounded-lg font-bold text-sm hover:bg-white/10 transition-colors"
              >
                List Your Space
              </a>
              <a 
                href="#inquire" 
                className="px-6 py-3 border-2 border-white text-white rounded-lg font-bold text-sm hover:bg-white/10 transition-colors"
              >
                Business Plans
              </a>
            </div>

            {/* Statistics Row */}
            <div className="mt-16 grid grid-cols-3 gap-6 border-t border-blue-400/35 pt-10">
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">100,000+</div>
                <div className="text-xs sm:text-sm text-blue-100 font-semibold mt-1">Live Spaces</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">1,000+</div>
                <div className="text-xs sm:text-sm text-blue-100 font-semibold mt-1">Locations</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">25+</div>
                <div className="text-xs sm:text-sm text-blue-100 font-semibold mt-1">Cities</div>
              </div>
            </div>
          </div>

          {/* Right / Bottom side: White side with overlapping cards and client logos */}
          <div className="bg-white p-8 sm:p-16 flex flex-col justify-center relative">
            
            {/* Overlapping space cards from the screenshot */}
            <div className="flex flex-col sm:flex-row gap-6 mb-12 lg:-ml-28 z-20 relative">
              
              {/* Card 1: WeWork Forum */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl p-3 w-full sm:w-[260px] transform hover:-translate-y-2 transition-all duration-300">
                <div className="h-40 w-full rounded-xl overflow-hidden bg-slate-100">
                  <img 
                    src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=300" 
                    alt="WeWork Forum" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-3 p-1">
                  <h3 className="font-extrabold text-[#1E293B] text-base leading-tight">WeWork Forum</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">DLF Cyber City, Gurugram</p>
                  <p className="text-sm font-black text-[#0073FF] mt-3">₹ 28,000<span className="text-xs font-normal text-slate-400">/ month</span></p>
                </div>
              </div>

              {/* Card 2: Stanza Dunkirk */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl p-3 w-full sm:w-[260px] transform hover:-translate-y-2 transition-all duration-300">
                <div className="h-40 w-full rounded-xl overflow-hidden bg-slate-100">
                  <img 
                    src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=300" 
                    alt="Stanza Dunkirk House" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-3 p-1">
                  <h3 className="font-extrabold text-[#1E293B] text-base leading-tight">Stanza Living Dunkirk House</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">sector 48, Gurgaon</p>
                  <p className="text-sm font-black text-[#0073FF] mt-3">₹ 11,799<span className="text-xs font-normal text-slate-400">/ month</span></p>
                </div>
              </div>
            </div>

            {/* Stars & Social Proof */}
            <div className="space-y-4 max-w-md">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star, idx) => (
                  <Star 
                    key={star} 
                    size={22} 
                    className={`${idx === 4 ? "text-amber-400 fill-amber-400 opacity-60" : "text-amber-400 fill-amber-400"}`} 
                  />
                ))}
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 leading-tight">
                Trusted by more than 500+ Companies
              </h2>
              
              {/* Partner Logos Row */}
              <div className="flex flex-wrap items-center gap-8 pt-4">
                
                {/* INOX logo mockup */}
                <div className="flex items-center gap-1 text-[#0F2942] font-black text-2xl tracking-widest font-sans">
                  <span>IN</span>
                  <div className="h-6 w-6 rounded-full bg-blue-600 relative flex items-center justify-center border-2 border-white shadow-sm">
                    <span className="text-[#FFC80D] text-xs">☀️</span>
                  </div>
                  <span>X</span>
                </div>

                {/* CREDABLE logo mockup */}
                <div className="text-slate-400 font-extrabold text-lg tracking-[0.2em] font-sans flex items-center">
                  <span>CRED</span>
                  <span className="text-[#FFC80D]">▲</span>
                  <span>BLE</span>
                </div>

                {/* HECTOR BEVERAGES logo mockup */}
                <div className="flex flex-col items-center leading-none">
                  <div className="flex gap-0.5 mb-0.5">
                    <span className="text-[#FF5C3C] font-bold text-sm">🔶</span>
                    <span className="text-[#FF5C3C] font-bold text-sm">🔶</span>
                  </div>
                  <span className="text-[7px] font-black tracking-widest text-slate-500 uppercase">Hector Beverages</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WORKSPACE SEARCH & FILTER CONTROL PANEL ───────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-6 sm:p-8 max-w-5xl mx-auto -mt-16 relative z-30">
          
          <div className="flex justify-center items-center gap-2 p-1.5 bg-slate-100 rounded-full w-fit mx-auto mb-6 border border-slate-200">
            <button 
              onClick={() => setActiveCategory("coworking")}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${activeCategory === "coworking" ? "bg-[#0073FF] text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              Coworking Space
            </button>
            <button 
              onClick={() => setActiveCategory("coliving")}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${activeCategory === "coliving" ? "bg-[#0073FF] text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              Coliving Space
            </button>
            <button 
              onClick={() => setActiveCategory("virtual")}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${activeCategory === "virtual" ? "bg-[#0073FF] text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              Virtual Office
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_1.2fr_auto] items-center">
            
            <div className="flex items-center gap-2.5 px-4 py-3 border border-slate-200 rounded-xl bg-slate-50">
              <MapPin className="text-[#0073FF] shrink-0" size={20} />
              <div className="text-left w-full">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider">Select City</label>
                <select 
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full text-sm font-bold text-[#1E293B] bg-transparent outline-none cursor-pointer pr-4"
                >
                  <option value="All">All Cities</option>
                  <option value="Gurugram">Gurugram</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Noida">Noida</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Pune">Pune</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-4 py-3 border border-slate-200 rounded-xl bg-slate-50">
              <Search className="text-slate-400 shrink-0" size={20} />
              <div className="text-left w-full">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider">Search Locality or Space</label>
                <input 
                  type="text" 
                  placeholder="e.g. Cyber City, Koramangala..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm font-semibold text-[#1E293B] bg-transparent outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <button className="w-full md:w-auto px-8 py-4 bg-[#0073FF] hover:bg-[#005BE0] text-white font-bold text-sm rounded-xl shrink-0 transition-colors shadow-lg shadow-blue-500/10 active:scale-95 flex items-center justify-center gap-2">
              <Search size={16} />
              <span>Search Workspace</span>
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 font-semibold">
            <span className="text-slate-400 uppercase tracking-wider text-[10px] font-black">Quick filter:</span>
            {["Delhi", "Noida", "Gurugram", "Bengaluru", "Mumbai", "Pune"].map(city => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-3.5 py-1.5 rounded-full border transition-all ${selectedCity === city ? "bg-[#F4F8FF] border-blue-200 text-[#0073FF] font-bold" : "border-slate-200 hover:border-slate-300"}`}
              >
                {city}
              </button>
            ))}
            {selectedCity !== "All" && (
              <button onClick={() => setSelectedCity("All")} className="text-xs text-[#0073FF] hover:underline font-bold">
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── WORKSPACE LISTINGS GRID ─────────────────── */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <div className="text-xs font-black text-[#0073FF] uppercase tracking-wider mb-2">Workspace Discovery</div>
            <h2 className="text-3xl font-black text-[#1E293B] tracking-tight">
              Top Rated Coworking Spaces
            </h2>
            <p className="text-slate-400 text-sm mt-1 font-semibold">
              Find verified office spaces and premium shared houses across India.
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-3 bg-white p-2.5 border border-slate-200 rounded-xl w-fit">
            <SlidersHorizontal size={15} className="text-[#0073FF]" />
            <span className="text-xs font-bold text-slate-600">Showing {filteredSpaces.length} Results</span>
          </div>
        </div>

        {filteredSpaces.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredSpaces.map(space => (
              <div 
                key={space.id} 
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col"
              >
                {/* Image Section */}
                <div className="relative h-60 w-full overflow-hidden bg-slate-100 shrink-0">
                  <img 
                    src={space.image} 
                    alt={space.name}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                  />
                  {space.popular && (
                    <div className="absolute top-4 left-4 bg-[#0073FF] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
                      <Sparkles size={10} />
                      <span>Popular Space</span>
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md text-[#1E293B] text-xs font-extrabold px-2.5 py-1 rounded-lg shadow-sm flex items-center gap-1">
                    <Star size={12} className="text-amber-500 fill-amber-500" />
                    <span>{space.rating}</span>
                  </div>
                  <div className="absolute bottom-4 left-4 bg-slate-900/75 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    {space.type}
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-black text-[#1E293B] group-hover:text-[#0073FF] transition-colors leading-tight">
                      {space.name}
                    </h3>
                    <div className="flex items-start gap-1.5 text-slate-400 mt-2 text-xs font-medium">
                      <MapPin size={14} className="text-[#0073FF] shrink-0 mt-0.5" />
                      <span className="truncate">{space.location}</span>
                    </div>

                    {/* Amenities list */}
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {space.amenities.map(amenity => (
                        <span 
                          key={amenity}
                          className="bg-slate-50 border border-slate-100 text-slate-500 text-[10px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1"
                        >
                          {amenity === "High-speed Wi-Fi" || amenity === "Wi-Fi" ? <Wifi size={10} className="text-blue-500" /> : null}
                          {amenity.includes("Coffee") ? <Coffee size={10} className="text-amber-700" /> : null}
                          {amenity === "Meeting Rooms" ? <Building2 size={10} className="text-[#0073FF]" /> : null}
                          {amenity === "24/7 Access" || amenity === "Power Backup" ? <Clock size={10} className="text-emerald-500" /> : null}
                          <span>{amenity}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4 mt-5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Starting Price</div>
                      <div className="text-lg font-black text-[#1E293B]">
                        {space.price} <span className="text-xs font-medium text-slate-400">/ {space.priceUnit}</span>
                      </div>
                    </div>
                    
                    <a
                      href="#inquire"
                      className="px-4 py-2.5 border border-slate-200 hover:border-[#0073FF] hover:text-[#0073FF] text-slate-600 text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <span>Book Free Visit</span>
                      <ArrowRight size={12} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-2xl">
            <Building2 size={48} className="text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800">No Spaces Found</h3>
            <p className="text-slate-500 text-sm mt-1">We couldn&apos;t find any spaces matching your search query.</p>
            <button 
              onClick={() => { setSearchQuery(""); setSelectedCity("All"); }}
              className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* ── VALUE PROPOSITIONS SECTION ────────────── */}
      <section className="bg-[#1E293B] text-white py-20 lg:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_at_center,white,transparent)] opacity-10"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-[#0073FF] text-xs font-black uppercase tracking-widest">Why Choose CoFynd</span>
            <h2 className="text-3xl sm:text-4xl font-black mt-3 tracking-tight">
              India&apos;s Preferred Space Booking Portal
            </h2>
            <p className="mt-4 text-slate-400 text-base leading-relaxed">
              We streamline the search, negotiation, and onboarding processes so you can settle into your new office with ease.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                title: "100% Free Consultation",
                desc: "No brokerage, booking, or consulting fees. Our advisory services are entirely free from start to finish.",
                icon: <CheckCircle2 size={24} className="text-[#0073FF]" />
              },
              {
                title: "Lowest Price Match",
                desc: "We negotiate direct partner agreements to secure wholesale pricing. Found a lower price? We will beat it.",
                icon: <Sparkles size={24} className="text-[#0073FF]" />
              },
              {
                title: "100k+ Verified Spaces",
                desc: "Every listing is audited for verified photography, seating capacities, and key infrastructure specifications.",
                icon: <Building2 size={24} className="text-[#0073FF]" />
              },
              {
                title: "Dedicated Advisor",
                desc: "Get paired with a coworking expert who schedules tours, arranges site visits, and secures contracts.",
                icon: <Users size={24} className="text-[#0073FF]" />
              }
            ].map((prop, idx) => (
              <div key={idx} className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/60 p-6 sm:p-8 rounded-2xl hover:bg-slate-800/80 transition-colors">
                <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center mb-6 border border-slate-700">
                  {prop.icon}
                </div>
                <h3 className="text-lg font-black text-white mb-2">{prop.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{prop.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INQUIRY LEAD GENERATION FORM ───────────── */}
      <section id="inquire" className="max-w-5xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden grid lg:grid-cols-5">
          
          {/* Left info box */}
          <div className="lg:col-span-2 bg-[#F4F8FF] p-8 sm:p-12 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-slate-200">
            <span className="text-[#0073FF] text-xs font-black uppercase tracking-widest mb-3">Instant Callback</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1E293B] leading-tight mb-4">
              Need assistance? Speak with our Space Expert
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-8 font-medium">
              Provide your details, and a dedicated workspace advisor will contact you within 15 minutes to short-list workspaces matching your budget.
            </p>
            <div className="space-y-4">
              {[
                "Instant call within 15 minutes",
                "Customized corporate pricing lists",
                "Arrangement of free guided site tours"
              ].map(item => (
                <div key={item} className="flex items-start gap-2.5 text-xs font-bold text-slate-700">
                  <CheckCircle2 size={16} className="text-[#0073FF] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right form box */}
          <div className="lg:col-span-3 p-8 sm:p-12 flex flex-col justify-center bg-white">
            {inquirySubmitted ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-black text-slate-800">Inquiry Submitted Successfully!</h3>
                <p className="text-slate-500 text-sm mt-2">Our corporate advisor is reviewing your request and will call you in 15 minutes.</p>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Your Name *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Enter your name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#0073FF] focus:ring-1 focus:ring-[#0073FF] outline-none text-sm font-semibold transition-colors"
                  />
                </div>
                
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Phone Number *</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="e.g. +91 99999 99999" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#0073FF] focus:ring-1 focus:ring-[#0073FF] outline-none text-sm font-semibold transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Work Email *</label>
                    <input 
                      type="email" 
                      required
                      placeholder="e.g. name@company.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#0073FF] focus:ring-1 focus:ring-[#0073FF] outline-none text-sm font-semibold transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Workspace Type *</label>
                  <select className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#0073FF] focus:ring-1 focus:ring-[#0073FF] outline-none text-sm font-bold transition-colors cursor-pointer bg-white">
                    <option value="coworking">Coworking Space (Dedicated / Flexi Desk)</option>
                    <option value="cabin">Private Office Cabin</option>
                    <option value="virtual">Virtual Office Services</option>
                    <option value="managed">Managed Office (100+ seats)</option>
                  </select>
                </div>

                <button 
                  type="submit" 
                  className="w-full py-4 bg-[#0073FF] hover:bg-[#005BE0] text-white font-bold text-sm rounded-lg transition-colors shadow-lg shadow-blue-500/10 active:scale-[0.98]"
                >
                  Send Inquiry Request
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────── */}
      <footer className="bg-[#1E293B] text-slate-400 pt-16 pb-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="text-white text-xl font-black tracking-tight mb-4 flex items-center gap-1.5">
                <span>Co</span><span className="text-[#0073FF]">Fynd</span>
              </div>
              <p className="text-xs leading-relaxed max-w-xs">
                CoFynd is a space discovery platform providing high-quality verified coworking spaces, coliving houses, and virtual offices in India.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4 text-xs uppercase tracking-widest">Top Cities</h4>
              <ul className="space-y-2 text-xs">
                <li><span className="hover:text-white cursor-pointer">Gurugram</span></li>
                <li><span className="hover:text-white cursor-pointer">Bengaluru</span></li>
                <li><span className="hover:text-white cursor-pointer">Delhi</span></li>
                <li><span className="hover:text-white cursor-pointer">Noida</span></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4 text-xs uppercase tracking-widest">Solutions</h4>
              <ul className="space-y-2 text-xs">
                <li><span className="hover:text-white cursor-pointer">Coworking Space</span></li>
                <li><span className="hover:text-white cursor-pointer">Coliving Space</span></li>
                <li><span className="hover:text-white cursor-pointer">Virtual Office</span></li>
                <li><span className="hover:text-white cursor-pointer">Corporate Desk</span></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4 text-xs uppercase tracking-widest">Support</h4>
              <ul className="space-y-2 text-xs">
                <li><span className="hover:text-white cursor-pointer">Contact Us</span></li>
                <li><span className="hover:text-white cursor-pointer">FAQs</span></li>
                <li><span className="hover:text-white cursor-pointer">Privacy Policy</span></li>
                <li><span className="hover:text-white cursor-pointer">Terms of Use</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} CoFynd. All rights reserved. Mockups powered by RAGChat widget integrations.</p>
          </div>
        </div>
      </footer>

      {/* ── RAGCHAT WIDGET EMBED ───────────────────── */}
      <Script id="ragchat-config" strategy="afterInteractive">
        {`
          window.ragchatConfig = {
            chatbotId: "eaa74e84-ba7f-4e3b-9719-c13e060c0504",
            apiHost: "${process.env.NEXT_PUBLIC_API_URL || 'https://ragapi.pixelapp.tech'}"
          };
        `}
      </Script>
      <Script
        src={`${process.env.NEXT_PUBLIC_WIDGET_URL || 'https://ragchat-widget.vercel.app'}/widget.js`}
        strategy="lazyOnload"
      />
    </div>
  );
}
