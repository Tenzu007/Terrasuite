import React, { useEffect, useState } from 'react';
import { Menu, Search, Bell, Command } from 'lucide-react';

const Topbar = ({ onMenuClick, onOpenCommandBar }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={`sticky top-0 z-30 h-20 flex items-center justify-between px-4 md:px-8 transition-all duration-300 ${
        scrolled ? 'bg-navy-950/80 backdrop-blur-xl shadow-sm border-b border-white/5' : 'bg-transparent'
      }`}
    >
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5"
        >
          <Menu size={24} />
        </button>
        
        <h1 className="text-2xl font-semibold hidden md:block">
          {/* We can inject dynamic page titles here later if needed */}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Command Bar Trigger */}
        <button
          onClick={onOpenCommandBar}
          className="hidden md:flex items-center gap-3 px-4 py-2 bg-navy-900 border border-white/10 rounded-full text-slate-400 hover:text-white hover:border-white/20 transition-all group shadow-sm"
        >
          <Search size={16} className="group-hover:text-terracotta transition-colors" />
          <span className="text-sm font-medium mr-4">Quick actions...</span>
          <div className="flex items-center gap-1 text-xs font-mono bg-white/5 px-2 py-1 rounded">
            <Command size={12} />
            <span>K</span>
          </div>
        </button>

        {/* Mobile Search Icon */}
        <button 
          onClick={onOpenCommandBar}
          className="md:hidden p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/5"
        >
          <Search size={20} />
        </button>

        {/* Notifications Placeholder */}
        <button className="relative p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/5 transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-terracotta border-2 border-navy-950"></span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
