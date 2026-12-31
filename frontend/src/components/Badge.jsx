import React from 'react';

export const QualityBadge = ({ grade }) => {
  const styles = {
    A: "bg-green-100 text-green-800 border-green-200",
    B: "bg-amber-100 text-amber-800 border-amber-200",
    C: "bg-gray-100 text-gray-800 border-gray-200"
  };

  const style = styles[grade] || styles.A;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border ${style}`}>
      Grade {grade}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const normalized = status?.toLowerCase() || '';
  let style = "bg-gray-100 text-gray-700 border-gray-200";

  if (normalized.includes('deliver') || normalized === 'fulfilled' || normalized === 'completed') {
    style = "bg-green-100 text-green-800 border-green-200";
  } else if (normalized.includes('pending') || normalized === 'open') {
    style = "bg-yellow-100 text-yellow-800 border-yellow-200";
  } else if (normalized.includes('dispatch') || normalized.includes('transit') || normalized === 'in progress') {
    style = "bg-blue-100 text-blue-800 border-blue-200";
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${style}`}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70" />
      {status}
    </span>
  );
};
