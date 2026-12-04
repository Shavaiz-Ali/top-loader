# @shavaizali/next-top-loader

A lightweight, customizable top loading progress bar for Next.js App Router applications. Works seamlessly with Next.js 13, 14, and 15.

![NPM Version](https://img.shields.io/npm/v/@shavaizali/next-top-loader)
![License](https://img.shields.io/npm/l/@shavaizali/next-top-loader)
![Bundle Size](https://img.shields.io/bundlephobia/minzip/@shavaizali/next-top-loader)

## ✨ Features

- ✅ **App Router Compatible** - Built specifically for Next.js 13+ App Router
- ✅ **Automatic Detection** - Shows progress for internal links and browser back and forward navigation
- ✅ **Manual Control** - Programmatically trigger the loader for API calls or custom scenarios
- ✅ **Highly Customizable** - 10+ configuration options for colors, animations, and behavior
- ✅ **TypeScript First** - Written in TypeScript with full type definitions
- ✅ **Zero Dependencies** - Uses Next.js, React, and React DOM as peer dependencies
- ✅ **Lightweight** - Minimal bundle size impact with tree-shaking support
- ✅ **Smooth Animations** - CSS-based animations with customizable easing

## 📦 Installation

```bash
npm install @shavaizali/next-top-loader
```

or

```bash
yarn add @shavaizali/next-top-loader
```

or

```bash
pnpm add @shavaizali/next-top-loader
```

## Quick Start

Mount `LoaderProvider` and `TopLoader` in your App Router layout and import the stylesheet for the spinner animation and reduced-motion styles.

```tsx
import type { ReactNode } from "react";
import TopLoader, { LoaderProvider } from "@shavaizali/next-top-loader";
import "@shavaizali/next-top-loader/styles.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LoaderProvider>
          <TopLoader />
          {children}
        </LoaderProvider>
      </body>
    </html>
  );
}
```

## Configuration

| Prop              | Type      | Default  | Description                                        |
| ----------------- | --------- | -------- | -------------------------------------------------- |
| `color`           | `string`  | `"#29D"` | Color of the progress bar                          |
| `height`          | `number`  | `3`      | Height of the progress bar in pixels               |
| `speed`           | `number`  | `200`    | Animation speed in milliseconds                    |
| `easing`          | `string`  | `"ease"` | CSS easing function for animations                 |
| `shadow`          | `boolean` | `true`   | Whether to show a shadow below the bar             |
| `showSpinner`     | `boolean` | `true`   | Whether to show the spinner on the right           |
| `initialPosition` | `number`  | `0.08`   | Initial position of the bar (0-1)                  |
| `crawl`           | `boolean` | `true`   | Whether the bar should crawl forward automatically |
| `crawlSpeed`      | `number`  | `200`    | Speed of the crawl animation in ms                 |
| `zIndex`          | `number`  | `9999`   | Z-index of the loader                              |

## 🎯 Manual Control

You can manually control the loader for API calls, form submissions, or any async operation:

### Basic Manual Trigger

```tsx
"use client";

import { useLoader } from "@shavaizali/next-top-loader";

export function MyComponent() {
  const { startLoader, stopLoader } = useLoader();

  const handleClick = async () => {
    startLoader();

    try {
      const response = await fetch("/api/data");
      const data = await response.json();
      // Process data...
    } finally {
      stopLoader();
    }
  };

  return <button onClick={handleClick}>Load Data</button>;
}
```

### With Progress Control

```tsx
"use client";

import { useLoader } from "@shavaizali/next-top-loader";

export function UploadComponent() {
  const { startLoader, stopLoader, setProgress } = useLoader();

  const handleUpload = async (file: File) => {
    startLoader();

    // Simulate upload with progress
    for (let i = 0; i <= 100; i += 10) {
      setProgress(i);
      await uploadChunk(file, i);
    }

    stopLoader();
  };

  return (
    <input type="file" onChange={(e) => {
      const file = e.target.files?.[0];
      if (file) void handleUpload(file);
    }} />
  );
}
```

### API Reference

The `useLoader` hook provides three functions:

- **`startLoader()`** - Start showing the loading bar
- **`stopLoader()`** - Complete the loading animation and hide the bar
- **`setProgress(progress: number)`** - Set progress (0–100) and take over from automatic crawling for the current operation

## 🎨 Customization Examples

### Matching Your Brand

```tsx
<TopLoader
  color="#FF6B6B" // Custom brand color
  height={4} // Thicker bar
  shadow={true} // Glow effect
/>
```

### Minimal Style

```tsx
<TopLoader color="#000000" height={2} showSpinner={false} shadow={false} />
```

### Fast and Snappy

```tsx
<TopLoader speed={100} crawlSpeed={100} easing="linear" />
```

## 🧪 How It Works

The loader starts on an eligible internal link or a browser history change. `usePathname()` and `useSearchParams()` tell it when the destination commits. Hash-only links, same-URL links, modified clicks, external links, and links that open another tab are ignored. If a navigation never commits, the automatic loader clears after 10 seconds.

For programmatic navigation such as `router.push()`, `router.replace()`, or `router.refresh()`, use the manual controls with React's `useTransition` to track pending work. Use the same manual controls around asynchronous server actions. Manual progress takes precedence while a manually controlled operation is active.

## 📝 TypeScript Support

The package is written in TypeScript and includes full type definitions:

```tsx
import type { TopLoaderProps } from "@shavaizali/next-top-loader";

// All props are typed
const config: TopLoaderProps = {
  color: "#0070f3",
  height: 3,
};

```

## ⚠️ Important Notes

1. **Client Hooks**: Call `useLoader()` in a Client Component under `LoaderProvider`. You can mount `LoaderProvider` and `TopLoader` directly in a Server Component layout.

2. **CSS Import**: Don't forget to import the styles:

   ```tsx
   import "@shavaizali/next-top-loader/styles.css";
   ```

3. **App Router Only**: This package is designed specifically for the Next.js App Router (Next.js 13+). It will not work with the Pages Router.

4. **React 18/19**: Requires React 18 or React 19.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Write or update tests as needed
5. Commit your changes: `git commit -am 'Add new feature'`
6. Push to the branch: `git push origin feature/my-feature`
7. Submit a pull request

### Development Setup

```bash
# Clone the repository
git clone https://github.com/Shavaiz-Ali/next-top-loader.git
cd next-top-loader

# Install dependencies
npm ci

# Build the package
npm run build

# Run the demo app
cd example
npm ci
npm run dev
```

## 📄 License

MIT © Shavaiz Ali

## 🙏 Acknowledgments

This package was created as an alternative to `nextjs-toploader` with better support for the Next.js App Router and modern React features.

## 📦 Publishing

### Prerequisites

1. Update version in `package.json`
2. Build the package: `npm run build`
3. Test thoroughly using the example app

### Publish to NPM

```bash
# Login to NPM (if not already logged in)
npm login

# Publish the package
npm publish --access public
```

### Version Management

Follow semantic versioning:

- **Patch** (1.0.x) - Bug fixes
- **Minor** (1.x.0) - New features (backwards compatible)
- **Major** (x.0.0) - Breaking changes

```bash
# Bump version
npm version patch  # or minor, or major

# Publish
npm publish --access public
```

### What Gets Published

The published package includes:

- `/dist` - Compiled JavaScript and TypeScript declarations
- `README.md` - Documentation
- `LICENSE` - License file
- `package.json` - Package metadata

Source files (`/src`) and example app are excluded via `.npmignore`.

## 🔗 Links

- [NPM Package](https://www.npmjs.com/package/@shavaizali/next-top-loader)
- [GitHub Repository](https://github.com/Shavaiz-Ali/next-top-loader)
- [Report Issues](https://github.com/Shavaiz-Ali/next-top-loader/issues)
- [Next.js Documentation](https://nextjs.org/docs)

## 💬 Support

If you have questions or need help:

1. Check the [documentation](#quick-start)
2. Search [existing issues](https://github.com/Shavaiz-Ali/next-top-loader/issues)
3. Open a [new issue](https://github.com/Shavaiz-Ali/next-top-loader/issues/new)

---

**Made with ❤️ for the Next.js community**
