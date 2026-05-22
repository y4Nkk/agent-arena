export default function ProgressBar({ score, accentColor }) {
  const percentage = Math.min(Math.max(score * 10, 0), 100);

  return (
    <div className="px-4 py-3 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-gray-500">面试进度</span>
        <span className="text-xs font-semibold" style={{ color: accentColor }}>
          {percentage}%
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${percentage}%`,
            backgroundColor: accentColor,
          }}
        />
      </div>
    </div>
  );
}
