# Quick Start Guide

Get your OCR to PDF app running in 5 minutes!

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Copy this template and add your actual keys
REPLICATE_API_TOKEN=your_replicate_token
ANTHROPIC_API_KEY=your_anthropic_key
```

Need API keys? See [ENV_SETUP.md](./ENV_SETUP.md) for detailed instructions.

## Step 3: Run the Development Server

```bash
npm run dev
```

## Step 4: Open the App

Navigate to [http://localhost:3000](http://localhost:3000)

## Step 5: Upload an Image

1. Drag and drop an image or click to browse
2. Click "Generate PDF"
3. Wait for processing (30-60 seconds)
4. Your PDF will download automatically!

## Troubleshooting

### Server won't start
- Make sure Node.js 18+ is installed
- Delete `node_modules` and `.next` folders, then run `npm install` again

### API errors
- Check that `.env.local` exists and contains valid API keys
- Verify you're not rate-limited on Replicate or Anthropic

### Build errors
```bash
npm run build
```

If build succeeds, the app is ready for production!

## Next Steps

- Customize the UI in `app/page.tsx`
- Modify PDF formatting in `app/api/generate-pdf/route.ts`
- Adjust OCR settings in `app/api/ocr/route.ts`

Happy coding! 🚀

