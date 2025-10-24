"use client";

import { useState, useMemo, memo } from "react";

interface PDFPreviewProps {
  pdfBlob: Blob | null;
  documentTitle: string;
  onAccept: () => void;
}

function PDFPreview({
  pdfBlob,
  documentTitle,
  onAccept,
}: PDFPreviewProps) {
  const pdfUrl = useMemo(() => {
    if (!pdfBlob) return null;
    return URL.createObjectURL(pdfBlob);
  }, [pdfBlob]);

  if (!pdfBlob || !pdfUrl) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white text-center">
        Your PDF is Ready
      </h2>

      <div className="aspect-w-16 aspect-h-9 bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden">
        <iframe
          src={pdfUrl}
          className="w-full h-[70vh]"
          title={documentTitle}
        />
      </div>

      <div className="flex justify-center">
        <button
          onClick={onAccept}
          className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-200"
        >
          Download PDF
        </button>
      </div>
    </div>
  );
}

// Memoize the component to prevent unnecessary re-renders
export default memo(PDFPreview, (prevProps, nextProps) => {
  return (
    prevProps.pdfBlob === nextProps.pdfBlob &&
    prevProps.documentTitle === nextProps.documentTitle
  );
});

