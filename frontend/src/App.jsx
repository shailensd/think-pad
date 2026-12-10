import { Routes, Route, Navigate } from "react-router";
import { LoaderIcon } from "lucide-react";
import { useAuth } from "./context/authState";
import AuthPage from "./pages/AuthPage";
import VerifyPage from "./pages/VerifyPage";
import VerifyPending from "./pages/VerifyPending";

import Layout from "./components/Layout";
import TodayPage from "./pages/TodayPage";
import PlanPage from "./pages/PlanPage";
import CreatePage from "./pages/CreatePage";
import NoteDetailPage from "./pages/NoteDetailPage";
import HomePage from "./pages/HomePage";
import NotFound from "./pages/NotFound";

const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><LoaderIcon className="animate-spin size-8" aria-label="Loading" /></div>;
  }
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }
  if (!user.verified) {
    return (
      <Routes>
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="*" element={<VerifyPending />} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route path="/verify" element={<Navigate to="/" replace />} />
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/register" element={<Navigate to="/" replace />} />
      <Route element={<Layout />}>
        <Route path="/" element={<TodayPage />} />
        <Route path="/week" element={<PlanPage period="week" />} />
        <Route path="/month" element={<PlanPage period="month" />} />
        <Route path="/year" element={<PlanPage period="year" />} />
        <Route path="/notes" element={<HomePage />} />
        <Route path="/create" element={<CreatePage />} />
        <Route path="/note/:id" element={<NoteDetailPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
