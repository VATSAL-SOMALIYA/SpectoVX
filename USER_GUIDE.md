# WebMorph User Guide — How to Use & Demo the Platform

Welcome to **WebMorph**, an intent-driven enterprise operations platform that dynamically restructures its layout, component hierarchy, information density, and navigation around what you want to accomplish.

---

## 1. Accessing the Website

1. Start the application (if not already running):
   ```bash
   npm run dev
   ```
2. Open **`http://localhost:5173`** in your browser.
3. On startup, WebMorph loads the **Overview Dashboard** with **20 active monitoring widgets**, a live Socket.IO telemetry stream (`Live Stream` badge in the top bar), and the **3D AI Intelligence Core**.

---

## 2. Top Navigation Controls

At the top of every page, you have global controls that shape both data and layout:

- **AI Command Bar**:
  - Placeholder: `"Tell WebMorph what you want to accomplish..."`
  - Press **`Ctrl + K`** (Windows/Linux) or **`Cmd + K`** (Mac) from anywhere to focus the input immediately.
  - Type an instruction and click **Morph UI** (or press `Enter`), or click any chip in **Try an example** beneath the bar.
- **Time Range Filter** (`Today`, `Last 7 days`, `Last 30 days`):
  - Filters KPIs, volume/failure charts, revenue comparisons, and transaction tables across the selected time window.
- **Density Selector** (`Comfortable`, `Compact`, `Detailed`):
  - Controls card spacing and how many primary widgets appear when a workspace adapts.
- **Device Mode Badge** (`desktop mode`, `tablet mode`, `mobile mode`):
  - Automatically adapts the 12-column grid and navigation (full sidebar on desktop, drawer/bottom bar on mobile).
- **Live Stream & Refresh**:
  - The green `Live Stream` pill indicates active Socket.IO updates (simulated transactions and alerts stream in automatically). Click the refresh icon on the top right to manually re-sync telemetry.

---

## 3. How to Morph the Interface with Natural Language

### Step-by-Step Morphing Flow
1. Enter an intent in the AI Command Bar (for example: `"Investigate today's failed transactions."`) and click **Morph UI**.
2. A scanning shimmer runs across the command bar and the 3D core accelerates while WebMorph analyzes your intent (via Google Gemini if `GEMINI_API_KEY` is configured, or the built-in rule-based fallback engine).
3. The workspace reconfigures with smooth layout animations:
   - An **Adaptation Banner** appears at the top: `"Workspace adapted to: <Workspace Name>"`, showing priority level and engine source (`gemini` or `rule-based`).
   - **Primary Focus Widgets** expand at the top with `Relevance XX%` badges.
   - **Adaptive Sidebar Navigation** updates under **Adapted Focus** to highlight the sections relevant to your task.
   - Lower-priority widgets move into a collapsible **"Other relevant information"** drawer below instead of disappearing abruptly.

### Controls on an Adapted Workspace
- **Inspect JSON**: View the live validated JSON configuration (`intent`, `priority`, `layout`, `density`, `visibleSections`, `secondarySections`, `hiddenSections`, `navigation`, `personalizationApplied`) controlling the UI.
- **Undo Adaptation**: Revert to your previous workspace configuration.
- **Return to Dashboard** (or **Reset**): Restore the default 20-widget Operations Dashboard.

---

## 4. Try These 5 Adaptive Scenarios

You can type these or click them directly from **Try an example** or the **AI Intent Command** page:

1. **Failed Transaction Investigation**
   - Prompt: `"Investigate today's failed transactions."`
   - Result: Prioritizes **Failed Transactions Investigation** table, **Root Cause Analysis** (subsystem breakdown & AI diagnosis), **Related Events & System Logs**, **Resolution Centre**, plus **Failure Trends** and **Error Distribution**.
2. **Revenue Performance Analysis**
   - Prompt: `"Analyze revenue performance this week."`
   - Result: Prioritizes **Revenue Overview**, **Weekly Revenue Comparison & Anomalies**, **Transaction Volume & Revenue Flow**, **Payment Methods**, and **Geographic Distribution**.
3. **System Health & Critical Alerts**
   - Prompt: `"Show critical system alerts and system health."`
   - Result: Prioritizes **System Health & AI Core**, **Critical System Alerts & Incident Timeline**, **Server Status**, **API Response Time**, **Error Distribution**, and **Performance Analytics**.
4. **Pending Transaction Resolution**
   - Prompt: `"Find and resolve pending transactions."`
   - Result: Prioritizes **Pending Transactions Queue** (sorted by wait duration and SLA priority), **Pending Transactions KPI**, **Resolution Centre**, and **Related Events**.
5. **Compact Executive Overview**
   - Prompt: `"Give me a compact overview."`
   - Result: Condenses the workspace to essential KPIs, **Recent Alerts**, **Transaction Volume**, and **Recent Activities** with minimal navigation.

