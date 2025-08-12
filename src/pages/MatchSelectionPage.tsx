import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Gift } from "lucide-react";
import { Card } from "../components/Card";
import { useApp, useAppActions } from "../context/AppContext";
import { useNotification } from "../context/NotificationContext";

export function MatchSelectionPage() {
  const { state } = useApp();
  const { selectMatch } = useAppActions();
  const { showToast } = useNotification();
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [selectedGift, setSelectedGift] = useState<string>("");
  const [selectedFood, setSelectedFood] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userPick = state.numberPicks.find(
    (pick) => pick.user_id === state.user?.id
  );
  const userMatch = state.matches.find(
    (match) => match.giver_id === state.user?.id
  );

  // Get available numbers (not self, not already matched)
  const takenNumbers = state.matches.map((match) => match.receiver_number);
  const availableNumbers = state.numberPicks
    .filter(
      (pick) =>
        pick.number !== userPick?.number && // Not self
        !takenNumbers.includes(pick.number) // Not already taken
    )
    .map((pick) => pick.number)
    .sort((a, b) => a - b);

  const handleSubmitMatch = async () => {
    if (!selectedNumber || !selectedGift || !selectedFood) return;

    setIsSubmitting(true);
    try {
      await selectMatch({
        receiver_number: selectedNumber,
        gift_item: selectedGift,
        food_item: selectedFood,
      });
    } catch (error: any) {
      console.log("Failed to select match:", error);
      showToast(
        `Failed to select match: ${error.message || "Please try again."}`,
        "error"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (userMatch) {
    // User has already made their selection
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <h2 className="text-2xl font-bold text-green-800 mb-4">
            ✅ Match Selected!
          </h2>
          <p>
            You've chosen to give to{" "}
            <strong>Number {userMatch.receiver_number}</strong>
          </p>
          <p>Gift: {userMatch.gift_item}</p>
          <p>Food: {userMatch.food_item}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-coral-800 mb-4">
          Choose Your Match
        </h1>
        <p className="text-coral-600 text-lg">
          Pick someone to give your love feast gifts to!
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Number Selection */}
        <Card>
          <h3 className="text-xl font-semibold text-coral-800 mb-4">
            <Users className="w-6 h-6 inline mr-2" />
            Choose Recipient
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {availableNumbers.map((number) => (
              <button
                key={number}
                onClick={() => setSelectedNumber(number)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  selectedNumber === number
                    ? "border-coral-500 bg-coral-100 text-coral-800"
                    : "border-gray-200 hover:border-coral-300"
                }`}
              >
                #{number}
              </button>
            ))}
          </div>
          {availableNumbers.length === 0 && (
            <p className="text-gray-500 text-center py-4">
              No available recipients at the moment
            </p>
          )}
        </Card>

        {/* Gift Selection */}
        <Card>
          <h3 className="text-xl font-semibold text-coral-800 mb-4">
            <Gift className="w-6 h-6 inline mr-2" />
            Choose Gifts
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-coral-700 mb-2">
                Gift Item
              </label>
              <select
                value={selectedGift}
                onChange={(e) => setSelectedGift(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
              >
                <option value="">Select a gift...</option>
                {state.giftItems.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-coral-700 mb-2">
                Food Item
              </label>
              <select
                value={selectedFood}
                onChange={(e) => setSelectedFood(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
              >
                <option value="">Select food...</option>
                {state.foodItems.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>
      </div>

      {/* Submit Button */}
      <div className="text-center mt-8">
        <button
          onClick={handleSubmitMatch}
          disabled={
            !selectedNumber || !selectedGift || !selectedFood || isSubmitting
          }
          className={`px-8 py-4 rounded-2xl font-bold text-xl transition-all ${
            selectedNumber && selectedGift && selectedFood && !isSubmitting
              ? "bg-gradient-to-r from-coral-500 to-rose-500 text-white hover:shadow-lg"
              : "bg-gray-200 text-gray-500 cursor-not-allowed"
          }`}
        >
          {isSubmitting ? "Selecting..." : "Confirm My Match"}
        </button>
      </div>
    </div>
  );
}
