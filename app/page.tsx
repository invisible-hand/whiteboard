"use client";

import { useState } from "react";
import ImageUploader from "./components/ImageUploader";
import ProcessingStatus from "./components/ProcessingStatus";
import PDFPreview from "./components/PDFPreview";

type ProcessingStep = {
  id: string;
  label: string;
  status: "pending" | "processing" | "completed" | "error";
};

type ConversationHistory = {
  feedback: string;
  iteration: number;
}[];

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [markdown, setMarkdown] = useState<string>("");
  const [documentTitle, setDocumentTitle] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);

  const [steps, setSteps] = useState<ProcessingStep[]>([
    { id: "upload", label: "Upload Image", status: "pending" },
    { id: "ocr", label: "Extract Text with AI OCR", status: "pending" },
    { id: "format", label: "Format with Claude AI", status: "pending" },
    { id: "generate", label: "Generate PDF", status: "pending" },
  ]);

  const updateStepStatus = (
    stepId: string,
    status: ProcessingStep["status"]
  ) => {
    setSteps((prev) =>
      prev.map((step) => (step.id === stepId ? { ...step, status } : step))
    );
  };

  const handleImageSelected = (file: File) => {
    setSelectedImage(file);
    setError("");
    setMarkdown("");
    setPdfBlob(null);
    setDocumentTitle("");
    setSteps([
      { id: "upload", label: "Upload Image", status: "completed" },
      { id: "ocr", label: "Extract Text with AI OCR", status: "pending" },
      { id: "format", label: "Format with Claude AI", status: "pending" },
      { id: "generate", label: "Generate PDF", status: "pending" },
    ]);
  };

  const handleProcess = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);
    setError("");
    setPdfBlob(null);

    try {
      // Step 1: Upload and OCR
      updateStepStatus("ocr", "processing");
      
      const formData = new FormData();
      formData.append("file", selectedImage);

      const ocrResponse = await fetch("/api/ocr", {
        method: "POST",
        body: formData,
      });

      if (!ocrResponse.ok) {
        const errorData = await ocrResponse.json();
        throw new Error(errorData.error || "OCR failed");
      }

      const ocrData = await ocrResponse.json();
      setMarkdown(ocrData.markdown);
      updateStepStatus("ocr", "completed");

      // Step 2: Format and Generate PDF
      updateStepStatus("format", "processing");
      
      const pdfResponse = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          markdown: ocrData.markdown,
          filename: selectedImage.name 
        }),
      });

      if (!pdfResponse.ok) {
        const errorData = await pdfResponse.json();
        throw new Error(errorData.error || "PDF generation failed");
      }

      updateStepStatus("format", "completed");

      // Step 3: Get PDF Blob for preview
      updateStepStatus("generate", "processing");
      const data = await pdfResponse.json();
      const pdfBlob = await fetch(data.pdfUrl).then(r => r.blob());
      setPdfBlob(pdfBlob);
      setDocumentTitle(data.title || "Document");
      updateStepStatus("generate", "completed");

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      setError(errorMessage);
      updateStepStatus(steps.find(s => s.status === 'processing')?.id || 'upload', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAccept = () => {
    if (!pdfBlob || !documentTitle) return;

    const url = window.URL.createObjectURL(pdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${documentTitle}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleReset = () => {
    setSelectedImage(null);
    setMarkdown("");
    setDocumentTitle("");
    setError("");
    setIsProcessing(false);
    setPdfBlob(null);
    setSteps([
      { id: "upload", label: "Upload Image", status: "pending" },
      { id: "ocr", label: "Extract Text with AI OCR", status: "pending" },
      { id: "format", label: "Format with Claude AI", status: "pending" },
      { id: "generate", label: "Generate PDF", status: "pending" },
    ]);
  };

  const allStepsCompleted = steps.every((step) => step.status === "completed");
  const showPreview = allStepsCompleted && pdfBlob;

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-950">
      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-6 space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Whiteboard to PDF
          </h1>
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              Replicate OCR
            </span>
            <span>+</span>
            <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              Claude AI
            </span>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Image Uploader */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
            <ImageUploader
              onImageSelected={handleImageSelected}
              selectedImage={selectedImage}
              disabled={isProcessing}
            />
            
            {selectedImage && !isProcessing && !allStepsCompleted && (
              <div className="mt-6 flex gap-4 justify-center">
                <button
                  onClick={handleProcess}
                  className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  Generate PDF
                </button>
                <button
                  onClick={handleReset}
                  className="px-8 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Reset
                </button>
              </div>
            )}
          </div>

          {/* Processing Status */}
          {(isProcessing || markdown || error) && !showPreview && (
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 text-center">
                Processing Status
              </h2>
              <ProcessingStatus steps={steps} currentError={error} />
            </div>
          )}

          {/* PDF Preview & Refinement */}
          {showPreview && (
            <PDFPreview
              pdfBlob={pdfBlob}
              documentTitle={documentTitle}
              onAccept={handleAccept}
            />
          )}

          {/* Show OCR output for debugging if needed */}
          {process.env.NODE_ENV === "development" && markdown && !showPreview && (
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                Extracted Text Preview
              </h2>
              <div className="max-h-64 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono">
                  {markdown.substring(0, 500)}
                  {markdown.length > 500 && "..."}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>
            Powered by{" "}
            <a
              href="https://replicate.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Replicate
            </a>{" "}
            and{" "}
            <a
              href="https://anthropic.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-600 dark:text-purple-400 hover:underline"
            >
              Anthropic Claude
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}

