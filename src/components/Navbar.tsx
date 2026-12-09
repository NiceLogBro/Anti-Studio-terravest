import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { InvestmentProperty } from '../types/property';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  properties: InvestmentProperty[];
  savedPropertyIds: string[];
  selectedForCompareIds: string[];
  activeView: 'grid' | 'table' | 'map' | 'compare';
  onViewChange: (view: 'grid' | 'table' | 'map' | 'compare') => void;
  onOpenCustomAnalyzer: () => void;
  onOpenSavedModal: () => void;
  onOpenVault: () => void;
  onOpenChat: () => void;
  onOpenLiveScanner?: () => void;
  onQuickOpenHouses?: () => void;
  onJumpToMarketStats?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onViewChange,
  onOpenVault,
  onOpenLiveScanner,
  onQuickOpenHouses,
  onJumpToMarketStats
}) => {
  const { user, signIn } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ label: string; active: boolean; onClick: () => void }> = [
    {
      label: 'Property Search',
      active: activeView === 'grid' || activeView === 'table',
      onClick: () => {
        onViewChange('grid');
        setMobileMenuOpen(false);
      }
    },
    {
      label: 'Open Houses',
      active: false,
      onClick: () => {
        onQuickOpenHouses?.();
        setMobileMenuOpen(false);
      }
    },
    {
      label: 'Island Map',
      active: activeView === 'map',
      onClick: () => {
        onViewChange('map');
        setMobileMenuOpen(false);
      }
    },
    {
      label: 'Market Stats',
      active: false,
      onClick: () => {
        onJumpToMarketStats?.();
        setMobileMenuOpen(false);
      }
    },
    {
      label: 'Live Hawaii Scan',
      active: false,
      onClick: () => {
        onOpenLiveScanner?.();
        setMobileMenuOpen(false);
      }
    }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#003B73] text-white border-b border-[#002850] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (single-line, zero taglines) */}
        <button
          onClick={() => onViewChange('grid')}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer focus:outline-none"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="4" fill="#FFFFFF" />
            <path d="M5 14.5L14 6.5L23 14.5V22H17.5V16H10.5V22H5V14.5Z" fill="#004C97" />
            <path d="M12.5 11H15.5V14H12.5V11Z" fill="#FFFFFF" />
          </svg>
          <span className="text-lg font-extrabold tracking-tight whitespace-nowrap text-white">
            TerraYeild <span className="font-normal text-sky-200">Hawaii</span>
          </span>
        </button>

        {/* Zone 2: Primary Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick}
              className={`h-16 px-1 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                item.active
                  ? 'border-white text-white'
                  : 'border-transparent text-sky-100 hover:text-white hover:border-sky-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              onClick={onOpenVault}
              className="px-4 py-2 rounded bg-white text-[#003B73] hover:bg-sky-50 text-xs font-bold whitespace-nowrap transition cursor-pointer"
            >
              My Account
            </button>
          ) : (
            <button
              onClick={signIn}
              className="px-4 py-2 rounded bg-white text-[#003B73] hover:bg-sky-50 text-xs font-bold whitespace-nowrap transition cursor-pointer"
            >
              Sign In
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded text-sky-100 hover:bg-[#004C97] transition cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#002D5A] border-t border-[#004C97] px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick}
              className="block w-full text-left px-3 py-2 text-sm font-semibold text-sky-100 hover:bg-[#004C97] hover:text-white rounded cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
