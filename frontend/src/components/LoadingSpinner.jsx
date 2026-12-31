import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ text = "Loading data...", size = "md" }) => {
  const sizeClasses = {
    sm: "w-5 h-5",
    md: "w-8 h-8",
    lg: "w-12 h-12"
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3 text-gray-500">
      <Loader2 className={`${sizeClasses[size] || sizeClasses.md} animate-spin text-green-600`} />
      {text && <p className="text-sm font-medium">{text}</p>}
    </div>
  );
};

export const SkeletonCard = () => (
  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs animate-pulse">
    <div className="w-full h-44 bg-gray-200 rounded-xl mb-4" />
    <div className="h-5 bg-gray-200 rounded-md w-3/4 mb-2" />
    <div className="h-4 bg-gray-200 rounded-md w-1/2 mb-4" />
    <div className="h-8 bg-gray-200 rounded-lg w-full" />
  </div>
);
