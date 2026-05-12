import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BedDouble, 
  Users, 
  CalendarDays, 
  FileText, 
  TrendingUp, 
  X,
  LogOut
} from 'lucide-react';
import useAuth from '../../store/useAuth';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/reservations', icon: CalendarDays, label: 'Reservations' },
  { path: '/rooms', icon: BedDouble, label: 'Rooms' },
  { path: '/guests', icon: Users, label: 'Guests' },
  { path: '/invoices', icon: FileText, label: 'Invoices' },
  { path: '/predictor', icon: TrendingUp, label: 'Predictor' },
];

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  const { logout, user } = useAuth();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-navy-900 border-r border-white/5 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex lg:flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-6 h-20 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-terracotta flex items-center justify-center font-bold text-lg shadow-[0_0_15px_rgba(201,123,90,0.5)]">
              TS
            </div>
            <span className="text-xl font-semibold tracking-wide text-white">TerraSuite</span>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-terracotta/10 text-terracotta border border-terracotta/20 shadow-[inset_0_0_20px_rgba(201,123,90,0.05)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon 
                  size={20} 
                  className={`transition-colors ${isActive ? 'text-terracotta' : 'group-hover:text-white'}`} 
                />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5 mt-auto">
          <div className="flex items-center justify-between px-2 py-3 bg-white/5 rounded-xl border border-white/5">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-white">{user?.full_name || 'Staff User'}</span>
              <span className="text-xs text-slate-400 capitalize">{user?.role || 'Role'}</span>
            </div>
            <button 
              onClick={logout}
              className="p-2 text-slate-400 hover:text-terracotta hover:bg-terracotta/10 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
