import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import Melodicity from "../melodicity.jsx";
import LoginPage from "./login.jsx";
import { getAccessToken, getCurrentUser, logout } from "./auth.js";

function SplashScreen() {
  return (
    <div className="h-screen w-full bg-[#0f0f1a] flex items-center justify-center">
      <Loader2 size={28} className="text-[#ff4d8d] animate-spin" />
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    (async () => {
      const token = getAccessToken();
      if (!token) {
        setChecking(false);
        return;
      }
      try {
        const me = await getCurrentUser();
        setUser(me);
      } catch {
        logout();
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  if (checking) return <SplashScreen />;
  if (!user) return <LoginPage onLoggedIn={setUser} />;
  return <Melodicity currentUser={user} onLogout={handleLogout} />;
}