import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Gift, ChefHat, Sparkles, RefreshCw } from 'lucide-react';
import { Card } from '../components/Card';
import { useApp } from '../context/AppContext';

export function MatchRevealPage() {
  const { state } = useApp();
  const [isRevealed, setIsRevealed] = useState(false);

  const userPick = state.numberPicks.find(pick => pick.user_id === state.user?.id);
  const userMatch = state.matches.find(match => match.giver_id === state.user?.id);

  const handleReveal = () => {
    setIsRevealed(true);
  };

  if (!userMatch) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <div className="text-center py-8">
            <Heart className="w-12 h-12 text-coral-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-coral-800 mb-2">No Match Yet</h2>
            <p className="text-coral-600">
              Your match hasn't been created yet. Please wait for the admin to start the matching process.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  if (!isRevealed) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0] 
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity,
              repeatType: "reverse" 
            }}
            className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-r from-coral-500 via-rose-500 to-coral-600 rounded-full mb-8 shadow-2xl"
          >
            <Heart className="w-16 h-16 text-white" />
          </motion.div>

          <h1 className="text-5xl font-bold text-coral-800 mb-4">
            Your Match Awaits!
          </h1>
          <p className="text-coral-600 text-xl mb-8">
            The stars have aligned, and destiny calls...
          </p>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleReveal}
            className="bg-gradient-to-r from-coral-500 to-rose-500 text-white font-bold text-2xl px-12 py-6 rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 animate-glow"
          >
            <Sparkles className="w-8 h-8 inline mr-3" />
            Reveal My Match
            <Sparkles className="w-8 h-8 inline ml-3" />
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 2 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-coral-500 to-rose-500 rounded-full mb-6 shadow-lg"
        >
          <Heart className="w-10 h-10 text-white" />
        </motion.div>
        
        <h1 className="text-4xl font-bold text-coral-800 mb-4">
          🎉 Your Perfect Match! 🎉
        </h1>
        <p className="text-coral-600 text-lg">
          Here's who you're matched with and what you need to bring to the feast
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-br from-coral-50 to-rose-50 border-coral-200 h-full">
            <div className="text-center">
              <div className="bg-gradient-to-r from-coral-500 to-rose-500 p-4 rounded-full inline-flex mb-4">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-coral-800 mb-2">Your Number</h3>
              <div className="text-6xl font-bold text-coral-600 mb-2">
                #{userPick?.number}
              </div>
              <p className="text-coral-600">That's you!</p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200 h-full">
            <div className="text-center">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="bg-gradient-to-r from-rose-500 to-pink-500 p-4 rounded-full inline-flex mb-4"
              >
                <Sparkles className="w-8 h-8 text-white" />
              </motion.div>
              <h3 className="text-2xl font-bold text-rose-800 mb-2">Your Match</h3>
              <div className="text-6xl font-bold text-rose-600 mb-2">
                #{userMatch.receiver_number}
              </div>
              <p className="text-rose-600">Your special someone!</p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200 h-full">
            <div className="text-center">
              <div className="bg-gradient-to-r from-amber-500 to-yellow-500 p-4 rounded-full inline-flex mb-4">
                <RefreshCw className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-800 mb-2">Connection</h3>
              <p className="text-amber-600 text-sm leading-relaxed">
                You'll give to <strong>#{userMatch.receiver_number}</strong><br/>
                and receive from someone else!
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200">
            <div className="flex items-center space-x-4 mb-6">
              <div className="bg-gradient-to-r from-emerald-500 to-green-500 p-3 rounded-full">
                <Gift className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-emerald-800">Gift to Give</h3>
            </div>
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1 }}
              className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-emerald-100"
            >
              <div className="text-center">
                <div className="text-3xl mb-3">🎁</div>
                <h4 className="text-xl font-semibold text-emerald-800 mb-2">
                  {userMatch.gift_item}
                </h4>
                <p className="text-emerald-600 text-sm">
                  Prepare this special gift for number #{userMatch.receiver_number}
                </p>
              </div>
            </motion.div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
            <div className="flex items-center space-x-4 mb-6">
              <div className="bg-gradient-to-r from-orange-500 to-red-500 p-3 rounded-full">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-orange-800">Food to Bring</h3>
            </div>
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-orange-100"
            >
              <div className="text-center">
                <div className="text-3xl mb-3">🍽️</div>
                <h4 className="text-xl font-semibold text-orange-800 mb-2">
                  {userMatch.food_item}
                </h4>
                <p className="text-orange-600 text-sm">
                  Share this delicious dish with everyone at the feast
                </p>
              </div>
            </motion.div>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="mt-8 text-center"
      >
        <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
          <h3 className="text-2xl font-bold text-purple-800 mb-4">
            🌟 Ready for the Love Feast! 🌟
          </h3>
          <p className="text-purple-600 mb-4">
            You're all set! Remember to bring your gift for number #{userMatch.receiver_number} 
            and your delicious {userMatch.food_item} to share with everyone.
          </p>
          <div className="text-sm text-purple-500">
            The feast will be unforgettable with your contribution! ✨
          </div>
        </Card>
      </motion.div>
    </div>
  );
}