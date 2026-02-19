import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import { useState, useEffect } from "react";
import TodoPage from "./pages/TodoPage";
import QRPage from "./pages/QRPage";
import BiometricLock from "./components/BiometricLock";
import { cn } from "./lib/utils";
import { isMacOS } from "./lib/platform";

function App() {
  const [mac, setMac] = useState(false);

  useEffect(() => {
    isMacOS().then(setMac);
  }, []);

  return (
    <BrowserRouter>
      <BiometricLock>
        <div id="app-container" className="min-h-screen bg-background text-foreground">
          {/* Covers the Android status bar area - always opaque, not affected by scanning transparency */}
          <div className="fixed top-0 left-0 right-0 bg-background z-50" style={{ height: "env(safe-area-inset-top)" }} />
          <nav className="border-b bg-background" style={{ paddingTop: "env(safe-area-inset-top)" }} data-tauri-drag-region>
            <div className="flex items-center h-10 px-4 gap-4" data-tauri-drag-region>
              {mac && <div className="w-[72px] flex-shrink-0" data-tauri-drag-region />}
              <NavLink
                to="/"
                className={({ isActive }) =>
                  cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )
                }
              >
                Todos
              </NavLink>
              <NavLink
                to="/qr"
                className={({ isActive }) =>
                  cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )
                }
              >
                Scanner
              </NavLink>
              {/* Fills remaining width as drag region */}
              <div className="flex-1 h-full" data-tauri-drag-region />
            </div>
          </nav>
          <main className="container mx-auto px-4 py-6">
            <Routes>
              <Route path="/" element={<TodoPage />} />
              <Route path="/qr" element={<QRPage />} />
            </Routes>
          </main>
        </div>
      </BiometricLock>
    </BrowserRouter>
  );
}

export default App;
