import React from 'react';
import { GraduationCap, Bell, User as UserIcon, Search } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onHome: () => void;
  onSearch: (query: string) => void;
  notificationCount: number;
  onClearNotifications: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onHome, onSearch, notificationCount, onClearNotifications }) => {
  return (
    <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={onHome}>
            <div className="bg-orange-500 p-2 rounded-lg mr-2">
              <GraduationCap size={24} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">StudySync</span>
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full text-slate-400 focus-within:text-slate-600">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border-none rounded-md leading-5 bg-slate-800 text-slate-100 placeholder-slate-400 focus:outline-none focus:bg-slate-700 focus:ring-1 focus:ring-orange-500 sm:text-sm"
                placeholder="Търси курсове, групи или теми..."
                onChange={(e) => onSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            <button 
              className="p-2 rounded-full hover:bg-slate-800 relative transition-colors"
              onClick={onClearNotifications}
            >
              <Bell size={20} className={notificationCount > 0 ? 'text-white' : 'text-slate-400'} />
              {notificationCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 ring-2 ring-slate-900 text-[10px] font-bold">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </button>
            
            <div className="flex items-center space-x-3 pl-4 border-l border-slate-700">
              {user ? (
                <>
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-white">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.major}</p>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-slate-700 flex items-center justify-center border-2 border-orange-500 overflow-hidden">
                     <img src={user.avatar} alt="User" className="h-full w-full object-cover" />
                  </div>
                </>
              ) : (
                <span className="text-sm text-slate-400 italic">Режим Гост</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;