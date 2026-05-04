# Step-by-Step Guide — Get the Project Running and Live (for Jattin)

> Goal of this guide: take the `xenon-scada-dashboard` folder and turn it into:
> 1. A running app on your laptop
> 2. A public GitHub repo
> 3. A live URL on Vercel that the recruiter can click

Total time: about **45–75 minutes** if everything goes smoothly. Don't skip steps.

---

## STEP 1 — Install the prerequisites (10 min)

You need these on your computer:

### 1.1 Node.js (version 18 or higher)

- Go to https://nodejs.org and download the **LTS version**.
- Install it (next, next, finish).
- Open a new terminal / Command Prompt and run:
  ```
  node --version
  npm --version
  ```
  If both show version numbers, you're good.

### 1.2 Git

- Download from https://git-scm.com and install with default options.
- Verify:
  ```
  git --version
  ```

### 1.3 Angular CLI (global)

```
npm install -g @angular/cli
```

Verify:
```
ng version
```
If you see Angular CLI 17 (or anything 17+), perfect.

### 1.4 A code editor

If you don't have one, install **VS Code** from https://code.visualstudio.com — it's free and has built-in support for Angular and TypeScript.

---

## STEP 2 — Run the project locally (5 min)

1. Open your terminal in the `xenon-scada-dashboard` folder.
2. Install dependencies:
   ```
   npm install
   ```
   This downloads ~250MB of packages. Coffee break. Takes 2–4 minutes.

3. Start the dev server:
   ```
   npm start
   ```

4. Open `http://localhost:4200` in your browser. You should see the **Plant Operations Overview** with live machine tiles and pulsing status dots.

5. Click any machine tile to see the live charts.

6. Click **Alarms** in the top navigation to see the alarm management page. Try clicking "Acknowledge" on a critical alarm — it changes state instantly.

If you see any error, **send me the exact error text** and I'll fix it.

---

## STEP 3 — Run the tests (2 min)

The JD says they want someone who can help with tests. Show that you wrote tests by running:

```
npm test
```

You should see Karma launch a Chrome window and run 13 tests, all passing. Take a screenshot — you'll mention this in your application email.

---

## STEP 4 — Push to GitHub (10 min)

### 4.1 Create a GitHub repo

- Go to https://github.com → click **New repository** (green button on the left).
- Name: `xenon-scada-dashboard`
- Description: `Angular 17 SCADA / HMI dashboard with real-time WebSocket telemetry, alarm management, and operator controls.`
- Public.
- Do **not** initialize with README (we already have one).
- Click **Create repository**.

### 4.2 Push the code

GitHub will show you commands. From inside your `xenon-scada-dashboard` folder, run:

```
git init
git add .
git commit -m "Initial commit: SCADA/HMI dashboard with Angular 17, WebSocket telemetry, alarm management"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/xenon-scada-dashboard.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your actual GitHub username.

### 4.3 Polish the GitHub page

- Go to your new repo on GitHub.
- Click the gear icon next to **About** (top-right).
- Add topics: `angular`, `scada`, `hmi`, `industrial-automation`, `websocket`, `chart-js`, `dashboard`, `typescript`.
- Add a website URL (we'll fill this in after Step 5).

---

## STEP 5 — Deploy live to Vercel (10 min)

The recruiter needs to click ONE link and see your project. That's what Vercel gives us.

1. Go to https://vercel.com/signup → sign up with your GitHub account (one-click).
2. After login, click **Add New… → Project**.
3. Import your `xenon-scada-dashboard` repo.
4. **Framework preset:** Angular (it should auto-detect).
5. **Build command:** `npm run build`
6. **Output directory:** `dist/xenon-scada-dashboard/browser`
7. Click **Deploy**.

In about 1–2 minutes you'll get a URL like `https://xenon-scada-dashboard.vercel.app`.

Click it — your app should be running publicly.

### Add the live URL back to GitHub

Go to your GitHub repo → **About** (gear icon) → paste the Vercel URL into "Website".

---

## STEP 6 — Take screenshots for your README (5 min)

1. Open your live Vercel URL.
2. Take screenshots of:
   - The dashboard (with all machine tiles)
   - The machine detail view (with live charts running)
   - The alarms page
3. Inside your project, create a folder `screenshots/`, drop the images in.
4. At the very top of `README.md` (above everything), add:
   ```markdown
   ![Dashboard](screenshots/dashboard.png)
   ![Machine Detail](screenshots/machine-detail.png)
   ![Alarms](screenshots/alarms.png)
   ```
5. Commit and push:
   ```
   git add .
   git commit -m "Add screenshots"
   git push
   ```

Vercel auto-redeploys. GitHub auto-updates.

---

## STEP 7 — Verify everything works one more time

Click your Vercel URL on your phone, on a different computer, anywhere. Make sure:

- It loads.
- The status dots pulse.
- Live charts update every ~1.5 seconds.
- Clicking machines navigates correctly.
- The Alarms page opens.

Done. You now have:
- Live demo URL
- Public GitHub repo
- Tested, well-architected Angular project
- README with screenshots

---

## STEP 8 — What goes on your resume

Add this exactly under "Projects" on your CV:

> **XENON-style SCADA / HMI Dashboard** — Angular 17, RxJS, WebSocket, Chart.js
> Built a real-time industrial control dashboard simulating a SCADA / HMI operator console for a multi-line factory floor. Streams live machine telemetry (temperature, pressure, RPM, vibration, power) over a WebSocket channel mirroring a SignalR hub contract; merges into reactive signal-based state for fine-grained UI updates. Includes per-machine drill-down with sliding-window live charts, alarm management modeled on IEC 62682 (severity, acknowledge/clear state machine), and a mock REST API matching a .NET backend contract. 13 Karma/Jasmine unit tests for service logic.
> **Live demo:** https://xenon-scada-dashboard.vercel.app — **Source:** https://github.com/YOUR-USERNAME/xenon-scada-dashboard

---

## When you hit a problem

Send me a screenshot and the **exact error text**. Don't paraphrase. The terminal output is what I need.

Common issues and fixes:

| Symptom | Likely cause | Fix |
|---|---|---|
| `npm install` fails with "node-gyp" or "python" errors | Node version too old | Reinstall Node from nodejs.org (LTS) |
| `ng: command not found` | Angular CLI not on PATH | Re-run `npm install -g @angular/cli`, then close & reopen terminal |
| Browser opens but shows blank page | Ad blocker or browser cache | Open in Incognito |
| Tests fail to launch | Missing Chrome | Install Google Chrome |
| Vercel build fails | Wrong output directory | Use `dist/xenon-scada-dashboard/browser` (note the `/browser` part — Angular 17 specific) |

---

## After this is done — next move

When the project is live, send me your current resume. I'll tailor it for XENON, write the German cover letter (Anschreiben), and draft the email to **Falk Fiedler** in HR. Then we send the application via:

1. The online form on https://www.xenon-automation.com/career
2. Email to **bewerbung@xenon-automation.com** addressed to Falk Fiedler

And then we wait for the interview. You've got this.
