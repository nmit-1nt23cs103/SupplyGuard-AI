
function StatCard({
  title,
  value,
  icon: Icon,
  color = 'blue',
  subtitle
}) {

  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    orange: 'bg-orange-100 text-orange-600',
    purple: 'bg-purple-100 text-purple-600',
    yellow: 'bg-yellow-100 text-yellow-600'
  }

  return (
    <div className="bg-white rounded-xl border
      border-slate-200 p-5 shadow-sm hover:shadow-md
      transition-shadow">

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        {Icon && (
          <div className={`p-3 rounded-xl ${colors[color] || colors.blue}`}>
            <Icon size={22} />
          </div>
        )}

      </div>

      <h2 className="text-3xl font-bold text-slate-900 mt-3">
        {value}
      </h2>

      {subtitle && (
        <p className="text-xs text-slate-500 mt-2">
          {subtitle}
        </p>
      )}

    </div>
  )
}

export default StatCard
