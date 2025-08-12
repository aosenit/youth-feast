import React from "react";
import { Heart, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { useApp, useAppActions } from "../context/AppContext";
import { useNotification } from "../context/NotificationContext";

interface LayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
}

export function Layout({ children, showHeader = true }: LayoutProps) {
  const { state } = useApp();
  const actions = useAppActions();
  const { showModal } = useNotification();

  const handleLogout = async () => {
    const confirmed = await showModal({
      title: "Confirm Logout",
      message: "Are you sure you want to logout?",
      confirmText: "Logout",
      cancelText: "Cancel",
      type: "danger",
    });

    if (confirmed) {
      actions.signOut();
    }
  };

  return (
    <div className="min-h-screen bg-warm-gradient font-poppins">
      {showHeader && (
        <motion.header
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="backdrop-blur-sm bg-white/10 border-b border-white/20 sticky top-0 z-50"
        >
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-coral-500 to-rose-500 p-2 rounded-full">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-coral-600 to-rose-600 bg-clip-text text-transparent">
                MatchFeast
              </h1>
            </div>

            {state.user && (
              <div className="flex items-center space-x-4">
                {/* should an avatar with the initials on small screen */}
                <div className="w-8 h-8 rounded-full bg-coral-500 flex items-center justify-center md:hidden">
                  <span className="text-white font-bold">
                    {(() => {
                      const nameParts = state?.user?.full_name?.split(" ") || [];
                      const firstInitial = nameParts[0]?.[0]?.toUpperCase() || "";
                      const lastInitial = nameParts[1]?.[0]?.toUpperCase() || "";
                      return firstInitial + lastInitial;
                    })()}
                  </span>
                </div>
                <span className="text-coral-700 font-medium hidden md:inline">
                  {state.user.full_name}
                </span>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full hover:bg-white/20 text-coral-600 transition-colors duration-200"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </motion.header>
      )}

      <main className="relative z-10">{children}</main>
    </div>
  );
}
