import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";

// Downstream waves add src/app.tsx (default export: component); until then, render a scaffold.
const apps = import.meta.glob<{ default: () => ReactNode }>("./app.tsx", { eager: true });
const Scaffold = () => <main><h1>Pulse</h1><p>Scaffold ready.</p></main>;
const App = Object.values(apps)[0]?.default ?? Scaffold;

createRoot(document.getElementById("root")!).render(<App />);
