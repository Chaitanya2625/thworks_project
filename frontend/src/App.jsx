import React, { useEffect, useState } from 'react';
import { api } from './services/api';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import InsightsPanel from './components/InsightsPanel';
import ToastContainer from './components/ToastContainer';
import toast from 'react-hot-toast';

export default function App() {
  const [tasks, setTasks] = useState([]);


  const fetchTasks = async () => {
    try {
      const r = await api.get('/tasks');
      setTasks(r.data);
    } catch (e) {
      toast.error('Failed to load tasks');
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (t) => {
    try {
      await api.post('/tasks', t);
      toast.success('Task added');
      fetchTasks();
    } catch (e) {
      toast.error('Add failed');
    }
  };

  
  const updateTask = async (id, data) => {
    try {
      await api.put(`/tasks/${id}`, data);
      toast.success('Task updated');
      fetchTasks();
    } catch (e) {
      toast.error('Update failed');
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      toast('Task deleted', { icon: '🗑️' });
      fetchTasks();
    } catch (e) {
      toast.error('Delete failed');
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat flex flex-col items-center justify-center p-6"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1740&q=80')",
      }}
    >
    
      <div className="absolute inset-0 bg-black bg-opacity-40" />

  
      <div className="relative z-10 bg-white bg-opacity-85 backdrop-blur-md shadow-2xl rounded-2xl p-8 w-full max-w-3xl">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
          🧭 THworks Task Manager
        </h1>

        <TaskForm onSubmit={addTask} />

        <div className="mt-6">
          <TaskList tasks={tasks} onUpdate={updateTask} onDelete={deleteTask} />
        </div>

        <div className="mt-6">
          <InsightsPanel />
        </div>

        <ToastContainer />

        <p className="text-center text-sm text-gray-600 mt-8">
          © {new Date().getFullYear()} THworks — Task Management Dashboard
        </p>
      </div>
    </div>
  );
}
