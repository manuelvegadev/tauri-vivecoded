# tauri-vivecoded

A cross-platform (macOS + Android) Todo app built with Tauri v2, React 18, and SQLite.

## Architecture

### Platform Strategy
- **macOS (dev)** — Backend runs on port 3001 via `concurrently`; Tauri sets port directly.
- **macOS (production)** — Node.js sidecar binary (Express + better-sqlite3) spawned by Tauri on a dynamic port, communicated via `PORT:<n>` on stdout.
- **Android** — Uses `@tauri-apps/plugin-sql` (Rust-backed SQLite) directly from JavaScript; no sidecar.

## Setup

```bash
# Install root deps
npm install

# Install frontend deps
cd src/frontend && npm install

# Install backend deps
cd src/backend && npm install
```

## Development

```bash
# Run Tauri desktop dev (starts Vite + backend + Tauri window)
npm run tauri dev
```

## Building

### Frontend
```bash
npm run build:frontend
```

### Backend binary (for production desktop builds)
```bash
cd src/backend
npm run bundle                  # esbuild → dist/server.js
npm run build:binary:arm64      # → src-tauri/binaries/backend-aarch64-apple-darwin
npm run build:binary:x64        # → src-tauri/binaries/backend-x86_64-apple-darwin
```

### Desktop app
```bash
npm run tauri build
```

## Android Setup

After running `tauri android init`, add to `src-tauri/gen/android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.USE_BIOMETRIC" />
<uses-permission android:name="android.permission.USE_FINGERPRINT" />
```

Then run:
```bash
npm run tauri android dev
```

## Data Storage

- **macOS**: `~/Library/Application Support/com.vivecoded.todoapp/todos.db`
- **Android**: App-private SQLite database via Tauri SQL plugin

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, TypeScript, Tailwind CSS 3, shadcn/ui |
| Desktop Backend | Node.js, Express 4, better-sqlite3 |
| Mobile Backend | @tauri-apps/plugin-sql (Rust + SQLite) |
| Shell | Tauri v2 |
| Biometrics | @tauri-apps/plugin-biometric |
| QR Scanner | @tauri-apps/plugin-barcode-scanner |
