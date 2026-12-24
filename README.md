# SafePass

A password manager prototype that encrypts passwords in the browser and keeps them on your device. Built with React and TypeScript, with an experimental Stellar testnet wallet connection.

[Watch the demo on Loom](https://www.loom.com/share/f8a4bcc16b924f7c94c62e3b2670c474)

> Educational project. Do not use it to store real passwords; see [Known limitations](#known-limitations).

## Features

- Passwords and notes encrypted with AES-GCM 256-bit
- Encryption key derived from the master password with PBKDF2-SHA-256 (600,000 iterations, random salt per vault)
- Master password and key are never written to storage; an encrypted verifier checks the password
- Vault stored locally in IndexedDB
- Vaults from the first version are re-encrypted automatically on unlock
- Password strength indicator, search and category filter
- Free plan limited to 10 records, with a Premium upgrade flow
- Demo mode that works without a wallet

## How it works

```mermaid
flowchart LR
    A[Master password] -->|PBKDF2| B[AES-256 key]
    C[Password and notes] --> D[AES-GCM encryption]
    B --> D
    D --> E[(IndexedDB)]
```

## Tech stack

React 18, TypeScript, Vite, Tailwind CSS, Zustand, Dexie.js, Web Crypto API, Stellar SDK and Freighter API

## Getting started

Requires Node.js 18 or later.

```bash
git clone https://github.com/ilaydaisa/SafePass.git
cd SafePass/frontend
npm install
npm run dev
```

Open http://localhost:5173, click **Connect Wallet** to enter demo mode, then open the vault and set a master password.

## Project structure

```text
frontend/src/
├── components/   UI, vault, wallet and subscription components
├── pages/        Home, Dashboard, Vault, Subscription
├── services/     Vault, storage, Stellar and contract services
├── store/        Zustand stores
└── utils/        Encryption, validation, constants
```

## Known limitations

- Site names and usernames are stored unencrypted.
- Payments are simulated in demo mode, subscriptions are kept in local state, and no smart contract is deployed.

## License

MIT
