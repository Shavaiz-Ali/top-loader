# Next Top Loader - Example App

This demo shows how to use `@shavaizali/next-top-loader` in a Next.js App Router application.

## Features Demonstrated

- ✅ Automatic route change detection
- ✅ Manual loader triggering
- ✅ Custom progress control
- ✅ Various configuration options

## Getting Started

From the repository root, install dependencies and build the loader. Then install and start the example.

```bash
npm ci
npm run build
cd example
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Pages

- **Home** (`/`) - Overview and quick start guide
- **About** (`/about`) - Feature details
- **Demo** (`/demo`) - Interactive manual trigger examples
- **Contact** (`/contact`) - Support information

## Try It Out

1. Navigate between pages to see automatic route detection
2. Visit the Demo page to try manual triggering
3. Observe the smooth loading animations

## Local Development

The example installs a copy of the local package from `file:..`. After editing the loader, rebuild it from the root and run `npm ci` again from `example` to install the updated build.

## Browser tests

Run these commands from `example` after installing the local package. The test runner starts the production server on port 3100.

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```
