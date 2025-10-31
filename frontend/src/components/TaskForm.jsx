import React, {useState} from 'react'
export default function TaskForm({ onSubmit }){
  const [title, setTitle] = useState('')
  const handle = (e)=>{ e.preventDefault(); if(!title.trim()) return; onSubmit({ title: title.trim(), priority: 'medium' }); setTitle('') }
  return (
    <form onSubmit={handle} className="mb-4 flex gap-2">
      <input value={title} onChange={e=>setTitle(e.target.value)} className="border p-2 rounded w-full" placeholder="New task..." />
      <button className="bg-blue-600 text-white px-4 rounded">Add</button>
    </form>
  )
}
