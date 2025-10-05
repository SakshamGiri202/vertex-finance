"use client";

import { motion } from "framer-motion";
import { RiDashboardLine, RiMoneyDollarCircleLine, RiHandCoinLine, RiStore3Line } from "react-icons/ri";

type Tab = "dashboard" | "lend" | "borrow" | "marketplace";

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs = [
  {
    id: "dashboard" as Tab,
    label: "Dashboard",
    icon: RiDashboardLine,
  },
  {
    id: "lend" as Tab,
    label: "Lend",
    icon: RiMoneyDollarCircleLine,
  },
  {
    id: "borrow" as Tab,
    label: "Borrow",
    icon: RiHandCoinLine,
  },
  {
    id: "marketplace" as Tab,
    label: "Crypto",
    icon: RiStore3Line,
  },
];

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-50"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Background blur effect */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-lg" />
      
      {/* Bottom safe area for mobile */}
      <div className="w-full h-[env(safe-area-inset-bottom)] bg-white/80 backdrop-blur-lg" />

      {/* Navigation content */}
      <nav className="relative max-w-lg mx-auto px-2 py-1 flex items-center justify-around">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`relative flex flex-col items-center py-2 px-4 group touch-none select-none`}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
          >
            <div className="relative">
              <tab.icon
                className={`text-[22px] transition-all duration-200 ${
                  activeTab === tab.id 
                    ? "text-blue-600 transform scale-110" 
                    : "text-gray-600 group-hover:text-gray-900"
                }`}
              />
              {activeTab === tab.id && (
                <motion.div
                  layoutId="iconGlow"
                  className="absolute inset-0 bg-blue-100 rounded-full -z-10 blur-sm"
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  initial={false}
                />
              )}
            </div>
            <span
              className={`text-[10px] font-medium mt-1 transition-colors ${activeTab === tab.id ? "text-blue-600" : "text-gray-600 group-hover:text-gray-900"}`}
            >
              {tab.label}
            </span>
            
            {/* Active indicator */}
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeTab"
                className="absolute -bottom-2 left-1/2 w-12 h-1 bg-blue-600 rounded-full"
                initial={false}
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 30
                }}
                style={{
                  translateX: "-50%"
                }}
              />
            )}
          </motion.button>
        ))}

        {/* Divider line */}
        <div className="absolute top-0 left-4 right-4 h-[1px] bg-gray-200" />
      </nav>
    </motion.div>
  );
}