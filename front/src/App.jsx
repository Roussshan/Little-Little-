import React, { useState } from "react";
import WelcomePage from "./pages/WelcomePage";
import DashboardPage from "./pages/Dash";

export default function App() {
  const [entered, setEntered] = useState(
    () => localStorage.getItem("little_little_age_verified") === "true"
  );

  if (!entered) {
    return <WelcomePage onEnter={() => setEntered(true)} />;
  }

  return (
    <DashboardPage
      onResetAgeGate={() => {
        localStorage.removeItem("little_little_age_verified");
        setEntered(false);
      }}
    />
  );
}