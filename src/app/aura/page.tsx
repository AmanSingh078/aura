"use client";

import { Suspense, useEffect } from 'react';
import AuraChatPages from '@/components/sections/AuraChatPages';
import ErrorReporter from '@/components/ErrorReporter';

// Create a client component that uses useSearchParams
function AuraContent() {
  const handleBack = () => {
    window.history.back();
  };

  return (
    <div className="min-h-screen bg-black">
      <ErrorReporter />
      <AuraChatPages onBack={handleBack} />
    </div>
  );
}

// Loading component for Suspense
function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="flex flex-col items-center">
        <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-white text-lg">Loading Aura Experience...</p>
      </div>
    </div>
  );
}

// Wrap the client component in Suspense
export default function AuraPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <AuraContent />
    </Suspense>
  );
}