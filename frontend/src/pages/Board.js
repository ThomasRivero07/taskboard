import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const COLUMNS = {
  todo: { title: 'Por hacer', color: '#6b7599' },
  inprogress: { title: 'En progreso...', color: '#f9c74f' },
  done: { title: '¡Completado!', color: '#4ff9b0' }
};

export default function Board() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'todo' });
  const [error, setError] = useState('');

  const api = axios.create({
    baseURL: 'https://taskboard-hkh1.onrender.com/api',
    headers: { Authorization: `Bearer ${token}` }
  });

  useEffect(() => { fetchTasks(); }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/tasks', newTask);
      setTasks([res.data, ...tasks]);
      setNewTask({ title: '', description: '', status: 'todo' });
      setShowModal(false);
    } catch (err) {
      setError('Error al crear la tarea');
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const newStatus = destination.droppableId;

    setTasks(tasks.map(t => t._id === draggableId ? { ...t, status: newStatus } : t));

    try {
      await api.put(`/tasks/${draggableId}`, { status: newStatus });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      <div style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px' }}>Mi Tablero</h1>
            <p style={{ color: '#6b7599', fontSize: '14px', marginTop: '4px' }}>{tasks.length} tareas en total</p>
          </div>
          <button onClick={() => setShowModal(true)} style={{
            background: '#4f9cf9', color: '#000', border: 'none',
            padding: '10px 20px', borderRadius: '6px', fontWeight: '700', fontSize: '14px'
          }}>
            + Nueva tarea
          </button>
        </div>

        <DragDropContext onDragEnd={onDragEnd}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            {Object.entries(COLUMNS).map(([colId, col]) => (
              <div key={colId} style={{ background: '#1a1d2e', borderRadius: '8px', padding: '20px', border: '1px solid #2e3250' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <span style={{ fontWeight: '700', fontSize: '15px' }}>{col.title}</span>
                  <span style={{ background: '#2e3250', color: col.color, fontSize: '11px', padding: '2px 8px', borderRadius: '10px', fontWeight: '700' }}>
                    {tasks.filter(t => t.status === colId).length}
                  </span>
                </div>

                <Droppable droppableId={colId}>
                  {(provided, snapshot) => (
                    <div ref={provided.innerRef} {...provided.droppableProps}
                      style={{ minHeight: '200px', background: snapshot.isDraggingOver ? 'rgba(79,156,249,0.05)' : 'transparent', borderRadius: '6px', transition: 'background 0.2s' }}>
                      {tasks.filter(t => t.status === colId).map((task, index) => (
                        <Draggable key={task._id} draggableId={task._id} index={index}>
                          {(provided, snapshot) => (
                            <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}
                              style={{
                                background: snapshot.isDragging ? '#2e3250' : '#0f1117',
                                border: `1px solid ${snapshot.isDragging ? col.color : '#2e3250'}`,
                                borderRadius: '6px', padding: '14px', marginBottom: '10px',
                                boxShadow: snapshot.isDragging ? '0 8px 24px rgba(0,0,0,0.4)' : 'none',
                                ...provided.draggableProps.style
                              }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <span style={{ fontWeight: '600', fontSize: '14px', flex: 1 }}>{task.title}</span>
                                <button onClick={() => deleteTask(task._id)}
                                  style={{ background: 'transparent', border: 'none', color: '#2e3250', fontSize: '16px', padding: '0 0 0 8px', transition: 'color 0.2s' }}
                                  onMouseEnter={e => e.target.style.color = '#f94f6a'}
                                  onMouseLeave={e => e.target.style.color = '#2e3250'}>✕</button>
                              </div>
                              {task.description && <p style={{ color: '#6b7599', fontSize: '12px', marginTop: '6px', lineHeight: '1.5' }}>{task.description}</p>}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#1a1d2e', padding: '32px', borderRadius: '8px', width: '100%', maxWidth: '440px', border: '1px solid #2e3250' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '24px' }}>Nueva tarea</h2>
            {error && <div style={{ color: '#f94f6a', fontSize: '13px', marginBottom: '12px' }}>{error}</div>}
            <form onSubmit={createTask}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '11px', color: '#6b7599', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Título</label>
                <input value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})}
                  style={{ width: '100%', background: '#0f1117', border: '1px solid #2e3250', color: '#e8eaf2', padding: '10px 14px', borderRadius: '4px', fontSize: '14px' }}
                  placeholder="Nombre de la tarea" required />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '11px', color: '#6b7599', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Descripción</label>
                <textarea value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})}
                  style={{ width: '100%', background: '#0f1117', border: '1px solid #2e3250', color: '#e8eaf2', padding: '10px 14px', borderRadius: '4px', fontSize: '14px', resize: 'vertical', minHeight: '80px' }}
                  placeholder="Descripción opcional" />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '11px', color: '#6b7599', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Estado</label>
                <select value={newTask.status} onChange={e => setNewTask({...newTask, status: e.target.value})}
                  style={{ width: '100%', background: '#0f1117', border: '1px solid #2e3250', color: '#e8eaf2', padding: '10px 14px', borderRadius: '4px', fontSize: '14px' }}>
                  <option value="todo">Por hacer</option>
                  <option value="inprogress">En progreso...</option>
                  <option value="done">¡Completado!</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)}
                  style={{ flex: 1, background: 'transparent', border: '1px solid #2e3250', color: '#6b7599', padding: '10px', borderRadius: '4px', fontWeight: '600' }}>
                  Cancelar
                </button>
                <button type="submit"
                  style={{ flex: 1, background: '#4f9cf9', color: '#000', border: 'none', padding: '10px', borderRadius: '4px', fontWeight: '700' }}>
                  Crear tarea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}