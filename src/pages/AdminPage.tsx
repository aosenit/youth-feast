import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Settings,
  Users,
  RefreshCw,
  Play,
  BarChart3,
  Plus,
  Trash2,
  Edit3,
  Save,
  X,
} from "lucide-react";
import { Card } from "../components/Card";
import { useApp, useAppActions } from "../context/AppContext";
import { useNotification } from "../context/NotificationContext";
import { supabase } from "../lib/supabase";

export function AdminPage() {
  const { state } = useApp();
  const { showToast, showModal } = useNotification();
  const {
    startMatching,
    updateEvent,
    createGiftItem,
    createFoodItem,
    deleteGiftItem,
    deleteFoodItem,
    resetPicks,
    resetMatches,
  } = useAppActions();
  const [newGiftItem, setNewGiftItem] = useState("");
  const [newFoodItem, setNewFoodItem] = useState("");
  const [editingEvent, setEditingEvent] = useState(false);
  const [eventForm, setEventForm] = useState({
    name: state.event?.name || "",
    total_slots: state.event?.total_slots || 50,
  });
  const [stats, setStats] = useState({
    totalRegistered: 0,
    totalPicked: 0,
    totalMatched: 0,
  });
  const [profiles, setProfiles] = useState<
    {
      id: string;
      full_name: string;
    }[]
  >([]);

  // Fetch profiles only once when component mounts
  useEffect(() => {
    const fetchProfiles = async () => {
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("*");
      setProfiles(profilesData || []);
    };

    fetchProfiles();
  }, []); // Empty dependency array - runs only once

  // Calculate stats when picks/matches change
  useEffect(() => {
    const totalRegistered = profiles.length;
    const totalPicked = state.numberPicks.length;
    const totalMatched = state.matches.length;

    setStats({ totalRegistered, totalPicked, totalMatched });
  }, [profiles.length, state.numberPicks.length, state.matches.length]);

  if (!state.user?.is_admin) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <div className="text-center py-8">
            <Settings className="w-12 h-12 text-coral-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-coral-800 mb-2">
              Access Denied
            </h2>
            <p className="text-coral-600">
              You need administrator privileges to access this page.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const handleStartMatching = async () => {
    const confirmed = await showModal({
      title: "Start Matching Process",
      message: "Start the matching process for all users?",
      confirmText: "Start Matching",
      cancelText: "Cancel",
      type: "info",
    });

    if (confirmed) {
      try {
        await startMatching();
        showToast("Matching completed successfully!", "success");
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Failed to start matching";
        showToast(message, "error");
      }
    }
  };

  const handleResetPicks = async () => {
    const confirmed = await showModal({
      title: "Reset All Picks",
      message:
        "Are you sure you want to reset all picks? This cannot be undone.",
      confirmText: "Reset Picks",
      cancelText: "Cancel",
      type: "danger",
    });

    if (confirmed) {
      try {
        await resetPicks();
        showToast("All picks have been reset.", "success");
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Failed to reset picks";
        showToast(message, "error");
      }
    }
  };

  const handleResetMatches = async () => {
    const confirmed = await showModal({
      title: "Reset All Matches",
      message:
        "Are you sure you want to reset all matches? This cannot be undone.",
      confirmText: "Reset Matches",
      cancelText: "Cancel",
      type: "danger",
    });

    if (confirmed) {
      try {
        await resetMatches();
        showToast("All matches have been reset.", "success");
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Failed to reset matches";
        showToast(message, "error");
      }
    }
  };

  const handleTogglePicking = async () => {
    if (!state.event) return;
    try {
      await updateEvent({ picking_enabled: !state.event.picking_enabled });
      const status = !state.event.picking_enabled ? "enabled" : "disabled";
      showToast(`Number picking has been ${status}.`, "success");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to update event";
      showToast(message, "error");
    }
  };

  const handleAddGiftItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGiftItem.trim()) return;

    try {
      await createGiftItem(newGiftItem.trim());
      setNewGiftItem("");
      showToast("Gift item added successfully!", "success");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to add gift item";
      showToast(message, "error");
    }
  };

  const handleAddFoodItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFoodItem.trim()) return;

    try {
      await createFoodItem(newFoodItem.trim());
      setNewFoodItem("");
      showToast("Food item added successfully!", "success");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to add food item";
      showToast(message, "error");
    }
  };

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateEvent({
        name: eventForm.name,
        total_slots: eventForm.total_slots,
      });
      setEditingEvent(false);
      showToast("Event updated successfully!", "success");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to update event";
      showToast(message, "error");
    }
  };

  const pickedCount = state.numberPicks.length;
  const totalCount = state.event?.total_slots || 0;
  const matchedCount = state.matches.length;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full mb-4 shadow-lg">
          <Settings className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-indigo-800 mb-2">
          Admin Dashboard
        </h1>
        <p className="text-indigo-600 text-lg">
          Manage the Love Feast matching process
        </p>
      </motion.div>

      {/* Statistics Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.05 }}
        className="mb-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 text-center">
            <h3 className="text-2xl font-bold text-coral-800">
              {stats.totalRegistered}
            </h3>
            <p className="text-coral-600">Total Registered</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 text-center">
            <h3 className="text-2xl font-bold text-coral-800">
              {stats.totalPicked}
            </h3>
            <p className="text-coral-600">Numbers Picked</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 text-center">
            <h3 className="text-2xl font-bold text-coral-800">
              {stats.totalMatched}
            </h3>
            <p className="text-coral-600">Matches Created</p>
          </div>
        </div>
      </motion.div>

      {/* Match Details Section */}
      {state.matches.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card>
            <h3 className="text-xl font-semibold text-coral-800 mb-4">
              Match Details
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {state.matches.map((match) => {
                const giver = profiles?.find((p) => p.id === match.giver_id);
                return (
                  <div
                    key={match.id}
                    className="flex justify-between items-center p-3 bg-coral-50 rounded-lg"
                  >
                    <div>
                      <span className="font-medium">
                        {giver?.full_name || "Unknown"}
                      </span>
                      <span className="text-coral-600 ml-2">
                        → Number {match.receiver_number}
                      </span>
                    </div>
                    <div className="text-sm text-coral-600">
                      {match.gift_item} | {match.food_item}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Event Settings */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-800">
              Event Settings
            </h3>
            <button
              onClick={() => setEditingEvent(!editingEvent)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {editingEvent ? (
                <X className="w-5 h-5" />
              ) : (
                <Edit3 className="w-5 h-5" />
              )}
            </button>
          </div>

          {editingEvent ? (
            <form onSubmit={handleUpdateEvent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Event Name
                </label>
                <input
                  type="text"
                  value={eventForm.name}
                  onChange={(e) =>
                    setEventForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Slots
                </label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={eventForm.total_slots}
                  onChange={(e) =>
                    setEventForm((prev) => ({
                      ...prev,
                      total_slots: parseInt(e.target.value),
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                  required
                />
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-200"
              >
                <Save className="w-4 h-4 inline mr-2" />
                Save Changes
              </button>
            </form>
          ) : (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Event Name:</span>
                <span className="font-semibold">{state.event?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Slots:</span>
                <span className="font-semibold">
                  {state.event?.total_slots}
                </span>
              </div>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Stats Overview */}
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Total Slots</p>
                <p className="text-2xl font-bold text-blue-800">{totalCount}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-blue-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Picked</p>
                <p className="text-2xl font-bold text-green-800">
                  {pickedCount}
                </p>
              </div>
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-600 text-sm font-medium">Available</p>
                <p className="text-2xl font-bold text-orange-800">
                  {totalCount - pickedCount}
                </p>
              </div>
              <RefreshCw className="w-8 h-8 text-orange-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Matched</p>
                <p className="text-2xl font-bold text-purple-800">
                  {matchedCount}
                </p>
              </div>
              <Play className="w-8 h-8 text-purple-600" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Admin Controls */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Process Controls
            </h3>
            <div className="space-y-4">
              <button
                onClick={handleTogglePicking}
                className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
                  state.event?.picking_enabled
                    ? "bg-gradient-to-r from-red-500 to-rose-500 text-white hover:shadow-lg"
                    : "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-lg"
                }`}
              >
                {state.event?.picking_enabled ? "Disable" : "Enable"} Number
                Picking
              </button>

              <button
                onClick={handleStartMatching}
                disabled={pickedCount === 0}
                className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
                  pickedCount > 0
                    ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:shadow-lg"
                    : "bg-gray-200 text-gray-500 cursor-not-allowed"
                }`}
              >
                <Play className="w-5 h-5 inline mr-2" />
                Start Matching Process
              </button>

              <button
                onClick={handleResetPicks}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-4 rounded-lg font-semibold hover:shadow-lg transition-all duration-200"
              >
                <RefreshCw className="w-5 h-5 inline mr-2" />
                Reset All Picks
              </button>

              <button
                onClick={handleResetMatches}
                className="w-full bg-gradient-to-r from-red-500 to-rose-500 text-white py-3 px-4 rounded-lg font-semibold hover:shadow-lg transition-all duration-200"
              >
                <Trash2 className="w-5 h-5 inline mr-2" />
                Reset All Matches
              </button>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              System Status
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Picking Enabled:</span>
                <span
                  className={`font-semibold ${
                    state.event?.picking_enabled
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {state.event?.picking_enabled ? "Yes" : "No"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">All Numbers Picked:</span>
                <span
                  className={`font-semibold ${
                    pickedCount === totalCount
                      ? "text-green-600"
                      : "text-orange-600"
                  }`}
                >
                  {pickedCount === totalCount ? "Yes" : "No"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Matches Created:</span>
                <span
                  className={`font-semibold ${
                    matchedCount > 0 ? "text-green-600" : "text-gray-600"
                  }`}
                >
                  {matchedCount > 0 ? "Yes" : "No"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Progress:</span>
                <span className="font-semibold text-coral-600">
                  {totalCount > 0
                    ? Math.round((pickedCount / totalCount) * 100)
                    : 0}
                  %
                </span>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Gift and Food Items Management */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Gift Items ({state.giftItems.length})
            </h3>

            <form onSubmit={handleAddGiftItem} className="mb-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newGiftItem}
                  onChange={(e) => setNewGiftItem(e.target.value)}
                  placeholder="Add new gift item..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-emerald-500 to-green-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>

            <div className="max-h-60 overflow-y-auto space-y-2">
              {state.giftItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between bg-gray-50 p-2 rounded-lg"
                >
                  <span className="text-sm">{item.name}</span>
                  <button
                    onClick={() => deleteGiftItem(item.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Card>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Food Items ({state.foodItems.length})
            </h3>

            <form onSubmit={handleAddFoodItem} className="mb-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newFoodItem}
                  onChange={(e) => setNewFoodItem(e.target.value)}
                  placeholder="Add new food item..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>

            <div className="max-h-60 overflow-y-auto space-y-2">
              {state.foodItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between bg-gray-50 p-2 rounded-lg"
                >
                  <span className="text-sm">{item.name}</span>
                  <button
                    onClick={() => deleteFoodItem(item.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
