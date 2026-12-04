import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Dropdown } from "./Dropdown";

function App() {
  return (
    <main className="flex min-h-screen flex-col justify-between p-6">
      <Dropdown label="Account" items={["Profile", "Billing", "Sign out"]} />
      <Dropdown label="Account (bottom)" items={["Profile", "Billing", "Sign out"]} />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
