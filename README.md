# AI-Powered OCR to PDF Converter

A modern Next.js application that converts images to beautifully formatted PDFs using AI-powered OCR and document formatting.

## Features

- 🖼️ **Image Upload**: Drag-and-drop or click to upload images (PNG, JPG, JPEG, WEBP)
- 🔍 **AI OCR**: Extract text from images using Replicate's marker model
- 🤖 **Smart Formatting**: Claude AI formats and enhances the extracted text
- 🎨 **Intelligent Naming**: AI generates contextual document titles (e.g., "Saturday Evening Board Photo")
- 📄 **PDF Generation**: Automatically generates professional PDF documents with beautiful design
- 🔄 **Agentic Refinement**: Preview PDF and iteratively refine with AI (up to 3 refinements)
- 💬 **Interactive Feedback**: Tell the AI what to improve and watch it refine in real-time
- ✨ **Beautiful UI**: Modern, responsive interface with Tailwind CSS
- ⚡ **Fast Processing**: Optimized API routes for quick results

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **OCR**: Replicate (datalab-to/marker model)
- **AI Formatting**: Anthropic Claude Sonnet 4.5
- **PDF Generation**: PDFKit
- **File Upload**: react-dropzone

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Replicate API token
- Anthropic API key

## Installation

1. **Clone the repository** (or navigate to the project directory)

```bash
cd DEMO_chandra_ocr
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env.local` file in the root directory:

```bash
REPLICATE_API_TOKEN=your_replicate_token_here
ANTHROPIC_API_KEY=your_anthropic_key_here
```

To get your API keys:
- **Replicate**: Sign up at [replicate.com](https://replicate.com) and get your API token
- **Anthropic**: Sign up at [anthropic.com](https://anthropic.com) and get your API key

## Usage

### Development Mode

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## How It Works

1. **Upload**: User uploads an image through the drag-and-drop interface
2. **OCR**: Image is sent to Replicate's marker model for text extraction
3. **Smart Title**: Claude AI analyzes content and generates an engaging document title
4. **Format**: Extracted markdown text is sent to Claude AI for formatting and enhancement
5. **Generate**: Formatted content is converted to a professional PDF using jsPDF
6. **Preview**: PDF is displayed in browser with embedded viewer
7. **Refine** (Optional): User can request improvements (e.g., "make it more concise")
8. **Iterate**: AI refines the PDF based on feedback (up to 3 times)
9. **Download**: User accepts and downloads the final PDF

### Agentic Refinement Loop

The app includes an intelligent refinement system:
- **Preview First**: See the PDF before downloading
- **Quick Suggestions**: One-click improvements like "Make it more concise"
- **Custom Feedback**: Describe specific changes you want
- **Iterative Improvement**: AI maintains context across refinements
- **Smart Limits**: Maximum 3 refinements to ensure quality and cost control

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── ocr/
│   │   │   └── route.ts          # OCR API endpoint
│   │   └── generate-pdf/
│   │       └── route.ts          # PDF generation endpoint
│   ├── components/
│   │   ├── ImageUploader.tsx    # Image upload component
│   │   └── ProcessingStatus.tsx # Processing status display
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main page
├── public/                       # Static assets
├── .env.local                    # Environment variables (create this)
├── next.config.js                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies and scripts
```

## API Routes

### POST /api/ocr

Accepts an image file and returns extracted markdown text.

**Request**: Multipart form data with `file` field
**Response**: JSON with `markdown` field

### POST /api/generate-pdf

Accepts markdown text and returns a formatted PDF.

**Request**: JSON with `markdown` field
**Response**: PDF file (application/pdf)

## Environment Variables

- `REPLICATE_API_TOKEN`: Your Replicate API token for OCR
- `ANTHROPIC_API_KEY`: Your Anthropic API key for Claude AI

## Troubleshooting

### API Keys Not Working

Make sure your `.env.local` file is in the root directory and contains valid API keys.

### OCR Fails

Check that:
- Image format is supported (PNG, JPG, JPEG, WEBP)
- Image file size is under 10MB
- Replicate API token is valid

### PDF Generation Fails

Ensure:
- Anthropic API key is valid
- OCR successfully extracted text
- Claude API has sufficient credits

## Contributing

Feel free to open issues or submit pull requests for improvements.

## License

ISC

## Credits

- OCR powered by [Replicate](https://replicate.com)
- AI formatting by [Anthropic Claude](https://anthropic.com)
- Built with [Next.js](https://nextjs.org)
