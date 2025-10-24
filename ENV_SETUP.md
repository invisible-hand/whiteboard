# Environment Setup Guide

This file contains instructions for setting up your environment variables.

## Required Environment Variables

Create a file named `.env.local` in the root directory of the project with the following variables:

```bash
REPLICATE_API_TOKEN=your_replicate_token_here
ANTHROPIC_API_KEY=your_anthropic_key_here
```

## Getting Your API Keys

### Replicate API Token

1. Go to [https://replicate.com](https://replicate.com)
2. Sign up or log in to your account
3. Navigate to your account settings
4. Find the "API Tokens" section
5. Copy your API token
6. Paste it in `.env.local` as `REPLICATE_API_TOKEN`

### Anthropic API Key

1. Go to [https://console.anthropic.com](https://console.anthropic.com)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key or copy an existing one
5. Paste it in `.env.local` as `ANTHROPIC_API_KEY`

## Example .env.local File

```bash
# Replicate API Token for OCR
REPLICATE_API_TOKEN=r8_abc123def456ghi789jkl012mno345pqr678stu

# Anthropic API Key for Claude AI
ANTHROPIC_API_KEY=sk-ant-api03-abc123def456ghi789jkl012mno345pqr678stu
```

## Security Notes

- **Never commit** `.env.local` to version control
- **Keep your API keys secure** and don't share them
- **Regenerate keys** if they are accidentally exposed
- The `.gitignore` file is already configured to exclude `.env.local`

## Verification

After setting up your `.env.local` file:

1. Restart your development server
2. Try uploading an image
3. If the OCR fails, check your Replicate token
4. If PDF generation fails, check your Anthropic key

