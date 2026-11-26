# GraceOS (`grace-church-os`)

**GraceOS** is an offline-first, Glassmorphism-styled **Church Administration, Pastoral & Finance Console** built for desktop (Tauri v2) and web. It combines local disk-vault persistence with real-time Supabase cloud synchronization, 1-click multi-church database provisioning, 80G tax receipting, a 24/7 India Prayer Map, WhatsApp Broadcast & Special Wishes, and a Bulk A4 Certificate Studio.

> 📖 **New Church Onboarding & Full User Manual:** See [`docs/USER_HELP_GUIDE.md`](./docs/USER_HELP_GUIDE.md) or open **Settings → System & Vault Node → Support & Help Book** inside the app.

---

## Architecture Overview

- **Frontend:** React 18, Vite 5, Tailwind CSS 3, Lucide Icons
- **Desktop Packaging:** Tauri v2 (Rust backend + native filesystem / IPC bridges)
- **Cloud Database & Sync:** Supabase (`@supabase/supabase-js`) with bidirectional sync + **1-Click Church Cloud Auto-Provisioner** (14 tables, RLS policies, RPC sync functions)
- **Offline-First Local Vault:** `vaultStore` + `localStorage` + Physical Disk Vault mirroring (`/database/*.json`)

---

## Security & 4-Role RBAC Matrix

GraceOS Desktop & Web Console is strictly restricted to **4 internal staff roles**. General congregation members (`MEMBER`) and cell/ministry leaders (`LEADER`) use the separate Grace Mobile App and are blocked at sign-in.

| Role Key | Display Title | Access Scope |
|---|---|---|
| `SUPER_ADMIN` | **Super Admin / Senior Pastor** | Full system access, Staff Credentials, Payroll, RBAC, Cloud Setup, Audit Logs, Role Preview Switcher |
| `PASTOR` | **Pastor** | Dashboard, Members, Attendance, Visitors, 24/7 Prayer Map, Broadcast Hub, Reports & Certificates |
| `ADMIN_STAFF` | **Admin Staff** | Members Directory, Attendance, Visitors Pipeline, Broadcast Hub, Basic Reports |
| `FINANCE_OFFICER` | **Finance Officer** | Dashboard, Treasury Ledger, Expense Vouchers, 80G Tax Receipts, Financial Audit Exports |

---

## Quick Start & Windows Build Instructions

### Prerequisites
- Node.js 18+ and npm
- *(Optional for desktop packaging)* Rust toolchain + Tauri CLI

### Development Server
```powershell
npm install
npm run dev
```
The app runs at `http://localhost:3000`.

### Production Build (Windows PowerShell)
```powershell
$env:ESBUILD_BINARY_PATH = "$PWD\node_modules\@esbuild\win32-x64\esbuild.exe"
npm run build
```

### Generate Help Book Screenshots (Optional)
```powershell
# Ensure dev server is running on http://localhost:3000 and Playwright is installed
npm run docs:screenshots
```
Screenshots are saved to `docs/screenshots/*.png` and linked automatically inside [`docs/USER_HELP_GUIDE.md`](./docs/USER_HELP_GUIDE.md).

---

## Key Modules

1. **1-Click Church Cloud Auto-Provisioner:** Scan and provision all 14 Supabase tables, RLS policies, and RPCs from **Settings → Advanced Backup & Cloud Hub → Supabase Live DB**.
2. **Members & Family Directory:** Household grouping (`HEAD` + `Spouse` + `Children`), GPS coordinates, QR ID cards, CSV import/export.
3. **Finance & 80G Tax Engine:** Tithes/expense tracking, UPI QR generation, and Financial Year 80G Tax Exemption Certificates.
4. **24/7 Church Watcher & India Prayer Map:** Interactive SVG India map with state-wise prayer filtering, 24/7 watch slots, and National Prayer Report exports.
5. **Broadcast Hub & Special Wishes:** WhatsApp blasts, custom Festival/Service/Urgent Prayer campaigns, and recurring Birthday, Wedding & Shop Opening/Anniversary wishes.
6. **Dynamic Certificate Studio:** Single auto-fill and Bulk Multi-Page A4 PDF printing for Water Baptism, Child Dedication, Pastoral Recommendation, and Event/Competition Merit certificates.
