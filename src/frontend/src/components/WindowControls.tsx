import { getCurrentWindow } from "@tauri-apps/api/window";

const win = getCurrentWindow();

export default function WindowControls() {

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => win.close()}
        className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 transition-colors"
        aria-label="Close"
      />
      <button
        onClick={() => win.minimize()}
        className="w-3 h-3 rounded-full bg-yellow-400 hover:bg-yellow-500 transition-colors"
        aria-label="Minimize"
      />
      <button
        onClick={() => win.toggleMaximize()}
        className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 transition-colors"
        aria-label="Maximize"
      />
    </div>
  );
}