*Bonus prompts*: `"Show me transactions with unusually high failure rates."` or `"Find the root cause of payment failures."`

---

## 5. Interacting with Widgets, Transactions & Resolution Actions

- **Clickable KPI Cards**:
  - Clicking **Failed Transactions** automatically morphs into the Failed Transactions Investigation workspace.
  - Clicking **Pending Transactions** morphs into the Pending Resolution workspace.
  - Clicking **Revenue Overview** morphs into the Revenue Analytics workspace.
- **Interactive Transaction Tables**:
  - Search by transaction ID (e.g., `TXN-10421`), customer ID (`CUS-8821`), failure reason, or payment method, and filter by gateway or status.
  - Click **Retry** on any `failed` or `pending` row to simulate a demo payment retry via failover routing (updates MongoDB and broadcasts via Socket.IO).
  - Click **Resolve** to confirm and mark a transaction as `resolved`.
  - Click any **row** to open the detailed **Transaction Modal** with latency, risk score, failure diagnosis, and custom resolution notes.
- **Resolution Centre Actions**:
  - **Retry Top Failed/Pending**: Batch-retries up to 3 actionable transactions after confirmation.
  - **Mark Next Resolved**: Clears the top unresolved item.
  - **Escalate Incident**: Logs a critical escalation event into the live timeline.
  - **Generate Incident Report**: Compiles a structured JSON diagnostic report with exposure totals and a remediation playbook (with one-click copy).
- **Alerts**: Click **Ack** / **Acknowledge** on any alert to mark it acknowledged in MongoDB.

---

## 6. Training Personalization & Feedback Loop

After every interface transformation, a feedback bar appears below the primary workspace asking:

> **"Is this workspace useful for your task?"**

Choose one of four actions:
- **Yes, this works**: Reinforces relevance weights for the currently visible components in MongoDB.
- **Show more details**: Switches your learned density to `detailed` and boosts diagnostic and tabular components (`failedTransactions`, `pendingQueue`, `rootCause`, `relatedEvents`) immediately and for future adaptations.
- **Make it simpler**: Switches your learned density to `compact` and demotes heavy secondary charts.
- **Not what I wanted**: Lowers priority weights for the current component mix.

### Persisting Across Refreshes
1. Open **Personalization & Feedback** in the sidebar (`/personalization`).
2. Inspect your **Total Adaptations**, **Learned Density**, **Detail Affinity Score**, **Learned Component Priority Weights**, **Interaction History** (click any past prompt to re-run it), and **Feedback Signals**.
3. Refresh the browser (`F5`) — your learned density and component weights remain stored in MongoDB and automatically influence future adaptations.
4. Click **Reset Learned Memory** anytime to start fresh.

---

## 7. Platform Modules (Sidebar Routes)

| Sidebar Module | Route | Purpose |
| --- | --- | --- |
| **Overview Dashboard** | `/` | Full 20-widget operations view (or live morphed canvas when an intent is active) |
| **AI Intent Command** | `/intent-centre` | Preview raw intent JSON schemas before morphing & launch the 5 scenarios |
| **Adaptive Workspace** | `/workspace` | Focused view of the currently morphed workspace without the default hero banner |
| **Transaction Monitoring** | `/transactions` | Dedicated tabs for All Transactions, Failed Only, and Pending Queue |
| **Root Cause Analysis** | `/root-cause` | Deep-dive AI diagnosis, subsystem breakdown, error distribution, and failed table |
| **Event Timeline** | `/events` | System Health 3D core, server cluster telemetry, critical alerts, and event logs |
| **Resolution Centre** | `/resolution` | Actionable remediation workflows, batch retries, escalations, and incident reports |
| **Personalization & Feedback** | `/personalization` | Inspect and reset MongoDB-persisted interaction history and learned weights |

---

## 8. Recommended 2-Minute Live Demo Script

1. **Start on `/`**: Show the 20-widget default dashboard, live Socket.IO pulse, and the 3D Intelligence Core.
2. **Trigger Investigation**: Type `"Investigate today's failed transactions."` and click **Morph UI** (or click the sample prompt). Point out the scanning animation, the updated **Adapted Focus** sidebar, the **"Workspace adapted to: Investigate Failed Transactions"** banner, the 4 core investigation sections, and **"Other relevant information"**.
3. **Inspect AI Output**: Click **Inspect JSON** to show the validated structured configuration driving the React layout.
4. **Take Real Action**: In **Failed Transactions Investigation**, click **Retry** on a failed transaction and **Generate Incident Report** in the **Resolution Centre**.
5. **Train Personalization**: Click **Show more details** on the feedback bar, watch the density expand, then open **Personalization & Feedback** to show the weights saved in MongoDB.
6. **Switch Contexts**: Click `"Analyze revenue performance this week."` to demonstrate a completely different layout hierarchy, then refresh the page to prove personalization memory persists.
