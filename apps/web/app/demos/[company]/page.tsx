"use client";

import React, { useState, useEffect, use } from "react";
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

export default function DemoPage({ params }: { params: Promise<{ company: string }> }) {
  const { company } = use(params);
  const [chatbot, setChatbot] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChatbot = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://ragapi.pixelapp.tech";
        const res = await fetch(`${apiUrl}/api/public/chatbots/demo/${company}`);
        if (!res.ok) {
          throw new Error("Company chatbot not found");
        }
        const data = await res.json();
        setChatbot(data.chatbot);
      } catch (err: any) {
        setError(err.message || "Failed to load demo chatbot");
      } finally {
        setLoading(false);
      }
    };
    fetchChatbot();
  }, [company]);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-bold text-slate-400 animate-pulse uppercase tracking-widest">Loading dynamic preview...</p>
      </div>
    );
  }

  if (error || !chatbot) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-slate-200/60 p-8 text-center">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100">
            <X size={32} />
          </div>
          <h1 className="text-xl font-black text-slate-800">Demo Setup Not Found</h1>
          <p className="text-slate-500 text-xs mt-2 leading-relaxed">
            We couldn&apos;t resolve the company URL <code className="bg-slate-100 px-1 py-0.5 rounded text-rose-600 font-bold">/demos/{company}</code> to an active chatbot workspace. Please check the spelling or ensure your chatbot is configured in the dashboard.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Link href="/dashboard" className="w-full py-3.5 bg-indigo-600 text-white hover:bg-indigo-700 text-center rounded-xl font-bold text-xs shadow-md transition-all active:scale-[0.98]">
              Go to Dashboard
            </Link>
            <Link href="/" className="w-full py-3.5 border border-slate-200 text-slate-600 hover:bg-slate-50 text-center rounded-xl font-bold text-xs transition-all">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isCoFynd = company.toLowerCase() === "cofynd";

  if (isCoFynd) {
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

            {/* Contact Info Pill */}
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

            {/* Contact Us button */}
            <div className="hidden lg:flex items-center gap-4">
              <a href="#inquire" className="px-6 py-3 rounded-lg bg-[#0073FF] text-white hover:bg-[#005BE0] transition-all font-bold text-sm shadow-lg shadow-blue-500/10 active:scale-95">
                Contact Us
              </a>
            </div>

            {/* Mobile menu button */}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-50 border border-slate-200">
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden absolute top-[100%] left-0 w-full bg-white border-b border-slate-200 shadow-xl py-6 px-6 space-y-4 z-50 flex flex-col">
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
                <a href="#inquire" onClick={() => setMobileMenuOpen(false)} className="w-full py-3 bg-[#0073FF] text-white text-center rounded-lg font-bold shadow-md shadow-blue-500/10">
                  Contact Us
                </a>
                <a href="tel:9355279999" className="w-full py-3 border border-slate-200 text-slate-700 text-center rounded-lg font-bold hover:bg-slate-50 flex items-center justify-center gap-2">
                  <Phone size={15} /> 9355 27 9999
                </a>
              </div>
            </div>
          )}
        </header>

        {/* ── HERO BANNER ──────────────────────── */}
        <section className="relative overflow-hidden bg-white">
          <div className="w-full grid lg:grid-cols-2 min-h-[580px]">
            <div className="bg-[#0073FF] text-white p-8 sm:p-16 lg:p-24 flex flex-col justify-center relative rounded-br-[80px] lg:rounded-br-[250px] z-10 shadow-2xl">
              <h1 className="text-4xl sm:text-5xl lg:text-[4rem] leading-[1.1] font-black tracking-tight max-w-xl">
                Coworking & Coliving Spaces
              </h1>
              <p className="mt-6 text-blue-50 max-w-md text-base sm:text-lg font-medium leading-relaxed">
                Find verified office spaces and premium shared houses across India. Zero brokerage, custom plans.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href="#inquire" className="px-6 py-3 border-2 border-white text-white rounded-lg font-bold text-sm hover:bg-white/10 transition-colors">
                  List Your Space
                </a>
                <a href="#inquire" className="px-6 py-3 border-2 border-white text-white rounded-lg font-bold text-sm hover:bg-white/10 transition-colors">
                  Business Plans
                </a>
              </div>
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

            <div className="bg-white p-8 sm:p-16 flex flex-col justify-center relative">
              <div className="flex flex-col sm:flex-row gap-6 mb-12 lg:-ml-28 z-20 relative">
                {/* Card 1 */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl p-3 w-full sm:w-[260px] transform hover:-translate-y-2 transition-all duration-300">
                  <div className="h-40 w-full rounded-xl overflow-hidden bg-slate-100">
                    <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=300" alt="WeWork Forum" className="w-full h-full object-cover" />
                  </div>
                  <div className="mt-3 p-1">
                    <h3 className="font-extrabold text-[#1E293B] text-base leading-tight">WeWork Forum</h3>
                    <p className="text-xs text-slate-400 font-medium mt-1">DLF Cyber City, Gurugram</p>
                    <p className="text-sm font-black text-[#0073FF] mt-3">₹ 28,000<span className="text-xs font-normal text-slate-400">/ month</span></p>
                  </div>
                </div>

                {/* Card 2 */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl p-3 w-full sm:w-[260px] transform hover:-translate-y-2 transition-all duration-300">
                  <div className="h-40 w-full rounded-xl overflow-hidden bg-slate-100">
                    <img src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=300" alt="Stanza Dunkirk House" className="w-full h-full object-cover" />
                  </div>
                  <div className="mt-3 p-1">
                    <h3 className="font-extrabold text-[#1E293B] text-base leading-tight">Stanza Living</h3>
                    <p className="text-xs text-slate-400 font-medium mt-1">sector 48, Gurgaon</p>
                    <p className="text-sm font-black text-[#0073FF] mt-3">₹ 11,799<span className="text-xs font-normal text-slate-400">/ month</span></p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 max-w-md">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star, idx) => (
                    <Star key={star} size={22} className={`${idx === 4 ? "text-amber-400 fill-amber-400 opacity-60" : "text-amber-400 fill-amber-400"}`} />
                  ))}
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 leading-tight">
                  Trusted by more than 500+ Companies
                </h2>
                <div className="flex flex-wrap items-center gap-8 pt-4">
                  <div className="flex items-center gap-1 text-[#0F2942] font-black text-2xl tracking-widest font-sans">
                    <span>IN</span>
                    <div className="h-6 w-6 rounded-full bg-blue-600 relative flex items-center justify-center border-2 border-white shadow-sm">
                      <span className="text-[#FFC80D] text-xs">☀️</span>
                    </div>
                    <span>X</span>
                  </div>
                  <div className="text-slate-400 font-extrabold text-lg tracking-[0.2em] font-sans flex items-center">
                    <span>CRED</span>
                    <span className="text-[#FFC80D]">▲</span>
                    <span>BLE</span>
                  </div>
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

        {/* ── SEARCH & FILTER PANEL ───────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-6 sm:p-8 max-w-5xl mx-auto -mt-16 relative z-30">
            <div className="flex justify-center items-center gap-2 p-1.5 bg-slate-100 rounded-full w-fit mx-auto mb-6 border border-slate-200">
              <button onClick={() => setActiveCategory("coworking")} className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${activeCategory === "coworking" ? "bg-[#0073FF] text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
                Coworking Space
              </button>
              <button onClick={() => setActiveCategory("coliving")} className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${activeCategory === "coliving" ? "bg-[#0073FF] text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
                Coliving Space
              </button>
              <button onClick={() => setActiveCategory("virtual")} className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${activeCategory === "virtual" ? "bg-[#0073FF] text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
                Virtual Office
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-[1fr_1.2fr_auto] items-center">
              <div className="flex items-center gap-2.5 px-4 py-3 border border-slate-200 rounded-xl bg-slate-50">
                <MapPin className="text-[#0073FF] shrink-0" size={20} />
                <div className="text-left w-full">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider">Select City</label>
                  <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="w-full text-sm font-bold text-[#1E293B] bg-transparent outline-none cursor-pointer pr-4">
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
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider">Search Locality</label>
                  <input type="text" placeholder="e.g. Cyber City, Koramangala..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full text-sm font-semibold text-[#1E293B] bg-transparent outline-none placeholder:text-slate-400" />
                </div>
              </div>

              <button className="w-full md:w-auto px-8 py-4 bg-[#0073FF] hover:bg-[#005BE0] text-white font-bold text-sm rounded-xl shrink-0 transition-colors shadow-lg shadow-blue-500/10 active:scale-95 flex items-center justify-center gap-2">
                <Search size={16} />
                <span>Search Workspace</span>
              </button>
            </div>
          </div>
        </section>

        {/* ── WORKSPACE LISTINGS GRID ─────────────────── */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <div className="text-xs font-black text-[#0073FF] uppercase tracking-wider mb-2">Workspace Discovery</div>
              <h2 className="text-3xl font-black text-[#1E293B] tracking-tight">Top Rated Coworking Spaces</h2>
            </div>
            <div className="mt-4 md:mt-0 flex items-center gap-3 bg-white p-2.5 border border-slate-200 rounded-xl w-fit">
              <SlidersHorizontal size={15} className="text-[#0073FF]" />
              <span className="text-xs font-bold text-slate-600">Showing {filteredSpaces.length} Results</span>
            </div>
          </div>

          {filteredSpaces.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredSpaces.map(space => (
                <div key={space.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col">
                  <div className="relative h-60 w-full overflow-hidden bg-slate-100 shrink-0">
                    <img src={space.image} alt={space.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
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

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-black text-[#1E293B] group-hover:text-[#0073FF] transition-colors leading-tight">{space.name}</h3>
                      <div className="flex items-start gap-1.5 text-slate-400 mt-2 text-xs font-medium">
                        <MapPin size={14} className="text-[#0073FF] shrink-0 mt-0.5" />
                        <span className="truncate">{space.location}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {space.amenities.map(amenity => (
                          <span key={amenity} className="bg-slate-50 border border-slate-100 text-slate-500 text-[10px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1">
                            {amenity.includes("Wi-Fi") ? <Wifi size={10} className="text-blue-500" /> : null}
                            {amenity.includes("Coffee") ? <Coffee size={10} className="text-amber-700" /> : null}
                            {amenity === "Meeting Rooms" ? <Building2 size={10} className="text-[#0073FF]" /> : null}
                            {amenity === "24/7 Access" ? <Clock size={10} className="text-emerald-500" /> : null}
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
                      <a href="#inquire" className="px-4 py-2.5 border border-slate-200 hover:border-[#0073FF] hover:text-[#0073FF] text-slate-600 text-xs font-bold rounded-lg transition-colors flex items-center gap-1">
                        <span>Book Visit</span>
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
            </div>
          )}
        </section>

        {/* ── VALUE PROPS ────────────── */}
        <section className="bg-[#1E293B] text-white py-20 lg:py-24 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-[#0073FF] text-xs font-black uppercase tracking-widest">Why Choose CoFynd</span>
              <h2 className="text-3xl sm:text-4xl font-black mt-3 tracking-tight">India&apos;s Preferred Space Booking Portal</h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { title: "100% Free Consultation", desc: "No brokerage, booking, or consulting fees. Our advisor services are entirely free.", icon: <CheckCircle2 size={24} className="text-[#0073FF]" /> },
                { title: "Lowest Price Match", desc: "We negotiate direct partner agreements to secure wholesale pricing.", icon: <Sparkles size={24} className="text-[#0073FF]" /> },
                { title: "100k+ Verified Spaces", desc: "Every listing is audited for verified photography and capacities.", icon: <Building2 size={24} className="text-[#0073FF]" /> },
                { title: "Dedicated Advisor", desc: "Get paired with a coworking expert who secures the best contracts.", icon: <Users size={24} className="text-[#0073FF]" /> }
              ].map((prop, idx) => (
                <div key={idx} className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/60 p-6 sm:p-8 rounded-2xl">
                  <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center mb-6 border border-slate-700">{prop.icon}</div>
                  <h3 className="text-lg font-black text-white mb-2">{prop.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{prop.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── INQUIRY LEAD FORM ───────────── */}
        <section id="inquire" className="max-w-5xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden grid lg:grid-cols-5">
            <div className="lg:col-span-2 bg-[#F4F8FF] p-8 sm:p-12 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-slate-200">
              <span className="text-[#0073FF] text-xs font-black uppercase tracking-widest mb-3">Instant Callback</span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1E293B] leading-tight mb-4">Speak with our Space Expert</h2>
              <p className="text-slate-600 text-sm mb-8 font-medium">A dedicated workspace advisor will contact you within 15 minutes.</p>
            </div>

            <div className="lg:col-span-3 p-8 sm:p-12 flex flex-col justify-center bg-white">
              {inquirySubmitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200"><CheckCircle2 size={32} /></div>
                  <h3 className="text-xl font-black text-slate-800">Inquiry Submitted!</h3>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Your Name *</label>
                    <input type="text" required placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#0073FF] focus:ring-1 focus:ring-[#0073FF] outline-none text-sm font-semibold bg-white text-slate-800" />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Phone Number *</label>
                      <input type="tel" required placeholder="e.g. +91 99999 99999" value={phone} onChange={e => setPhone(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#0073FF] focus:ring-1 focus:ring-[#0073FF] outline-none text-sm font-semibold bg-white text-slate-800" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Work Email *</label>
                      <input type="email" required placeholder="e.g. name@company.com" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#0073FF] focus:ring-1 focus:ring-[#0073FF] outline-none text-sm font-semibold bg-white text-slate-800" />
                    </div>
                  </div>
                  <button type="submit" className="w-full py-4 bg-[#0073FF] hover:bg-[#005BE0] text-white font-bold text-sm rounded-lg transition-colors shadow-lg active:scale-95">
                    Send Inquiry Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-[#1E293B] text-slate-400 pt-16 pb-8 border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} CoFynd. All rights reserved. Powered by RAGChat widget integrations.</p>
          </div>
        </footer>

        {/* ── RAGCHAT WIDGET EMBED ───────────────────── */}
        <Script id="ragchat-config" strategy="afterInteractive">
          {`
            window.ragchatConfig = {
              chatbotId: "${chatbot.id}",
              apiHost: "${process.env.NEXT_PUBLIC_API_URL || "https://ragapi.pixelapp.tech"}"
            };
          `}
        </Script>
        <Script src={`${process.env.NEXT_PUBLIC_WIDGET_URL || "https://ragchat-widget.vercel.app"}/widget.js`} strategy="afterInteractive" />
      </div>
    );
  }

  // Generic SaaS Mockup Page
  const companyName = chatbot.organizationName || chatbot.name || company;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-600 selection:text-white flex flex-col">
      {/* Dynamic Header */}
      <header className="w-full bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-xl text-slate-900 select-none">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm">
              {companyName[0].toUpperCase()}
            </div>
            <span>{companyName}</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 font-semibold text-sm text-slate-600">
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">Features</span>
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">Pricing</span>
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">Integrations</span>
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">Contact</span>
          </nav>
          <div>
            <a href="#inquire" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/10 active:scale-95">
              Contact Sales
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 text-xs font-extrabold mb-6">
          <Sparkles size={12} className="animate-pulse" />
          <span>Next-Gen Operations Automation</span>
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight max-w-4xl leading-tight">
          Supercharge your workflow at <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">{companyName}</span>
        </h1>
        <p className="mt-6 text-slate-500 max-w-2xl text-base sm:text-lg font-medium leading-relaxed">
          Enable instant, secure, context-aware responses trained on custom documents. Empower support agents with our collaborative inbox, live chat handoff, and ticketing system.
        </p>
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <a href="#inquire" className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/15 transition-all active:scale-95">
            Start Free Trial
          </a>
          <a href="#inquire" className="px-8 py-3.5 border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl font-bold text-sm bg-white transition-all">
            Book a Demo
          </a>
        </div>

        {/* Dashboard Mockup Preview */}
        <div className="mt-16 w-full max-w-5xl bg-white border border-slate-200/60 shadow-2xl rounded-2xl overflow-hidden aspect-video relative group hover:-translate-y-1 transition-all duration-300">
          <div className="h-10 bg-slate-50 border-b border-slate-100 px-4 flex items-center gap-1.5 shrink-0">
            <div className="w-3 h-3 rounded-full bg-rose-400"></div>
            <div className="w-3 h-3 rounded-full bg-amber-400"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
          </div>
          <div className="p-8 flex flex-col justify-center items-center h-[calc(100%-40px)] bg-slate-50/50">
            <div className="w-16 h-16 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4 animate-bounce">
              <Building2 size={32} />
            </div>
            <h3 className="font-extrabold text-slate-800 text-lg">{companyName} Sandbox Environment</h3>
            <p className="text-slate-400 text-xs mt-1 max-w-md">
              Test your workspace telemetry events, document parsing, and RAG accuracy instantly using the floating assistant widget in the bottom corner.
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-indigo-600 text-xs font-black uppercase tracking-widest">Platform Core Features</span>
            <h2 className="text-3xl sm:text-4xl font-black mt-3 tracking-tight">Built for Secure, Multi-Tenant Scale</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                title: "Vector RAG pipeline",
                desc: "Ingests PDF, txt, md, and URL links, chunks text, and embeds into 768-dimension pgvector indexes.",
                icon: <Building2 size={24} className="text-indigo-600" />
              },
              {
                title: "Agent Inbox Handoff",
                desc: "Seamlessly transition from AI mode to manual operator takeover with real-time WebSocket messaging.",
                icon: <Users size={24} className="text-indigo-600" />
              },
              {
                title: "Integrated Tickets",
                desc: "Escalate complex problems directly to support cards categorized by status and priority lists.",
                icon: <SlidersHorizontal size={24} className="text-indigo-600" />
              },
              {
                title: "Google Calendar Booking",
                desc: "Enable visitors to book direct support calls matching your team's availability slots.",
                icon: <Clock size={24} className="text-indigo-600" />
              }
            ].map((feature, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-100 p-8 rounded-2xl hover:bg-slate-100/50 transition-colors">
                <div className="w-12 h-12 bg-white border border-slate-200/60 rounded-xl flex items-center justify-center mb-6 shadow-sm">
                  {feature.icon}
                </div>
                <h3 className="text-base font-black text-slate-800 mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-100">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-indigo-600 text-xs font-black uppercase tracking-widest">Flexible Subscriptions</span>
          <h2 className="text-3xl sm:text-4xl font-black mt-3 tracking-tight">Simple Metered Billing Plans</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {[
            { name: "Free Tier", price: "$0", desc: "For small hobbyists", features: ["1 Chatbot", "200 AI messages / mo", "2 Documents / bot", "Watermarked widget"] },
            { name: "Pro Tier", price: "$19", desc: "For growing operations", features: ["5 Chatbots", "3,000 AI messages / mo", "20 Documents / bot", "Analytics & Live Inbox", "Custom Branding"] },
            { name: "Scale Tier", price: "$49", desc: "For large organizations", features: ["Unlimited Chatbots", "15,000 AI messages / mo", "Unlimited documents", "Unlimited team seats", "API / Webhook integrations"] }
          ].map((tier, idx) => (
            <div key={idx} className={`bg-white rounded-2xl border p-8 flex flex-col justify-between hover:shadow-xl transition-all duration-300 ${idx === 1 ? "border-indigo-600 ring-4 ring-indigo-50 shadow-lg" : "border-slate-200"}`}>
              <div>
                <div className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-1">{tier.name}</div>
                <div className="text-3xl font-black text-slate-900">{tier.price} <span className="text-xs font-normal text-slate-400">/ month</span></div>
                <p className="text-slate-500 text-xs mt-2 font-medium">{tier.desc}</p>
                <ul className="mt-6 space-y-3">
                  {tier.features.map((f, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <CheckCircle2 size={14} className="text-indigo-600" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a href="#inquire" className={`mt-8 w-full py-3 text-center rounded-xl font-bold text-xs transition-all active:scale-95 ${idx === 1 ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10" : "bg-slate-100 hover:bg-slate-200 text-slate-700"}`}>
                Choose {tier.name}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Inquiry Form */}
      <section id="inquire" className="py-20 lg:py-24 max-w-5xl mx-auto px-4 sm:px-6 w-full border-t border-slate-100">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xl overflow-hidden grid md:grid-cols-5">
          <div className="md:col-span-2 bg-slate-50 p-8 sm:p-12 flex flex-col justify-center border-b md:border-b-0 md:border-r border-slate-200">
            <span className="text-indigo-600 text-xs font-black uppercase tracking-widest mb-3">Speak with us</span>
            <h2 className="text-2xl font-black text-slate-900 leading-tight mb-4">Request a Workspace Demo</h2>
            <p className="text-slate-500 text-xs leading-relaxed mb-6 font-medium">
              Leave your contact details and our team will get in touch to schedule a detailed onboarding session for {companyName}.
            </p>
          </div>
          <div className="md:col-span-3 p-8 sm:p-12 flex flex-col justify-center bg-white">
            {inquirySubmitted ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-black text-slate-800">Request Received!</h3>
                <p className="text-slate-500 text-xs mt-2">A workspace coordinator will contact you shortly to schedule your demo.</p>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Your Name *</label>
                  <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="Enter your full name" className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none text-xs font-semibold transition-colors bg-white text-slate-800" />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Phone Number *</label>
                    <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g. +1 555-0199" className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none text-xs font-semibold transition-colors bg-white text-slate-800" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Work Email *</label>
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none text-xs font-semibold transition-colors bg-white text-slate-800" />
                  </div>
                </div>
                <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors shadow-lg shadow-indigo-600/10 active:scale-[0.98]">
                  Submit Request
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs space-y-4">
          <p>&copy; {new Date().getFullYear()} {companyName}. All rights reserved. Powered by RAGChat.</p>
        </div>
      </footer>

      {/* ── RAGCHAT WIDGET EMBED ───────────────────── */}
      <Script id="ragchat-config" strategy="afterInteractive">
        {`
          window.ragchatConfig = {
            chatbotId: "${chatbot.id}",
            apiHost: "${process.env.NEXT_PUBLIC_API_URL || "https://ragapi.pixelapp.tech"}"
          };
        `}
      </Script>
      <Script src={`${process.env.NEXT_PUBLIC_WIDGET_URL || "https://ragchat-widget.vercel.app"}/widget.js`} strategy="afterInteractive" />
    </div>
  );
}
