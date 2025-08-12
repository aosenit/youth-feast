import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, ChefHat, Clock, Gift, Heart, User } from "lucide-react";
import { Card } from "../components/Card";
import { useApp, useAppActions } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

export function ProfilePage() {
  const { createProfile } = useAppActions();
  const { state } = useApp();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    groupId: "",
  });
  const [isCreating, setIsCreating] = useState(false);

  // If no user profile exists, show profile creation form
  if (!state.user && state.authSession) {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsCreating(true);
      try {
        await createProfile({
          id: state.authSession!.user.id,
          username: formData.username,
          full_name: formData.fullName,
          group_id: formData.groupId,
        });
        // The AppContext will handle reloading the user state
      } catch (error) {
        console.error("Error creating profile:", error);
        alert("Error creating profile. Please try again.");
      } finally {
        setIsCreating(false);
      }
    };

    return (
      <div className="min-h-screen bg-warm-gradient font-poppins flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-coral-500 to-rose-500 rounded-full mb-4">
              <User className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-coral-800 mb-2">
              Complete Your Profile
            </h1>
            <p className="text-coral-600">
              Please fill in your details to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="Enter your username"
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
                placeholder="Enter your full name"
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
                placeholder="Enter your group ID"
              />
            </div>

            <button
              type="submit"
              disabled={isCreating}
              className="w-full bg-gradient-to-r from-coral-500 to-rose-500 text-white py-2 px-4 rounded-lg hover:from-coral-600 hover:to-rose-600 transition-all duration-200 disabled:opacity-50"
            >
              {isCreating ? "Creating Profile..." : "Create Profile"}
            </button>
          </form>
        </Card>
      </div>
    );
  }

  if (!state.user) return null;

  const userPick = state.numberPicks.find(
    (pick) => pick.user_id === state.user?.id
  );
  const userMatch = state.matches.find(
    (match) => match.giver_id === state.user?.id
  );

  const getStatus = () => {
    if (userMatch) return "matched";
    if (userPick) return "picked";
    return "waiting";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "matched":
        return "text-green-600 bg-green-50 border-green-200";
      case "picked":
        return "text-coral-600 bg-coral-50 border-coral-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "matched":
        return <CheckCircle className="w-5 h-5" />;
      case "picked":
        return <Heart className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const status = getStatus();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-coral-500 to-rose-500 rounded-full mb-4 shadow-lg">
          <User className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-coral-800 mb-2">Your Profile</h1>
        <p className="text-coral-600 text-lg">
          Everything about your Love Feast journey
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <div className="flex items-center space-x-4 mb-6">
              <User className="w-6 h-6 text-coral-600" />
              <h3 className="text-xl font-semibold text-coral-800">
                Personal Info
              </h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-coral-600">
                  Full Name
                </label>
                <div className="text-lg font-semibold text-coral-800">
                  {state.user.full_name}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-coral-600">
                  Username
                </label>
                <div className="text-lg font-semibold text-coral-800">
                  @{state.user.username}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-coral-600">
                  Group ID
                </label>
                <div className="text-lg font-semibold text-coral-800">
                  {state.user.group_id}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-coral-600">
                  Status
                </label>
                <div
                  className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                    status
                  )}`}
                >
                  {getStatusIcon(status)}
                  <span className="capitalize">{status}</span>
                </div>
              </div>
              {state.user.is_admin && (
                <div>
                  <label className="text-sm font-medium text-coral-600">
                    Role
                  </label>
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium bg-purple-50 border border-purple-200 text-purple-600">
                    <span>Administrator</span>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <div className="flex items-center space-x-4 mb-6">
              <Heart className="w-6 h-6 text-coral-600" />
              <h3 className="text-xl font-semibold text-coral-800">
                Match Details
              </h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-coral-600">
                  Your Number
                </label>
                <div className="text-3xl font-bold text-coral-800">
                  {userPick ? `#${userPick.number}` : "Not picked"}
                </div>
              </div>
              {userMatch && (
                <div>
                  <label className="text-sm font-medium text-coral-600">
                    Matched With
                  </label>
                  <div className="text-3xl font-bold text-rose-600">
                    #{userMatch.receiver_number}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      {userMatch && (
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200">
              <div className="flex items-center space-x-4 mb-4">
                <div className="bg-gradient-to-r from-emerald-500 to-green-500 p-2 rounded-full">
                  <Gift className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-emerald-800">
                  Your Gift Assignment
                </h3>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-emerald-100">
                <div className="text-center">
                  <div className="text-2xl mb-2">🎁</div>
                  <div className="font-semibold text-emerald-800">
                    {userMatch.gift_item}
                  </div>
                  <div className="text-sm text-emerald-600 mt-1">
                    For number #{userMatch.receiver_number}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
              <div className="flex items-center space-x-4 mb-4">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 p-2 rounded-full">
                  <ChefHat className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-orange-800">
                  Your Food Assignment
                </h3>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-orange-100">
                <div className="text-center">
                  <div className="text-2xl mb-2">🍽️</div>
                  <div className="font-semibold text-orange-800">
                    {userMatch.food_item}
                  </div>
                  <div className="text-sm text-orange-600 mt-1">
                    To share with everyone
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      )}

      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200 rounded-none">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-purple-800 mb-4">
              {status === "matched"
                ? "🎉 Ready for the Feast!"
                : "⏳ Journey in Progress"}
            </h3>
            <p className="text-purple-600 mb-4">
              {status === "matched"
                ? "You're all set for an amazing Love Feast experience! Don't forget to bring your gift and food item."
                : status === "picked"
                ? "You've picked your number! Wait for the admin to start matching."
                : "Complete your profile by picking a number to get started."}
            </p>
            {status === "matched" && (
              <div className="text-sm text-purple-500">
                The feast will be even more special with your contribution! ✨
              </div>
            )}
          </div>
        </Card>

        <div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            onTapStart={() => {
              return { scale: 0.98 };
            }}
            onClick={() => navigate("/")}
            className="w-full bg-gradient-to-r from-coral-500 to-rose-500 text-white font-semibold py-3 px-6  shadow-lg hover:shadow-xl transition-all duration-300"
          >
            Continue to MatchFeast
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
