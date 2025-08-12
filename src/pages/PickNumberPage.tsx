import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Gift, AlertCircle, Check } from "lucide-react";
import { Card } from "../components/Card";
import { useApp, useAppActions } from "../context/AppContext";
import { useNotification } from "../context/NotificationContext";

export function PickNumberPage() {
  const { state } = useApp();
  const { pickNumber } = useAppActions();
  const { showToast, showModal } = useNotification();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePickNumber = async (number: number) => {
    if (!state.event?.picking_enabled) {
      showToast("Number picking is currently disabled", "info");
      return;
    }

    if (isSubmitting) return;

    const confirmed = await showModal({
      title: "Confirm Number Pick",
      onConfirm: () => {},
      message: `Are you sure you want to pick number ${number}?`,
      confirmText: "Pick Number",
      type: "info",
    });

    if (confirmed) {
      setIsSubmitting(true);
      try {
        await pickNumber(number);
        showToast("Number picked successfully!", "success");
      } catch (error) {
        showToast(
          error instanceof Error
            ? error.message
            : "Failed to pick number. Please try again.",
          "error"
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (!state.event) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <div className="text-center py-8">
            <AlertCircle className="w-12 h-12 text-coral-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-coral-800 mb-2">
              No Event Found
            </h2>
            <p className="text-coral-600">
              Please contact an administrator to set up the event.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const pickedCount = state.numberPicks.length;
  const totalCount = state.event.total_slots;
  const userPick = state.numberPicks.find(
    (pick) => pick.user_id === state.user?.id
  );

  if (!totalCount || totalCount <= 0) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <p className="text-center text-coral-700">
            Invalid number of slots defined. Please contact admin.
          </p>
        </Card>
      </div>
    );
  }

  const availableNumbers = Array.from({ length: totalCount }, (_, i) => i + 1);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-coral-800 mb-4">
          Choose Your Number
        </h1>
        <p className="text-coral-600 text-lg mb-6">
          Pick a number to join the {state.event.name} matching experience
        </p>

        {!state.event.picking_enabled && (
          <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-lg mb-6 inline-block">
            <AlertCircle className="w-4 h-4 inline mr-2" />
            {"Number picking is currently disabled"}
          </div>
        )}

        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-coral-700">Available</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gray-400 rounded"></div>
            <span className="text-coral-700">Taken</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-coral-500 rounded"></div>
            <span className="text-coral-700">Your Pick</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Users className="w-6 h-6 text-coral-600" />
              <div>
                <h3 className="font-semibold text-coral-800">Progress</h3>
                <p className="text-sm text-coral-600">
                  {pickedCount} of {totalCount} numbers picked
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-coral-800">
                {Math.round((pickedCount / totalCount) * 100)}%
              </div>
              <div className="w-24 h-2 bg-coral-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(pickedCount / totalCount) * 100}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-gradient-to-r from-coral-500 to-rose-500"
                />
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {userPick && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-8"
        >
          <Card className="bg-gradient-to-r from-coral-50 to-rose-50 border-coral-200">
            <div className="flex items-center space-x-4">
              <div className="bg-coral-500 p-3 rounded-full">
                <Check className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-coral-800">
                  Number Selected!
                </h3>
                <p className="text-coral-600">
                  You picked number{" "}
                  <span className="font-bold">{userPick.number}</span>
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      <Card>
        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
          {availableNumbers.map((number, index) => {
            const isUserPick = userPick?.number === number;
            const isTaken = state.numberPicks.some(
              (pick) => pick.number === number
            );
            const isAvailable = !isTaken;
            const canPick =
              isAvailable && !userPick && state.event?.picking_enabled;

            return (
              <motion.button
                key={number}
                aria-label={`Pick number ${number}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.01 }}
                whileHover={canPick ? { scale: 1.1 } : undefined}
                whileTap={canPick ? { scale: 0.95 } : undefined}
                onClick={() => handlePickNumber(number)}
                disabled={!canPick}
                className={`
                  aspect-square rounded-xl font-semibold text-sm transition-all duration-200
                  ${
                    isUserPick
                      ? "bg-gradient-to-r from-coral-500 to-rose-500 text-white shadow-lg animate-pulse"
                      : isAvailable
                      ? "bg-green-500 text-white hover:bg-green-600 hover:shadow-md"
                      : "bg-gray-300 text-gray-600 cursor-not-allowed"
                  }
                  ${!state.event?.picking_enabled ? "opacity-50" : ""}
                `}
              >
                {number}
              </motion.button>
            );
          })}
        </div>
      </Card>

      {userPick && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Gift className="w-6 h-6 text-amber-600" />
              <h3 className="text-lg font-semibold text-amber-800">
                What's Next?
              </h3>
            </div>
            <p className="text-amber-700 mb-4">
              Great! You've agreed to be matched and provide a gift or food
              item. Once all numbers are picked, the admin will start the
              matching process.
            </p>
            <div className="text-sm text-amber-600">
              Wait for others to pick their numbers...
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
