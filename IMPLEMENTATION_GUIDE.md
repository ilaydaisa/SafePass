# StellarVault Pass - Implementation Guide

## 🎯 Implementation-Level Design

This document provides the complete technical blueprint for building StellarVault Pass MVP.

---

## 1. Data Models

### 1.1 Frontend Data Models (TypeScript)

```typescript
// Password Record (stored in IndexedDB)
interface PasswordRecord {
  id: string;                    // UUID
  siteName: string;              // e.g., "Gmail"
  username: string;              // e.g., "user@email.com"
  encryptedPassword: string;     // AES-GCM encrypted
  encryptedNotes?: string;       // AES-GCM encrypted (optional)
  category: string;              // Social, Email, Banking, Work, Shopping, Other
  createdAt: number;             // Unix timestamp
  updatedAt: number;             // Unix timestamp
}

// Subscription (from smart contract)
interface Subscription {
  user: string;                  // Stellar address
  plan: Plan;                    // Free or Premium
  expiresAt: number;             // Unix timestamp
  isActive: boolean;
}

enum Plan {
  Free = 0,
  Premium = 1
}
```

### 1.2 Smart Contract Data Model (Rust)

```rust
#[contracttype]
pub enum Plan {
    Free = 0,
    Premium = 1,
}

#[contracttype]
pub struct Subscription {
    pub user: Address,
    pub plan: Plan,
    pub expires_at: u64,
    pub is_active: bool,
}
```

---

## 2. Encryption Flow (Step-by-Step)

### 2.1 Key Derivation

```
User connects wallet
  ↓
Sign message: "StellarVault Encryption Key - Sign to unlock your vault"
  ↓
Use signature as key material
  ↓
PBKDF2 derivation (100,000 iterations, SHA-256)
  ↓
AES-GCM 256-bit key
```

### 2.2 Encryption Process

```typescript
// Step 1: User enters password
const plainPassword = "mySecretPassword123";

// Step 2: Generate random IV (12 bytes)
const iv = crypto.getRandomValues(new Uint8Array(12));

// Step 3: Encrypt with AES-GCM
const ciphertext = await crypto.subtle.encrypt(
  { name: 'AES-GCM', iv },
  encryptionKey,
  encoder.encode(plainPassword)
);

// Step 4: Combine IV + ciphertext
const combined = [iv, ciphertext];

// Step 5: Base64 encode for storage
const encrypted = btoa(String.fromCharCode(...combined));

// Step 6: Store in IndexedDB
await db.records.put({
  id: crypto.randomUUID(),
  siteName: "Gmail",
  username: "user@email.com",
  encryptedPassword: encrypted,
  category: "Email",
  createdAt: Date.now(),
  updatedAt: Date.now()
});
```

### 2.3 Decryption Process

```typescript
// Step 1: Retrieve from IndexedDB
const record = await db.records.get(id);

// Step 2: Base64 decode
const combined = Uint8Array.from(atob(record.encryptedPassword), c => c.charCodeAt(0));

// Step 3: Extract IV and ciphertext
const iv = combined.slice(0, 12);
const ciphertext = combined.slice(12);

// Step 4: Decrypt with AES-GCM
const decrypted = await crypto.subtle.decrypt(
  { name: 'AES-GCM', iv },
  encryptionKey,
  ciphertext
);

// Step 5: Convert to string
const plainPassword = decoder.decode(decrypted);
```

---

## 3. Storage Architecture

### 3.1 IndexedDB Schema

```javascript
Database: StellarVaultDB
  Table: records
    - id (primary key)
    - siteName (indexed)
    - username
    - encryptedPassword
    - encryptedNotes
    - category (indexed)
    - createdAt (indexed)
    - updatedAt
```

### 3.2 Storage Service API

```typescript
class StorageService {
  // Save encrypted record
  static async saveRecord(record: PasswordRecord): Promise<void>
  
  // Get all records
  static async getAllRecords(): Promise<PasswordRecord[]>
  
  // Get single record
  static async getRecord(id: string): Promise<PasswordRecord | undefined>
  
  // Delete record
  static async deleteRecord(id: string): Promise<void>
  
  // Search records
  static async searchRecords(query: string): Promise<PasswordRecord[]>
  
  // Filter by category
  static async getRecordsByCategory(category: string): Promise<PasswordRecord[]>
}
```

---

## 4. Smart Contract Functions

### 4.1 Contract Interface

```rust
// Initialize contract
pub fn initialize(env: Env, owner: Address)

// Subscribe to plan
pub fn subscribe(env: Env, user: Address, plan: Plan)

// Get subscription
pub fn get_subscription(env: Env, user: Address) -> Option<Subscription>

// Check if active
pub fn is_active(env: Env, user: Address) -> bool

// Check if premium
pub fn is_premium(env: Env, user: Address) -> bool

// Get premium price
pub fn get_premium_price(env: Env) -> i128
```

### 4.2 Contract Logic

```rust
const PREMIUM_PRICE: i128 = 100_000_000; // 10 XLM
const SUBSCRIPTION_DURATION: u64 = 30 * 24 * 60 * 60; // 30 days

pub fn subscribe(env: Env, user: Address, plan: Plan) {
    user.require_auth();
    
    let current_time = env.ledger().timestamp();
    let expires_at = if plan == Plan::Premium {
        current_time + SUBSCRIPTION_DURATION
    } else {
        u64::MAX // Free never expires
    };
    
    let subscription = Subscription {
        user: user.clone(),
        plan,
        expires_at,
        is_active: true,
    };
    
    env.storage().persistent().set(&user, &subscription);
}
```

