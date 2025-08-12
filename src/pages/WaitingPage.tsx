import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Users, Sparkles } from 'lucide-react';
import { Card } from '../components/Card';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

export function WaitingPage() {
  const { state } = useApp();
  const navigate = useNavigate();

  if (!state.event) return null;

  const userPick = state.numberPicks.find(pick => pick.user_id === state.user?.id);
  const userMatch = state.matches.find(match => match.giver_id === state.user?.id);
  const pickedCount = state.numberPicks.length;
  const totalCount = state.event.total_slots;
  const allPicked = pickedCount === totalCount;
  const matchesAvailable = state.matches.length > 0;

  const handleViewMatch = () => {
    // Simply navigate to root - App.tsx routing logic will handle the redirect
    navigate('/', { replace: true });
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-coral-500 to-rose-500 rounded-full mb-6 shadow-lg"
        >
          <Heart className="w-10 h-10 text-white" />
        </motion.div>
        
        <h1 className="text-4xl font-bold text-coral-800 mb-4">
          {matchesAvailable ? "Matches Ready!" : allPicked ? "Ready for Magic!" : "Gathering Everyone..."}
        </h1>
        <p className="text-coral-600 text-lg">
          {matchesAvailable 
            ? "Your match has been created! Click below to reveal your special someone." 
            : allPicked 
            ? "All numbers have been picked! Waiting for admin to start matching." 
            : "Waiting for everyone to pick their numbers before we begin matching."
          }
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card>
          <div className="flex items-center space-x-4 mb-4">
            <Users className="w-6 h-6 text-coral-600" />
            <h3 className="text-xl font-semibold text-coral-800">Your Status</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-coral-600">Your Number:</span>
              <span className="font-bold text-coral-800 text-xl">
                #{userPick?.number || 'Not picked'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-coral-600">Status:</span>
              <span className="capitalize font-medium text-coral-700">
                {userMatch ? 'Matched' : userPick ? 'Picked' : 'Waiting'}
              </span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center space-x-4 mb-4">
            <Sparkles className="w-6 h-6 text-coral-600" />
            <h3 className="text-xl font-semibold text-coral-800">Group Progress</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-coral-600">Numbers Picked:</span>
              <span className="font-bold text-coral-800">
                {pickedCount}/{totalCount}
              </span>
            </div>
            <div className="w-full h-3 bg-coral-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(pickedCount / totalCount) * 100}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-coral-500 to-rose-500"
              />
            </div>
            <div className="text-center text-sm text-coral-600">
              {Math.round((pickedCount / totalCount) * 100)}% Complete
            </div>
            {matchesAvailable && (
              <div className="text-center text-sm text-green-600 font-medium">
                ✨ Matches Created: {state.matches.length}
              </div>
            )}
          </div>
        </Card>
      </div>

      {matchesAvailable ? (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="mb-6"
            >
              <h2 className="text-2xl font-bold text-green-800 mb-2">
                🎉 Your Match is Ready! 🎉
              </h2>
              <p className="text-green-600 mb-6">
                The matching process is complete. Click below to discover your special someone!
              </p>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleViewMatch}
                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold text-xl px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Sparkles className="w-6 h-6 inline mr-2" />
                View My Match
                <Sparkles className="w-6 h-6 inline ml-2" />
              </motion.button>
            </motion.div>
          </Card>
        </motion.div>
      ) : allPicked ? (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <Card className="bg-gradient-to-r from-coral-50 to-rose-50 border-coral-200">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="mb-6"
            >
              <h2 className="text-2xl font-bold text-coral-800 mb-2">
                🎉 All Numbers Picked! 🎉
              </h2>
              <p className="text-coral-600">
                Everyone has joined the feast. Waiting for admin to start matching!
              </p>
            </motion.div>

            <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-lg">
              <p className="text-sm">
                The admin will start the matching process soon. You'll be notified when your match is ready!
              </p>
            </div>
          </Card>
        </motion.div>
      ) : (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <Card>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 mx-auto mb-4 border-4 border-coral-500 border-t-transparent rounded-full"
            />
            <h3 className="text-xl font-semibold text-coral-800 mb-2">
              Patience, Sweet Soul...
            </h3>
            <p className="text-coral-600 mb-4">
              We're waiting for {totalCount - pickedCount} more people to pick their numbers.
            </p>
            <p className="text-sm text-coral-500">
              The matching will begin once everyone has joined!
            </p>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
