"use client";
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

export default function Home() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showList, setShowList] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const searchRef = useRef<HTMLDivElement>(null);

  const fetchResults = async (searchQuery: string) => {
    if (searchQuery.length < 3) {
      setSuggestions([]);
      setShowList(false);
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch(`/api/search?q=${searchQuery}`);
      const data = await response.json();
      setSuggestions(data);
      setShowList(true);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchResults(query);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowList(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const quickFilters = [
    { name: 'Beef', icon: '🥩' },
    { name: 'Chicken', icon: '🍗' },
    { name: 'Cocktail', icon: '🍸' },
    { name: 'Coffee', icon: '☕' },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-6 pb-40">
      <div className="max-w-3xl mx-auto mt-10 md:mt-20">
        
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-black text-gray-900 mb-4">
            World<span className="text-orange-500">Culinary</span>
          </h1>
          <p className="text-gray-500 text-lg uppercase tracking-wide">Find food & drink recipes from around the world</p>
        </div>

        {/* Search Container */}
        <div className="relative" ref={searchRef}>
          <div className="relative flex items-center">
            <input 
              type="text"
              value={query}
              placeholder="Search dishes, ingredients, or drinks..."
              className="w-full p-5 pl-7 pr-12 text-lg border-2 border-transparent bg-white shadow-xl rounded-2xl focus:outline-none focus:border-orange-400 text-black transition-all"
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => query.length >= 3 && setShowList(true)}
            />
            {loading && (
              <div className="absolute right-5 animate-spin h-5 w-5 border-2 border-orange-500 border-t-transparent rounded-full"></div>
            )}
          </div>

          {/* Floating Result List */}
          {showList && (
            <div className="absolute w-full mt-3 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="max-h-[240px] overflow-y-scroll custom-scrollbar pr-1">
                {suggestions.length > 0 ? (
                  suggestions.map((item) => (
                    <Link 
                      key={`${item.type}-${item.id}`} 
                      href={`/detail/${item.type.toLowerCase()}/${item.id}`}
                      className="flex items-center gap-4 p-4 hover:bg-orange-50 transition border-b border-gray-50 last:border-none group"
                    >
                      <img 
                        src={item.image} 
                        alt="" 
                        className="w-14 h-14 rounded-xl object-cover shadow-sm group-hover:scale-105 transition" 
                      />
                      <div className="flex-1">
                        <p className="font-bold text-gray-800 text-lg leading-tight">{item.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            item.type === 'Food' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {item.type === 'Food' ? 'Food' : 'Drink'}
                          </span>
                          <span className="text-xs text-gray-400">/ {item.origin}</span>
                        </div>
                      </div>
                      <span className="text-gray-300 group-hover:text-orange-400 group-hover:translate-x-1 transition">→</span>
                    </Link>
                  ))
                ) : (
                  <div className="p-10 text-center text-gray-400">No results found...</div>
                )}
              </div>
              <div className="p-3 bg-gray-50 text-center text-[10px] text-gray-400 uppercase tracking-widest border-t">
                Scroll to see more results
              </div>
            </div>
          )}
        </div>

        {/* Quick Filter Buttons */}
        <div className="mt-8">
          <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 ml-1">Popular Categories</p>
          <div className="flex flex-wrap gap-2">
            {quickFilters.map((filter) => (
              <button
                key={filter.name}
                onClick={() => setQuery(filter.name)}
                className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-orange-500 hover:text-white border border-gray-200 rounded-full transition-all shadow-sm font-medium text-gray-700"
              >
                <span>{filter.icon}</span>
                {filter.name}
              </button>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}