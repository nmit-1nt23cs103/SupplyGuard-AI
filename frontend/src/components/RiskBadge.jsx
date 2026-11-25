
function RiskBadge({ risk }) {

  const styles = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-yellow-100 text-yellow-700',
    Low: 'bg-green-100 text-green-700',
    Anomaly: 'bg-red-100 text-red-700',
    Normal: 'bg-green-100 text-green-700',
    'Late Delivery': 'bg-red-100 text-red-700',
    'Not Late': 'bg-green-100 text-green-700',
    'Order Immediately': 'bg-red-100 text-red-700',
    'Reorder Soon': 'bg-yellow-100 text-yellow-700',
    'No Order Required': 'bg-green-100 text-green-700'
  }

  return (
    <span className={`inline-flex items-center
      px-3 py-1 rounded-full text-xs font-semibold
      ${styles[risk] || 'bg-slate-100 text-slate-700'}`}>

      {risk || 'Unknown'}

    </span>
  )
}

export default RiskBadge
