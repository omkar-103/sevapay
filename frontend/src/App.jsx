import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Landing from "./pages/Landing";
import Causes from "./pages/Causes";
import MySeva from "./pages/MySeva";
import Leaderboard from "./pages/Leaderboard";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col editorial-canvas" style={{ position: "relative" }}>
        {/* Grain overlay */}
        <div className="grain-overlay" />
        
        {/* Technical graph grid */}
        <div className="editorial-grid" />

        <Navbar />
        <main className="flex-1" style={{ position: "relative", zIndex: 1 }}>
          <Routes>
            <Route path="/"            element={<Landing />} />
            <Route path="/causes"      element={<Causes />} />
            <Route path="/my-seva"     element={<MySeva />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
