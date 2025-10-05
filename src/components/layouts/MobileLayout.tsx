"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface MobileLayoutProps {
  children: ReactNode;
  title?: string;
  showBackButton?: boolean;
  onBack?: () => void;
  rightAction?: ReactNode;
}

export function MobileLayout({
  children,
  title,
  showBackButton,
  onBack,
  rightAction,
}: MobileLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      {(title || showBackButton || rightAction) && (
        <motion.header 
          className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-200"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between px-4 h-14">
            <div className="flex items-center flex-1">
              {showBackButton && (
                <button
                  onClick={onBack}
                  className="mr-3 p-1 -ml-1 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg
                    className="w-6 h-6 text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
              )}
              {title && (
                <h1 className="font-semibold text-lg text-gray-900 truncate">
                  {title}
                </h1>
              )}
            </div>
            {rightAction && (
              <div className="flex items-center ml-4">{rightAction}</div>
            )}
          </div>
        </motion.header>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-lg px-4 py-4 pb-24">
          {children}
        </div>
      </main>
    </div>
  );
}