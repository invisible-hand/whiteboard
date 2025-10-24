import { NextRequest, NextResponse } from "next/server";
import Replicate from "replicate";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Please upload PNG, JPG, JPEG, or WEBP" },
        { status: 400 }
      );
    }

    // Convert file to base64 data URI
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const dataUri = `data:${file.type};base64,${base64}`;

    // Initialize Replicate client
    const replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN,
    });

    // Run OCR with Replicate's marker model
    const output = await replicate.run("datalab-to/marker", {
      input: {
        file: dataUri,
        mode: "accurate",
        use_llm: true,
        format_lines: true,
      },
    }) as { markdown: string };

    if (!output || !output.markdown) {
      return NextResponse.json(
        { error: "OCR processing failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      markdown: output.markdown,
    });
  } catch (error) {
    console.error("OCR Error:", error);
    return NextResponse.json(
      { error: "Failed to process image", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

