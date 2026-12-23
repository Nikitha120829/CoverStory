# Coverstory

A mobile-first, clickable health-insurance pre-admission demo built with React, Vite, JavaScript, CSS and Lucide React.

## Run locally

Install Node.js 20.19+ or 22.12+ and npm, then run these commands from this folder.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Enter any 10-digit phone number and use the demo verification code **123456**. No SMS is sent.

To check the production build, run `npm run build`. Run `npm run preview` to serve that build locally.

## Demo journey

The dashboard opens after verification. Start the pre-admission check or use the navigation to visit the policy reader, medical timeline, assessment, cost estimator and claim checklist. The continuation buttons guide you through the review screens. Demo sign-in and checklist selections persist in browser storage until sign-out or storage is cleared.

The scenario is fixed to 23 December 2026 for the 18-day countdown. All policy, hospital and payment details are fictional and illustrative. No insurer, hospital, authentication or AI services are connected. The assessment and estimates do not guarantee claim approval.

## Project structure

```text
index.html          Vite entry
vite.config.js      Vite configuration
src/
  main.jsx          App, shared components and seven screens
  data.js           Local sample policy, timeline and documents
  demoSession.js    Demo session and browser navigation
  estimate.js       Illustrative cost calculations
  style.css         Responsive styling
  refinements.css   Journey and cost breakdown styling
  design.css        Shared visual and responsive refinements
```

## Offline demo

Open `demo/Coverstory.html` in a browser. Use any 10-digit number and demo code **123456**.

The source archive is also available in `downloads/coverstory.zip`.
