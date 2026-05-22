import { useState } from "react";

export default function StyleSelector({ styles, activeId, onSelect }) {
  return (
    <aside className="w-72 shrink-0 bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800">选择面试公司</h2>
        <p className="text-sm text-gray-500 mt-1">共 {styles.length} 家模拟公司</p>
      </div>
      <ul className="p-2 space-y-1">
        {styles.map((style) => (
          <li key={style.id}>
            <button
              onClick={() => onSelect(style.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200 text-left ${
                activeId === style.id
                  ? "bg-blue-50 border-2 border-blue-500 shadow-sm"
                  : "hover:bg-gray-50 border-2 border-transparent"
              }`}
            >
              <img
                src={style.avatar}
                alt={style.interviewerName}
                className="w-10 h-10 rounded-full object-cover border-2 border-white shadow"
              />
              <div className="min-w-0">
                <div className="font-medium text-gray-800 truncate">
                  {style.companyName}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {style.interviewerName} · {style.interviewType}
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
