# GraceOS — A-to-Z Church Onboarding & User Help Book

Welcome to **GraceOS (`grace-church-os`)**, the enterprise Desktop & Web Administration, Pastoral & Finance Console built for modern churches. This guide walks you through everything from setting up a brand-new cloud database to daily ministry operations.

---

## Table of Contents

1. [Chapter 1: Creating a New Church Cloud Database (Supabase Setup Guide)](#chapter-1-creating-a-new-church-cloud-database-supabase-setup-guide)
2. [Chapter 2: First-Time Login & Staff Role Setup (4 Authorized Roles)](#chapter-2-first-time-login--staff-role-setup-4-authorized-roles)
3. [Chapter 3: Adding Church Identity, 80G Tax Details & Branches](#chapter-3-adding-church-identity-80g-tax-details--branches)
4. [Chapter 4: Complete Module-by-Module User Manual](#chapter-4-complete-module-by-module-user-manual)
5. [Chapter 5: Local Disk Vault Backup & Troubleshooting](#chapter-5-local-disk-vault-backup--troubleshooting)

---

## Chapter 1: Creating a New Church Cloud Database (Supabase Setup Guide)

GraceOS works **offline-first** using your computer's Local Vault, and optionally synchronizes in real time with your church's private **Supabase Cloud Database** (free tier supported).

### 1.1 Create Your Free Supabase Account & Project
1. Open [https://supabase.com](https://supabase.com) in your web browser and click **Start your project** (sign in with GitHub or Email).
2. Click **New Project** inside your organization.
3. Fill in the project details:
   - **Name:** Enter your church name (e.g., `grace-cathedral-db`).
   - **Database Password:** Create a strong password and store it safely.
   - **Region:** Select **South Asia (Mumbai)** (`ap-south-1`) for fastest performance in India.
4. Click **Create new project** and wait ~1–2 minutes until the database finishes provisioning.

### 1.2 Copy Your 3 Required Credentials
Once your Supabase project is ready, gather these 3 values:

1. **Project URL:**
   - In the left sidebar, go to **Project Settings** (gear icon) $\rightarrow$ **Data API**.
   - Copy the **Project URL** (format: `https://xxxxxxxxxxxxxxxxxxxx.supabase.co`).
2. **Anon Public Key:**
   - Go to **Project Settings** $\rightarrow$ **API Keys**.
   - Copy the **anon / public** key.
3. **One-Time Personal Access Token (`sbp_...`):**
   - Click your **Account Avatar** (top-right or bottom-left) $\rightarrow$ **Account Preferences** $\rightarrow$ **Access Tokens**.
   - Click **Generate New Token**, name it `GraceOS-Setup`, and copy the token starting with `sbp_...`.
   > **Security Note:** Your `sbp_...` token is used strictly one time in-memory during setup and is **never** saved to disk or `localStorage`.

### 1.3 1-Click Auto-Provisioning in GraceOS
You do **not** need to run any SQL scripts manually in Supabase Studio:

1. Open **GraceOS** and navigate to **Settings** $\rightarrow$ **Advanced Backup & Cloud Hub** $\rightarrow$ **Supabase Live DB**.
2. Paste your **Supabase Project URL** and **Anon Key**, then click **Save Supabase Settings**.
3. Scroll down to **Cloud Database Schema & Health Verification** and click **Scan Cloud Schema**.
4. GraceOS will detect a fresh instance (`14 tables missing`) and automatically open the **1-Click Church Cloud Auto-Provisioner** panel.
5. Paste your one-time **Personal Access Token (`sbp_...`)** and click **Auto-Create All Church Tables (1-Click Setup)**.
6. Within seconds, GraceOS creates all **14 required tables** (`members`, `finance`, `expenses`, `attendance`, `visitors`, `prayers`, `prayer_chain_slots`, `cottage_area_circuits`, `staff`, `branches`, `lease_vault`, `audit_logs`, `main_church`, `church_config`), applies **Row-Level Security (RLS)** policies, installs **RPC sync functions** (`sync_prayer`, `sync_prayer_slot`), and verifies `14/14 Tables Verified • Cloud Schema Healthy`.

![Supabase 1-Click Cloud Setup](./screenshots/cloud-setup.png)

---

## Chapter 2: First-Time Login & Staff Role Setup (4 Authorized Roles)

GraceOS Desktop & Web Console is strictly an **internal Administration, Pastoral & Finance Console**. General church members (`MEMBER`) and cell/ministry leaders (`LEADER`) use the separate **Grace Mobile App** and cannot sign into this console.

### 2.1 The 4 Authorized Console Roles
| Role Key | Display Title | Primary Access Scope |
|---|---|---|
| `SUPER_ADMIN` | **Super Admin / Senior Pastor** | Full system access, Staff Credentials, Payroll, RBAC, Cloud Setup, Audit Logs |
| `PASTOR` | **Pastor** | Dashboard, Members, Attendance, Visitors, 24/7 Prayer Map, Broadcast, Reports |
| `ADMIN_STAFF` | **Admin Staff** | Members Directory, Attendance, Visitors, Broadcast Hub, Basic Reports |
| `FINANCE_OFFICER` | **Finance Officer** | Dashboard, Finance Ledger, Expense Vouchers, 80G Receipts, Financial Reports |

### 2.2 Signing In & Registering Staff
1. Launch GraceOS to see the secure sign-in screen.
2. Enter your **Staff Username / Email / Phone** and **Password**.
3. To add new staff members, a `SUPER_ADMIN` goes to **Settings** $\rightarrow$ **People & Access** $\rightarrow$ **Staff Credentials** (`UsersStaffTab`), clicks **+ Add Staff Account**, and assigns one of the 4 allowed console roles.
4. **Role Preview Switcher (Super Admin):** A logged-in `SUPER_ADMIN` can click the top-right **Pastor Lead** profile dropdown and switch active role previews (`Super Admin`, `Pastor`, `Admin Staff`, `Finance Officer`) to verify permissions in real time.

![GraceOS Login Screen](./screenshots/login.png)

---

## Chapter 3: Adding Church Identity, 80G Tax Details & Branches

Before issuing receipts or certificates, configure your church's official identity:

1. Go to **Settings** $\rightarrow$ **Church Administration** $\rightarrow$ **Main Church Profile**.
2. Fill in your church details:
   - **Church Name**, **Motto / Tagline**, **Address**, **Phone**, **Email**, and upload your **Church Logo**.
   - **Trust Registration No.** (automatically injected onto all Baptism, Dedication, Recommendation, and Event Certificates).
3. Go to **Treasury & Taxation** $\rightarrow$ **80G Tax Engine Setup** (`Tax80GReceiptsTab`) and **Bank Accounts & UPI**:
   - Enter your **NGO PAN Number**, **80G Approval Order No.**, **Authorized Signatory**, and **Official UPI ID** for instant offering QR codes.
4. Go to **Branch Campuses** (`BranchesTab`) and **Land, Lease & Trust Vault** to register satellite campuses, property deeds, or rental lease agreements.

---

## Chapter 4: Complete Module-by-Module User Manual

### 4.1 Dashboard
- Displays real-time **Total Families**, **Active Believers**, **Monthly Treasury Inflow**, and **Attendance Trends**.
- Includes the **Weekly Birthday & Wedding Anniversary Dispatcher** right on the home screen for instant pastoral greetings.

![GraceOS Dashboard](./screenshots/dashboard.png)

### 4.2 Members & Family Directory
- **Household Grouping:** Families are organized by `Family ID` (e.g., `FAM-101`) with a `HEAD` member, `Spouse`, and `Children` grouped cleanly together.
- **GPS & Mapping:** Capture household GPS coordinates (`latitude` / `longitude`) for pastoral home-visitation routing.
- **QR ID Cards:** Generate printable **Believer QR ID Cards** for fast Sunday check-in.
- **Bulk Import / Export:** Import or export your directory via CSV/Excel.

![Members & Family Directory](./screenshots/members.png)

### 4.3 Attendance & Geofencing
- **Service Check-In:** Mark Sunday Worship, Youth, Fasting, and Sunday School attendance manually or via QR scanner.
- **Geofencing Setup:** In **Settings** $\rightarrow$ **Attendance & QR Setup**, configure your church campus GPS latitude/longitude and check-in radius (in meters) for mobile app attendance verification.

### 4.4 Visitors Pipeline
- Track every first-time guest through a 4-stage pastoral funnel:
  1. `1st Visit`
  2. `Leader Called`
  3. `Home Visited`
  4. `Converted to Member` (promotes the visitor directly into the Members Directory).

### 4.5 Finance, UPI QR & 80G Certificates
- **Tithes, Offerings & Expenses:** Record income by category (Tithe, Thanksgiving, Building Fund, Mission) and track expense vouchers.
- **UPI Payment QR:** Generate instant scannable UPI QR codes for donors.
- **80G Tax Exemption Certificates:** Select a donor and Financial Year to generate and print official **Form 10BE / Section 80G** tax exemption receipts stamped with your NGO PAN and 80G Order No.

![Finance & 80G Certificates](./screenshots/finance-80g.png)

### 4.6 24/7 Church Watcher & India Prayer Map
- **Interactive India Prayer Map:** Click any Indian state/UT on the SVG map to inspect active prayer requests, answered prayers, and 24/7 watchers on duty for that state. Use **Reset / All India** to view the national feed.
- **Multi-Tab Prayer Feed:** Filter across `All Visible`, `State`, `Nation`, `Church & Community`, and `Answered` tabs.
- **24/7 Watch Slots & Pastoral Controls:** Assign prayer warriors to hourly watch slots, sync live with Believers & Leaders on the mobile app, and export formatted **National & State Prayer Reports**.

![24/7 Church Watcher & India Prayer Map](./screenshots/prayer-map.png)

### 4.7 Broadcast Hub & Special Wishes
The Broadcast Hub features 3 dedicated tabs:
1. **Bulk Broadcast Messenger:** Quick WhatsApp blasts plus a **"+ Create Broadcast Campaign"** composer to save and dispatch custom **Festival Greetings**, **Special Service Notices**, and **Urgent Prayer Requests** with `{Name}`, `{ChurchName}`, and `{Date}` variables.
2. **Weekly WhatsApp Dispatch:** Automated Sunday Service, Friday Fasting, and Thanksgiving reminders.
3. **Special Wishes & Milestones:**
   - Auto-detects upcoming **Birthdays** and **Wedding Anniversaries** from your Members database.
   - Click **"+ Add Special Wish / Business Milestone"** to save **Shop / Business Openings**, **Business Anniversaries**, **House Warmings**, or **Custom Blessings** with yearly recurrence and 1-click WhatsApp dispatch.

![Broadcast Hub & Special Wishes](./screenshots/special-wishes.png)

### 4.8 Reports & Bulk Certificate Studio
Navigate to **Reports** $\rightarrow$ **5. Certificates** to launch the **Dynamic Certificate Studio**:
- **4 Rich Templates:**
  1. `Water Baptism Certificate`
  2. `Child Dedication Certificate`
  3. `Pastoral Recommendation Letter`
  4. `Event & Competition Merit Certificate` (for Christmas festivals, VBS, Bible Quiz, Singing/Dance awards)
- **Single Mode (Auto-Fill):** Search any member or child from your database to auto-fill Name, DOB, Parents/Spouse, Member ID, and Baptism Date.
- **Bulk Mode (Multi-Member / Kids Batch):** Filter by `All Believers`, `Children & Youth (<18 yrs)`, `Family Heads`, or `Baptized Members`, customize per-recipient awards (`1st Prize`, `2nd Prize`, `Participation`), and click **Print All Certificates as PDF** for clean multi-page A4 landscape output.
- **Issued Certificate Register:** Every printed certificate receives a unique serial (`CERT-YEAR-XXXX`), is saved in `graceos_issued_certificates`, and is logged in the Audit Trail for 1-click re-printing.

![Dynamic Bulk Certificate Studio](./screenshots/bulk-certificates.png)

---

## Chapter 5: Local Disk Vault Backup & Troubleshooting

### 5.1 Connecting Your Local Disk Vault
1. Go to **Settings** $\rightarrow$ **System & Vault Node** $\rightarrow$ **Local Drive Vault**.
2. Select a dedicated folder on your PC (e.g., `D:\GraceOS_Vault\`) so GraceOS mirrors `/database/*.json` files automatically on every edit.
3. Use **Advanced Backup & Cloud Hub** $\rightarrow$ **Local File Store & SQLite** to download full `.json` or `.sql` snapshots anytime.

### 5.2 Common Troubleshooting
- **Supabase Scan shows missing tables:** Run the **1-Click Church Cloud Auto-Provisioner** (Chapter 1.3) or click **Copy Master SQL** and paste it into Supabase SQL Editor.
- **WhatsApp button doesn't open chat:** Ensure WhatsApp Desktop or `web.whatsapp.com` is signed in on your default browser and member phone numbers have 10 digits (GraceOS automatically prepends `91`).
- **Bulk Certificates print on one page or clip:** Ensure **Landscape** orientation and **Background Graphics** are enabled in your browser/OS print dialog; GraceOS injects `@page { size: A4 landscape; }` and `page-break-after: always` automatically.
- **Member login rejected:** Only `SUPER_ADMIN`, `PASTOR`, `ADMIN_STAFF`, and `FINANCE_OFFICER` may access GraceOS Desktop/Web. Members and Leaders must use the Grace Mobile App.
