# Build and Test Guide for ReadFast Chrome Extension

This guide will walk you through building and testing the ReadFast Chrome extension.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create placeholder icons (if not already created)
npm run create-icons

# 3. Build the extension
npm run build

# 4. Load the 'dist' folder in Chrome at chrome://extensions/
```

## Prerequisites

- Node.js (v18 or higher recommended)
- npm (comes with Node.js)
- Google Chrome or Chromium-based browser

## Step 1: Install Dependencies

First, install all required dependencies:

```bash
npm install
```

This will install all packages listed in `package.json`, including:
- React and React DOM
- Vite and build tools
- TypeScript
- Tailwind CSS
- Other dependencies

## Step 2: Create Extension Icons (Required)

The extension manifest references icon files that need to be created. Create the icons directory and add icon files:

```bash
mkdir -p public/icons
```

You'll need to create three icon files:
- `public/icons/icon16.png` (16x16 pixels)
- `public/icons/icon48.png` (48x48 pixels)
- `public/icons/icon128.png` (128x128 pixels)

**Note:** You can use any image editor or online tool to create these icons. For testing purposes, you can create simple placeholder images, but for production, use proper icons that represent your extension.

## Step 3: Build the Extension

Build the extension for production:

```bash
npm run build
```

This command will:
1. Run TypeScript compiler (`tsc -b`) to check for type errors
2. Build the project with Vite (`vite build`)
3. Output files to the `dist/` directory

The build process will:
- Compile TypeScript files
- Bundle React components
- Process CSS with Tailwind
- Copy files from `public/` to `dist/`
- Generate optimized production files

## Step 4: Verify Build Output

After building, check that the `dist/` directory contains:
- `manifest.json` (copied from `public/`)
- `index.html` (popup HTML)
- `src/popup/index.js` (popup script)
- `src/content/index.js` (content script)
- `src/background/index.js` (background service worker)
- `content-loader.js` (copied from `public/`)
- `assets/` folder with CSS and JS chunks
- `icons/` folder with icon files (if created)

## Step 5: Load Extension in Chrome

1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the `dist/` folder from your project directory
6. The extension should now appear in your extensions list

## Step 6: Test the Extension

### Test Popup
1. Click the extension icon in the Chrome toolbar
2. The popup should open (this is the React app from `src/popup/`)
3. Verify the UI loads correctly

### Test Content Script
1. Navigate to any website (e.g., `https://example.com`)
2. The content script should load automatically
3. Check the browser console (F12) for any errors
4. Verify the content script functionality works as expected

### Test Background Service Worker
1. Go to `chrome://extensions/`
2. Find your extension
3. Click **"service worker"** or **"background page"** link
4. This opens the service worker console
5. Check for any errors or logs

### Test Extension Features
- Test all functionality specific to your extension
- Check that permissions work correctly
- Verify storage operations
- Test context menu items (if applicable)

## Step 7: Debugging

### View Console Logs
- **Popup**: Right-click the extension icon → Inspect popup
- **Content Script**: Open DevTools on any webpage (F12)
- **Background**: Go to `chrome://extensions/` → Click "service worker" link

### Common Issues

1. **Extension won't load**
   - Check that all required files exist in `dist/`
   - Verify `manifest.json` is valid JSON
   - Check for errors in the extensions page

2. **Icons not showing**
   - Ensure icon files exist in `dist/icons/`
   - Verify icon paths in `manifest.json` are correct
   - Check file permissions

3. **Content script not running**
   - Verify `content-loader.js` is in `dist/`
   - Check that `src/content/index.js` exists
   - Look for errors in the page console

4. **Build errors**
   - Run `npm run lint` to check for code issues
   - Verify TypeScript compilation: `tsc -b`
   - Check that all dependencies are installed

## Development Workflow

### Development Mode
For development with hot-reload (note: this is for web development, not extension development):

```bash
npm run dev
```

**Note:** Chrome extensions don't support hot-reload directly. You'll need to:
1. Make changes to your code
2. Rebuild: `npm run build`
3. Reload the extension in `chrome://extensions/` (click the reload icon)

### Linting
Check code quality:

```bash
npm run lint
```

## Production Build Checklist

Before distributing your extension:

- [ ] All dependencies installed
- [ ] Icons created and added
- [ ] Build completes without errors
- [ ] Extension loads in Chrome
- [ ] All features tested
- [ ] No console errors
- [ ] Manifest version and permissions are correct
- [ ] Extension name and description are updated
- [ ] Version number is appropriate

## Additional Resources

- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration Guide](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Chrome Extension Best Practices](https://developer.chrome.com/docs/extensions/mv3/devguide/)

