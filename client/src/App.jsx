import { useEffect, useState } from "react";
import * as api from "./api.js";
import Auth from "./components/Auth.jsx";
import Dashboard from "./components/Dashboard.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(api.hasToken()); // if a token is saved, verify it first

  useEffect(() => {
    api.setUnauthorizedHandler(() => setUser(null)); // expired/invalid token -> back to login
    if (api.hasToken()) {
      api.me().then(setUser).catch(() => api.setToken(null)).finally(() => setChecking(false));
    }
  }, []);

  const onAuth = ({ token, user }) => { api.setToken(token); setUser(user); };
  const logout = () => { api.setToken(null); setUser(null); };

  if (checking) return <p className="empty">Loading...</p>;
  if (!user) return <Auth onAuth={onAuth} />;

  return (
    <main>
      <header className="top">
        <div>
          <h1>SpendWise</h1>
          <p className="sub">Hi {user.name}, here is where your money goes.</p>
        </div>
        <button onClick={logout}>Log out</button>
      </header>
      <Dashboard key={user.id} />
    </main>
  );
}
