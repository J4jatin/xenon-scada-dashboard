# XENON SCADA Dashboard

> **Industrial SCADA / HMI web dashboard** — real-time machine telemetry, alarm management, and operator controls. Built in Angular 17 with WebSocket-driven reactive state.
>
> *SCADA & HMI Bedienoberfläche · Echtzeit-Telemetrie · Alarmverwaltung · Leitsystem-Frontend*

---

## What this is

A portfolio project that demonstrates frontend skills relevant to industrial automation and process-control software. It is modeled after the kind of operator console that runs on the factory floor — the same domain XENON Automation builds for medical-device, hydrogen, EV-power, and 5G smart-city customers.

Three integrated views:

1. **Plant Operations Dashboard** — KPIs across all production lines, status tiles per machine, faults & warnings rolled up.
2. **Machine Detail** — drill into a single machine with five live charts (temperature, pressure, RPM, power, vibration), gauges, and operator controls (Start / Stop / Reset).
3. **Alarm Management** — sortable, filterable alarm list with acknowledge & clear actions, modeled after IEC 62682 alarm-management conventions.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Angular 17** (standalone components) | Latest paradigm — no NgModules, faster bootstrap, tree-shakeable |
| State | **Angular Signals** + RxJS | Fine-grained reactivity for live telemetry without manual change detection |
| Charts | **Chart.js** via **ng2-charts** | Lightweight, performant, easy to theme |
| Real-time | **WebSocket service** (RxJS Subject) | Mirrors a SignalR hub contract — drop-in replaceable |
| HTTP | **HttpClient** + mock API | Mock service returns the same shape a .NET REST API would |
| Tests | **Karma + Jasmine** | Service-level tests for state and reactive computed values |
| Styling | **SCSS** with CSS variables | Industrial dark theme, semantic status colors |

---

## How it maps to a real industrial control system

| Production component | What it would be in a real plant | What it is here |
|---|---|---|
| Machine telemetry | PLC reads via **OPC UA / MQTT / Modbus / Profinet** → backend service | `WebSocketService` simulates a SignalR push channel |
| REST API | ASP.NET Core controllers (`/api/machines`, `/api/alarms`) | `MockApiService` returns the same DTOs |
| Alarm engine | Backend rules engine + persistent alarm store | `AlarmService` with acknowledge / clear actions |
| Operator UI | HMI on a hardened touch panel | Angular SPA, dark theme, large touch-friendly tiles |

The app's frontend code is **transport-agnostic** — switching to a real .NET backend means changing a single service file (`MockApiService` → `HttpClient` calls; `WebSocketService` → `@microsoft/signalr` HubConnection), nothing else.

---

## Run it locally

Requires Node 18+ and npm.

```bash
npm install
npm start         # serves on http://localhost:4200
npm test          # runs Karma + Jasmine in headless Chrome
npm run build     # produces a production bundle in dist/
```

---

## Project layout

```
src/app
├── app.component.ts          # shell + router outlet
├── app.config.ts             # standalone bootstrap config
├── app.routes.ts             # lazy-loaded routes
├── core
│   ├── models                # Machine, Telemetry, Alarm
│   └── services              # MachineService, WebSocketService,
│                             # AlarmService, MockApiService
├── features
│   ├── dashboard             # Plant overview
│   ├── machine-detail        # Live charts + controls
│   └── alarms                # Alarm management
└── shared/components
    ├── header                # Top bar with live clock + alarm badges
    ├── status-tile           # Per-machine card
    ├── live-chart            # Sliding-window real-time chart
    ├── gauge                 # SVG semi-circle KPI gauge
    └── alarm-row             # Alarm list row
```

---

## Highlights for review

- **Signals everywhere.** `MachineService.machines`, `summary`, `AlarmService.criticalCount` are all reactive. Components just read them — no Subject management in templates.
- **Sliding-window charts.** `MachineDetailComponent` keeps a 30-point window per metric and updates Chart.js incrementally on each WebSocket emission.
- **Memory-safe streams.** `takeUntilDestroyed(destroyRef)` everywhere a long-lived stream is subscribed.
- **Domain-accurate seed data.** Production lines are named after XENON's actual customer segments (Hydrogen Cell Stacking, EV Battery Pack, Medical Device Sub-assembly, 5G Smart-City Module).
- **Alarm conventions.** Severity (`info` / `warning` / `critical`), state machine (`active` → `acknowledged` → `cleared`), source-tag identifier, operator stamp on acknowledgement — modeled after IEC 62682.
- **Tested.** 13 unit tests covering state initialization, derived signals, telemetry merge logic, and alarm transitions.

---

## Built by

Jattin — applying for the **Werkstudent Frontend** position at XENON Automation, Dresden.
This project was built to demonstrate the exact skill profile in the job posting: **Angular**, **REST APIs**, **WebSockets / SignalR-style real-time**, **SCADA/HMI UI**, **tests**.

Contact for the application: [bewerbung@xenon-automation.com](mailto:bewerbung@xenon-automation.com)
