import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { jsPDF } from "jspdf";
import fs from "fs";
import path from "path";

export async function POST(request: NextRequest) {
  try {
    const { markdown, filename } = await request.json();

    if (!markdown) {
      return NextResponse.json(
        { error: "No markdown content provided" },
        { status: 400 }
      );
    }

    // Initialize Anthropic client
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    let documentTitle = "";
    if (filename) {
      // Generate a smart title with Claude
      try {
        const titleMessage = await anthropic.messages.create({
          model: "claude-sonnet-4-5-20250929",
          max_tokens: 100,
          messages: [
            {
              role: "user",
              content: `Based on this document content, generate a short, descriptive, and engaging title (3-6 words). Make it sound natural and interesting, like "Saturday Evening Board Photo" or "Q3 Financial Summary Report". Just return the title, nothing else.

Content preview:
${markdown.substring(0, 500)}...`,
            },
          ],
        });

        documentTitle = titleMessage.content[0].type === "text" ? titleMessage.content[0].text.replace(/"/g, '') : "Document";
      } catch (e) {
        console.error("Title generation failed, falling back to filename", e);
        documentTitle = filename 
          ? filename.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ")
          : "Document";
      }
    } else {
      documentTitle = "Document";
    }

    // Let Claude handle ALL the cleaning and formatting in one pass
    const prompt = `Clean up this OCR output and format it as beautiful markdown:

${markdown}

Fix any OCR errors, add proper structure and formatting, but keep the original content intact. Don't add summaries or extra content.`;

    // Use Claude to format the markdown into structured PDF content
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 4096,
      system: `You are an expert at cleaning up OCR text and formatting documents.

OCR systems often misread bullet points as characters like "%l", "%I", "•l", etc. These are ERRORS, not content. When you see patterns like this at the start of lines, recognize them as malformed bullet points and fix them.

Your job: Take messy OCR output and return clean, beautifully formatted markdown. Fix OCR errors, add proper structure, but keep the actual content intact.`,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    let formattedContent = message.content[0].type === "text" ? message.content[0].text : markdown;

    // --- START DEEP DIAGNOSTIC LOGGING ---
    console.log("!!! DEEP DIAGNOSTIC: INTERROGATING CHARACTERS !!!");
    const problemLines = formattedContent.split('\n').filter((line: string) => line.trim().startsWith('%'));
    if (problemLines.length > 0) {
      console.log("Found problem lines. Analyzing character codes...");
      problemLines.forEach((line: string) => {
        const trimmed = line.trim();
        const firstCharCode = trimmed.charCodeAt(0);
        console.log(`Line: "${trimmed}" | First char code: ${firstCharCode}`);
        if (firstCharCode !== 37) {
          console.error(`!!! CRITICAL: First character is NOT a standard percent sign (%). It is Unicode ${firstCharCode} !!!`);
        }
      });
    } else {
      console.log("No lines starting with '%' found before cleanup.");
    }
    console.log("!!! END DEEP DIAGNOSTIC !!!");
    // --- END DEEP DIAGNOSTIC LOGGING ---

    // AGGRESSIVE FINAL SAFETY NET:
    // This regex finds any line starting with common OCR bullet errors
    // (e.g., %, *, •, followed by l, I, 1) and replaces it with a proper "- ".
    // This catches cases with or without spaces, like "%lSomething" or "% l Something".
    formattedContent = formattedContent.replace(/^\s*[%•*]\s*[lIi1]\s*/gm, "- ");

    // --- PDF Generation with jsPDF and Embedded Fonts ---
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "pt", // Use points for font sizes
      format: "a4",
    });

    try {
      const garamondRegular = fs.readFileSync(path.resolve('./node_modules/@fontsource/eb-garamond/files/eb-garamond-400-normal.ttf')).toString('base64');
      const garamondBold = fs.readFileSync(path.resolve('./node_modules/@fontsource/eb-garamond/files/eb-garamond-700-normal.ttf')).toString('base64');
      const garamondItalic = fs.readFileSync(path.resolve('./node_modules/@fontsource/eb-garamond/files/eb-garamond-400-italic.ttf')).toString('base64');
      const sourceCodePro = fs.readFileSync(path.resolve('./node_modules/@fontsource/source-code-pro/files/source-code-pro-400-normal.ttf')).toString('base64');

      doc.addFileToVFS("Garamond-Regular.ttf", garamondRegular);
      doc.addFont("Garamond-Regular.ttf", "Garamond", "normal");
      doc.addFileToVFS("Garamond-Bold.ttf", garamondBold);
      doc.addFont("Garamond-Bold.ttf", "Garamond", "bold");
      doc.addFileToVFS("Garamond-Italic.ttf", garamondItalic);
      doc.addFont("Garamond-Italic.ttf", "Garamond", "italic");
      doc.addFileToVFS("SourceCodePro-Regular.ttf", sourceCodePro);
      doc.addFont("SourceCodePro-Regular.ttf", "SourceCodePro", "normal");
    } catch(fontError) {
      console.error("--- FONT EMBEDDING ERROR ---", fontError);
      // Fallback to standard fonts
    }

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 72; // points
    const maxWidth = pageWidth - margin * 2;
    let yPosition = margin;

    // Layout constants for consistent spacing
    const lineHeight = 16; // points per line
    const sectionSpacing = 12; // space between blocks
    const bulletIndent = 20;

    const checkNewPage = (requiredSpace: number) => {
      if (yPosition + requiredSpace > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        yPosition = margin;
      }
    };

    // --- Strict, Typographic Design ---
    
    // Title block with subtle tint
    const accent = { r: 54, g: 79, b: 199 }; // deep indigo
    doc.setFillColor(accent.r, accent.g, accent.b);
    doc.setDrawColor(accent.r, accent.g, accent.b);
    doc.setLineWidth(0);
    if ((doc as any).setGState) {
      (doc as any).setGState(new (doc as any).GState({ opacity: 0.08 }));
    }
    doc.rect(0, yPosition - 40, pageWidth, 80, "F");
    if ((doc as any).setGState) {
      (doc as any).setGState(new (doc as any).GState({ opacity: 1 }));
    }

    // Title
    doc.setFont("Garamond", "bold");
    doc.setTextColor(20, 20, 20);
    doc.setFontSize(28);
    doc.text(documentTitle, pageWidth / 2, yPosition, { align: "center" });
    // Accent underline
    const titleWidth = doc.getTextWidth(documentTitle);
    doc.setLineWidth(1);
    doc.setDrawColor(accent.r, accent.g, accent.b);
    doc.line((pageWidth - titleWidth) / 2, yPosition + 8, (pageWidth + titleWidth) / 2, yPosition + 8);
    yPosition += 3 * lineHeight; // space after title

    const lines = formattedContent.split("\n");

    for (const rawLine of lines) {
      const trimmedLine = rawLine.trim();

      if (!trimmedLine) {
        yPosition += sectionSpacing;
        continue;
      }

      if (trimmedLine.startsWith("# ")) {
        // H1
        const text = trimmedLine.substring(2);
        const needed = lineHeight + sectionSpacing;
        checkNewPage(needed + 6);
        // colored side rule
        doc.setDrawColor(accent.r, accent.g, accent.b);
        doc.setLineWidth(2);
        doc.line(margin - 8, yPosition - (lineHeight - 6), margin - 8, yPosition + 4);
        doc.setTextColor(25, 25, 25);
        doc.setFont("Garamond", "bold");
        doc.setFontSize(18);
        doc.text(text, margin, yPosition);
        yPosition += needed;
      } else if (trimmedLine.startsWith("## ")) {
        // H2
        const text = trimmedLine.substring(3);
        const w = doc.getTextWidth(text);
        checkNewPage(lineHeight + sectionSpacing);
        doc.setFont("Garamond", "bold");
        doc.setFontSize(14);
        doc.setTextColor(40, 40, 40);
        doc.text(text, margin, yPosition);
        doc.setDrawColor(accent.r, accent.g, accent.b);
        doc.setLineWidth(0.5);
        doc.line(margin, yPosition + 4, margin + w, yPosition + 4);
        yPosition += lineHeight + 4;
      } else if (trimmedLine.startsWith("### ")) {
        // H3
        const text = trimmedLine.substring(4);
        checkNewPage(lineHeight + sectionSpacing);
        doc.setFont("Garamond", "bold");
        doc.setFontSize(12);
        doc.setTextColor(50, 50, 50);
        doc.text(text, margin, yPosition);
        yPosition += lineHeight;
      } else if (/^\d+\.\s/.test(trimmedLine)) {
        // Numbered list item with wrapping
        const match = trimmedLine.match(/^(\d+)\.\s(.*)$/);
        const num = match ? match[1] : "1";
        const content = match ? match[2] : trimmedLine;
        const numText = num + ".";
        doc.setFont("Garamond", "bold");
        doc.setFontSize(11);
        const numWidth = doc.getTextWidth(numText);
        const wrapWidth = maxWidth - (numWidth + 8);
        const textLines = doc.splitTextToSize(content, wrapWidth);
        checkNewPage(textLines.length * lineHeight + 2);
        doc.text(numText, margin, yPosition);
        doc.setFont("Garamond", "normal");
        doc.setTextColor(25, 25, 25);
        doc.text(textLines, margin + numWidth + 8, yPosition);
        yPosition += textLines.length * lineHeight;
      } else if (trimmedLine.startsWith("- ")) {
        // Bullet list item with wrapping
        const content = trimmedLine.substring(2);
        const textLines = doc.splitTextToSize(content, maxWidth - bulletIndent);
        checkNewPage(textLines.length * lineHeight + 2);
        doc.setTextColor(accent.r, accent.g, accent.b);
        doc.setFont("Garamond", "normal");
        doc.setFontSize(11);
        doc.text("•", margin, yPosition);
        doc.setTextColor(25, 25, 25);
        doc.text(textLines, margin + bulletIndent, yPosition);
        yPosition += textLines.length * lineHeight;
      } else if (trimmedLine.startsWith("> ")) {
        // Blockquote
        const content = trimmedLine.substring(2);
        const textLines = doc.splitTextToSize(content, maxWidth - 16);
        checkNewPage(textLines.length * lineHeight + 6);
        doc.setFont("Garamond", "italic");
        doc.setFontSize(11);
        doc.setTextColor(90, 90, 90);
        doc.text(textLines, margin + 16, yPosition);
        yPosition += textLines.length * lineHeight + 6;
        doc.setTextColor(25, 25, 25);
      } else if (/^!\[(.*?)\]\((.*?)\)/.test(trimmedLine)) {
        // Markdown image: render a tasteful caption instead
        const altMatch = trimmedLine.match(/^!\[(.*?)\]\((.*?)\)/);
        const alt = (altMatch && altMatch[1]) ? altMatch[1] : "Image";
        const caption = `[Image: ${alt}]`;
        const textLines = doc.splitTextToSize(caption, maxWidth);
        checkNewPage(textLines.length * lineHeight + 2);
        doc.setFont("Garamond", "italic");
        doc.setFontSize(10);
        doc.setTextColor(90, 90, 90);
        doc.text(textLines, margin, yPosition);
        yPosition += textLines.length * lineHeight;
        doc.setTextColor(25, 25, 25);
      } else {
        // Paragraph
        const textLines = doc.splitTextToSize(trimmedLine, maxWidth);
        checkNewPage(textLines.length * lineHeight + sectionSpacing);
        doc.setFont("Garamond", "normal");
        doc.setFontSize(11);
        doc.setTextColor(25, 25, 25);
        doc.text(textLines, margin, yPosition);
        yPosition += textLines.length * lineHeight + sectionSpacing;
      }
    }

    const pdfBase64 = doc.output("datauristring");

    // Return PDF data and title
    return NextResponse.json({ 
      pdfUrl: pdfBase64,
      title: documentTitle,
    });
  } catch (error) {
    console.error("PDF Generation Error:", error);
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 });
  }
}
