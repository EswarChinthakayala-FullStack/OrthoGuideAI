import React from 'react';

export default function StatCard({ title, value, change, icon, active }) {
  const isPositive = change && change.startsWith("+");
  
  return (
    <div className={`border rounded-md p-6 shadow-sm transition-all ${active ? "bg-gray-900 text-white border-gray-900" : "bg-white border-gray-200"}`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-2 rounded-md ${active ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-600"}`}>
          {icon}
        </div>
        {change && change !== "0%" && (
          <span className={`text-[11px] font-bold px-2 py-1 rounded-full ${isPositive ? (active ? "bg-green-500/20 text-green-400" : "bg-green-50 text-green-600") : "bg-red-50 text-red-600"}`}>
            {change}
          </span>
        )}
      </div>
      <div>
        <p className={`text-3xl font-bold mb-1 ${active ? "text-white" : "text-gray-900"}`}>{value}</p>
        <p className={`text-sm font-medium ${active ? "text-gray-400" : "text-gray-500"}`}>{title}</p>
      </div>
    </div>
  );
}
