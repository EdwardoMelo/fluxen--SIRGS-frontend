# Fluxen Frontend

Dashboard for Fluxen equipment telemetry, users, clients, and metrics.

Live site: https://www.fluxen.cloud

## Screenshot

TODO: add a screenshot of the live app.

## Features

- Login and register
- Home dashboard
- Equipment, metrics, clients, and users pages

Some pages are still stubs, including a form page that only renders its name.

## Tech Stack

- React 19, TypeScript, Vite
- React Router, Redux Toolkit
- MUI and MUI X Data Grid
- Axios, Tailwind CSS

## Getting Started

```bash
npm install
npm run dev
```

`src/api.ts` currently points at `http://localhost:3000`. There is no `.env.example`.

Build with `npm run build`.

## Project Status

The frontend is deployed at fluxen.cloud. It depends on `fluxen--SIRGS-backend`.
