import { Routes, Route } from "react-router";

import Layout from "./components/Layout";
import TodayPage from "./pages/TodayPage";
import PlanPage from "./pages/PlanPage";
import CreatePage from "./pages/CreatePage";
import NoteDetailPage from "./pages/NoteDetailPage";
import HomePage from "./pages/HomePage";
import NotFound from "./pages/NotFound";

const App = () => {
  return (
    <Routes>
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
