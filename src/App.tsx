import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayoutShell } from "./components/AppLayout";
import { skipAuth } from "./lib/authConfig";
import { useAuth } from "./hooks/useAuth";
import { useProfile } from "./hooks/useProfile";
import { ActivityPage } from "./pages/Activity";
import { Dashboard } from "./pages/Dashboard";
import { EnvironmentPage } from "./pages/Environment";
import { Login } from "./pages/Login";
import { NutritionPage } from "./pages/Nutrition";
import { ProfilePage } from "./pages/Profile";
import { Signup } from "./pages/Signup";
import { StressPage } from "./pages/Stress";

function ProtectedLayout() {
  const session = useAuth();
  const profile = useProfile(session?.user?.id);

  if (skipAuth) {
    return (
      <AppLayoutShell
        studentName={profile.full_name}
        rollNumber={profile.roll_number}
      />
    );
  }

  if (session === undefined) {
    return (
      <div className="sp-bg flex min-h-screen items-center justify-center">
        <p className="font-data animate-pulse tracking-[0.3em] text-[var(--accent-cyan)]">
          SYNCING SESSION…
        </p>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppLayoutShell
      studentName={profile.full_name}
      rollNumber={profile.roll_number}
    />
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/" element={<ProtectedLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="nutrition" element={<NutritionPage />} />
        <Route path="environment" element={<EnvironmentPage />} />
        <Route path="stress" element={<StressPage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}