---

## 5. Frontend-Contract Interaction

### 5.1 Subscription Flow

```typescript
// Step 1: User clicks "Upgrade to Premium"
async function subscribeToPremium(userAddress: string) {
  // Step 2: Build contract transaction
  const contract = new StellarSdk.Contract(CONTRACT_ADDRESS);
  const transaction = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    .addOperation(
      contract.call(
        'subscribe',
        StellarSdk.nativeToScVal(userAddress, { type: 'address' }),
        StellarSdk.nativeToScVal(Plan.Premium, { type: 'u32' })
      )
    )
    .setTimeout(30)
    .build();
  
  // Step 3: Sign with Freighter
  const { signedTxXdr } = await window.freighter.signTransaction(
    transaction.toXDR(),
    { networkPassphrase: StellarSdk.Networks.TESTNET }
  );
  
  // Step 4: Submit to network
  const result = await server.submitTransaction(signedTransaction);
  
  // Step 5: Update UI
  await fetchSubscription(userAddress);
}
```

### 5.2 Access Control Check

```typescript
// Before adding password
async function canAddPassword(userAddress: string, currentCount: number): Promise<boolean> {
  const subscription = await ContractService.getSubscription(userAddress);
  
  if (!subscription) return currentCount < 10; // Free limit
  
  if (subscription.plan === Plan.Premium) return true; // Unlimited
  
  return currentCount < 10; // Free limit
}
```

---

## 6. Implementation Steps

### Step 1: Wallet Connection (Day 1)

```typescript
// 1. Install Freighter detection
const isInstalled = await isConnected();

// 2. Request public key
const publicKey = await getPublicKey();

// 3. Store in state
walletStore.setState({ address: publicKey, isConnected: true });

// 4. Fetch balance
const balance = await server.loadAccount(publicKey);
```

### Step 2: Encryption Setup (Day 1)

```typescript
// 1. Sign message for key derivation
const signature = await signMessage("StellarVault Encryption Key");

// 2. Derive encryption key
const encryptionKey = await deriveKeyFromSignature(signature);

// 3. Store in memory (never persist)
walletStore.setState({ encryptionKey });
```

### Step 3: Add Password (Day 2)

```typescript
// 1. Validate input
const errors = ValidationService.validatePasswordRecord(formData);

// 2. Encrypt password
const encrypted = await EncryptionService.encrypt(password, encryptionKey);

// 3. Create record
const record: PasswordRecord = {
  id: crypto.randomUUID(),
  siteName,
  username,
  encryptedPassword: encrypted,
  category,
  createdAt: Date.now(),
  updatedAt: Date.now()
};

// 4. Save to IndexedDB
await StorageService.saveRecord(record);
```

### Step 4: Subscription Contract (Day 3)

```bash
# 1. Build contract
cd contracts/subscription
cargo build --target wasm32-unknown-unknown --release

# 2. Deploy to testnet
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/subscription.wasm \
  --network testnet \
  --source YOUR_SECRET_KEY

# 3. Save contract address
export CONTRACT_ADDRESS="CXXXXXXXXX..."
```

### Step 5: UI Integration (Day 4-5)

```typescript
// 1. Connect components to stores
const { records } = useVaultStore();
const { subscription } = useSubscriptionStore();

// 2. Implement CRUD operations
<AddRecordForm onSubmit={handleAdd} />
<RecordList records={records} onDelete={handleDelete} />

// 3. Add subscription UI
<PlanSelector onUpgrade={handleUpgrade} />
```

---

## 7. Security Checklist

- [x] Passwords encrypted with AES-GCM 256-bit
- [x] Encryption key derived from wallet signature
- [x] No passwords stored on blockchain
- [x] No passwords sent to any server
- [x] Encryption key never persisted
- [x] Clipboard cleared after 30 seconds
- [x] Input validation on all forms
- [x] HTTPS only in production

---

## 8. Testing Checklist

### Frontend
- [ ] Wallet connection/disconnection
- [ ] Encryption/decryption flow
- [ ] Add password record
- [ ] View password record
- [ ] Delete password record
- [ ] Search and filter
- [ ] Free plan limit (10 records)
- [ ] Premium plan (unlimited)

### Smart Contract
- [ ] Subscribe to Free plan
- [ ] Subscribe to Premium plan
- [ ] Check subscription status
- [ ] Subscription expiry
- [ ] Access control

---

## 9. Deployment

### Contract Deployment

```bash
# Testnet
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/subscription.wasm \
  --network testnet \
  --source YOUR_SECRET_KEY

# Initialize
stellar contract invoke \
  --id CONTRACT_ID \
  --source YOUR_SECRET_KEY \
  --network testnet \
  -- initialize \
  --owner YOUR_PUBLIC_KEY
```

### Frontend Deployment

```bash
# Build
cd frontend
npm run build

# Deploy to Vercel/Netlify
vercel deploy
# or
netlify deploy
```

---

## 10. Environment Variables

```bash
# frontend/.env
VITE_CONTRACT_ADDRESS=CXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
VITE_NETWORK=TESTNET
```

---

## 11. Quick Start Commands

```bash
# Install dependencies
cd frontend && npm install

# Start development server
npm run dev

# Build contract
cd contracts/subscription
cargo build --target wasm32-unknown-unknown --release

# Run contract tests
cargo test
```

---

This implementation guide provides everything needed to build the MVP from scratch.
