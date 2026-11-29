// src/components/PublicNavbar.tsx
import React from 'react';
import { Building2, Phone, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

interface PublicNavbarProps {
  onReturnToAdmin: () => void;
  onNavigatePage: (page: string) => void;
  currentPage: string;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = ({
  onReturnToAdmin,
  onNavigatePage,
  currentPage
}) => {
  return (
    <nav className="bg-neutral-900 border-b border-neutral-800 text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigatePage('home')}>
          <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center font-bold text-white shadow-sm">
            P
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-white block">PELSER REAL ESTATE</span>
            <span className="text-[10px] text-amber-400 block -mt-1 font-medium">South Africa • Est. 2004</span>
          </div>
        </div>

        {/* Links */}
        <div className="hidden md:flex items-center space-x-6 text-xs font-semibold">
          <button
            onClick={() => onNavigatePage('home')}
            className={currentPage === 'home' ? 'text-amber-400' : 'text-neutral-300 hover:text-white'}
          >
            Properties For Sale
          </button>
          <button
            onClick={() => onNavigatePage('agents')}
            className={currentPage === 'agents' ? 'text-amber-400' : 'text-neutral-300 hover:text-white'}
          >
            Our Practitioners (124)
          </button>
          <button
            onClick={() => onNavigatePage('about')}
            className={currentPage === 'about' ? 'text-amber-400' : 'text-neutral-300 hover:text-white'}
          >
            About Pelser
          </button>
        </div>

        {/* Return to Admin Hub */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onReturnToAdmin}
            className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ELVINCHI Admin Hub</span>
          </button>
        </div>
      </div>
    </nav>
  );
};
