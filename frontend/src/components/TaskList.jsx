import React from 'react'
export default function TaskList({ tasks=[], onUpdate, onDelete }){
  return (
    <div className="space-y-2">
      {tasks.length===0 && <div className="text-gray-500">No tasks yet</div>}
      {tasks.map(t=>(
        <div key={t.id} className="p-3 bg-white rounded shadow flex items-center justify-between">
          <div>
            <div className="font-semibold">{t.title}</div>
            <div className="text-sm text-gray-500">{t.description || '—'}</div>
          </div>
          <div className="flex gap-2">
            <button onClick={()=> onUpdate(t.id, { status: t.status==='done'?'todo':'done' })} className="px-3 py-1 border rounded">{t.status==='done'?'Undo':'Done'}</button>
            <button onClick={()=> onDelete(t.id)} className="px-3 py-1 bg-red-500 text-white rounded">Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}
