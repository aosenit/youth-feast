import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "../components/Card";
import { useNotification } from "../context/NotificationContext";
import { supabase } from "../lib/supabase";

export function AddAdminPage() {
  const { showToast } = useNotification();
  const [pin, setPin] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    groupId: "",
    email: "",
    password: "",
  });
  const [isCreating, setIsCreating] = useState(false);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "1212") {
      setIsAuthenticated(true);
    } else {
      alert("Incorrect PIN");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (pin !== "1234") {
      showToast("Incorrect PIN", "error");
      return;
    }
    setIsCreating(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (error) throw error;

      if (data.user) {
        const { error: profileError } = await supabase.from("profiles").insert({
          id: data.user.id,
          username: formData.username,
          full_name: formData.fullName,
          group_id: formData.groupId,
          is_admin: true,
        });

        if (profileError) throw profileError;
      }
      alert("Admin created successfully!");
      setFormData({
        username: "",
        fullName: "",
        groupId: "",
        email: "",
        password: "",
      });
    } catch (error) {
      console.error("Error creating admin:", error);
      alert("Error creating admin. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <form onSubmit={handlePinSubmit} className="space-y-4">
              <h2 className="text-2xl font-bold text-center text-coral-800">
                Enter PIN
              </h2>
              <div>
                <label className="block text-sm font-medium text-coral-700 mb-1">
                  PIN
                </label>
                <input
                  type="password"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full px-3 py-2 border border-coral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                  placeholder="Enter PIN"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-coral-500 to-rose-500 text-white py-2 px-4 rounded-lg hover:from-coral-600 hover:to-rose-600 transition-all duration-200"
              >
                Authenticate
              </button>
            </form>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-coral-800">
              Add New Admin
            </h2>
            <div>
              <label className="block text-sm font-medium text-coral-700 mb-1">
                Username
              </label>
              <input
                type="text"
                required
                value={formData.username}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
                className="w-full px-3 py-2 border border-coral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                placeholder="Enter username"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-coral-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="w-full px-3 py-2 border border-coral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                placeholder="Enter full name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-coral-700 mb-1">
                Group ID
              </label>
              <input
                type="text"
                required
                value={formData.groupId}
                onChange={(e) =>
                  setFormData({ ...formData, groupId: e.target.value })
                }
                className="w-full px-3 py-2 border border-coral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                placeholder="Enter group ID"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-coral-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-3 py-2 border border-coral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                placeholder="Enter email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-coral-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-3 py-2 border border-coral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                placeholder="Enter password"
              />
            </div>
            <button
              type="submit"
              disabled={isCreating}
              className="w-full bg-gradient-to-r from-coral-500 to-rose-500 text-white py-2 px-4 rounded-lg hover:from-coral-600 hover:to-rose-600 transition-all duration-200 disabled:opacity-50"
            >
              {isCreating ? "Creating Admin..." : "Create Admin"}
            </button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
