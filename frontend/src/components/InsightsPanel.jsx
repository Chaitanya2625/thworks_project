import React, {useEffect, useState} from 'react'
import { api } from '../services/api'
export default function InsightsPanel(){
  const [insights, setInsights] = useState(null)
  useEffect(()=>{ api.get('/insights').then(r=>setInsights(r.data)).catch(()=>{}) }, [])
  if(!insights) return null
  return (
    <div className="mt-6 p-4 bg-white rounded shadow">
      <div className="font-semibold mb-2">Insights</div>
      <div>Total tasks: {insights.total}</div>
      <div className="text-sm text-gray-600 mt-2">{insights.suggestion}</div>
    </div>
  )
}
