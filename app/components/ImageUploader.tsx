"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import Image from "next/image";

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  selectedImage: File | null;
  disabled?: boolean;
}

export default function ImageUploader({
  onImageSelected,
  selectedImage,
  disabled = false,
}: ImageUploaderProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onImageSelected(acceptedFiles[0]);
      }
    },
    [onImageSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    disabled,
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
          transition-all duration-300 ease-in-out
          ${
            isDragActive
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20"
              : "border-gray-300 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-600"
          }
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
          ${selectedImage ? "bg-gray-50 dark:bg-gray-900/50" : ""}
        `}
      >
        <input {...getInputProps()} />
        
        {selectedImage ? (
          <div className="space-y-4">
            <div className="relative w-full h-64 rounded-lg overflow-hidden">
              <Image
                src={URL.createObjectURL(selectedImage)}
                alt="Selected image"
                fill
                className="object-contain"
              />
            </div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {selectedImage.name}
            </p>
            {!disabled && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Click or drag to replace image
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <svg
              className="mx-auto h-16 w-16 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="space-y-2">
              <p className="text-lg font-medium text-gray-700 dark:text-gray-200">
                {isDragActive
                  ? "Drop your image here"
                  : "Drag and drop an image"}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                or click to browse
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                PNG, JPG, JPEG, or WEBP (max 10MB)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

