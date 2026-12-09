import { Routes, Route } from "react-router";

import Layout from "./components/Layout";
import TodayPage from "./pages/TodayPage";
import PlanPage from "./pages/PlanPage";
import CreatePage from "./pages/CreatePage";
import NoteDetailPage from "./pages/NoteDetailPage";
import HomePage from "./pages/HomePage";

const App = () => {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 -z-10 h-full w-full items-center px-5 py-24 [background:radial-gradient(125%_125%_at_50%_10%,#000_60%,#00FF9D40_100%)]" />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<TodayPage />} />
          <Route path="/week" element={<PlanPage period="week" />} />
          <Route path="/month" element={<PlanPage period="month" />} />
          <Route path="/year" element={<PlanPage period="year" />} />
          <Route path="/notes" element={<HomePage />} />
          <Route path="/create" element={<CreatePage />} />
          <Route path="/note/:id" element={<NoteDetailPage />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
