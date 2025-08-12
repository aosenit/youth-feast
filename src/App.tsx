import { Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import { NotificationProvider } from "./context/NotificationContext";
import { PickNumberPage } from "./pages/PickNumberPage";
import { WaitingPage } from "./pages/WaitingPage";
import { MatchSelectionPage } from "./pages/MatchSelectionPage";
import { MatchRevealPage } from "./pages/MatchRevealPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AdminPage } from "./pages/AdminPage";
import { LoginPage } from "./pages/LoginPage";
import { AddAdminPage } from "./pages/AddAdminPage";
import { Layout } from "./components/Layout";

function AppContent() {
  const { user, authSession } = useApp();

  // If not authenticated, show login
  if (!authSession) {
    return <LoginPage />;
  }

  // If authenticated but no profile, redirect to profile creation
  if (!user) {
    return (
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/profile" replace />} />
      </Routes>
    );
  }

  // If user is admin, redirect to admin page
  if (user.is_admin) {
    return (
      <Layout>
        <Routes>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/add-admin" element={<AddAdminPage />} />
          {/* <Route path="/profile" element={<ProfilePage />} /> */}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Layout>
    );
  }

  return (
    <Layout>
      <Routes>
        {/* Main game flow */}
        <Route path="/" element={<GameFlowPage />} />

        {/* Other pages */}
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/add-admin" element={<AddAdminPage />} />

        {/* Redirect unknown routes to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

// Separate component for game flow logic
function GameFlowPage() {
  const { user, event, numberPicks, matches } = useApp();

  const userMatch = matches.find((match) => match.giver_id === user?.id);
  if (userMatch) {
    return <MatchRevealPage />;
  }

  const userPick = numberPicks.find((pick) => pick.user_id === user?.id);
  if (userPick) {
    // Check if all slots are taken
    const totalSlots = event?.total_slots || 0;
    const allSlotsTaken = numberPicks.length >= totalSlots;

    if (allSlotsTaken) {
      // All slots taken, user should pick their match
      return <MatchSelectionPage />;
    } else {
      // Still waiting for more people to pick numbers
      return <WaitingPage />;
    }
  }

  return <PickNumberPage />;
}

function App() {
  return (
    <AppProvider>
      <NotificationProvider>
        <AppContent />
      </NotificationProvider>
    </AppProvider>
  );
}

export default App;
