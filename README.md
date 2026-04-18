# SafePass

A secure password manager with blockchain-powered subscription management. Store your passwords securely with client-side encryption.
https://www.loom.com/share/f8a4bcc16b924f7c94c62e3b2670c474
## Features

- Client-side AES-GCM encryption
- Master password protection
- Free and Premium subscription plans
- IndexedDB local storage
- Password strength indicator
- Search and filter capabilities
- Demo mode for testing

## Tech Stack

- React 18 + TypeScript
- Vite
- TailwindCSS
- Zustand (state management)
- Dexie.js (IndexedDB)
- Web Crypto API

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:5173

### Build

```bash
npm run build
```

## Usage

1. Click "Continue with Demo Mode" to start
2. Enter a master password (first time creates your vault)
3. Add passwords securely
4. All data is encrypted locally

## Security

- All passwords encrypted with AES-GCM 256-bit
- Master password never stored
- No data sent to servers
- Local-only storage

## License

MIT License

## Disclaimer

This is an educational project. Use at your own risk.
