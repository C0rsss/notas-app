import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Edit2, Check, X, Tag, Clock, AlertCircle } from 'lucide-react';

export default function App() {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editPriority, setEditPriority] = useState('media');
  const [editCategory, setEditCategory] = useState('personal');
  const [editDueDate, setEditDueDate] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newPriority, setNewPriority] = useState('media');
  const [newCategory, setNewCategory] = useState('personal');
  const [newDueDate, setNewDueDate] = useState('');

  const categories = ['personal', 'trabajo', 'estudio', 'hogar', 'salud', 'otros'];
  const priorities = {
    alta: { label: 'Alta', color: 'red', bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
    media: { label: 'Media', color: 'yellow', bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300' },
    baja: { label: 'Baja', color: 'green', bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' }
  };

  useEffect(() => {
    const stored = localStorage.getItem('todoNotes');
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading data:', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('todoNotes', JSON.stringify(items));
  }, [items]);

  const addItem = () => {
    if (!newTitle.trim()) return;
    
    const newItem = {
      id: Date.now(),
      title: newTitle.trim(),
      content: newContent.trim(),
      completed: false,
      priority: newPriority,
      category: newCategory,
      dueDate: newDueDate,
      createdAt: new Date().toISOString()
    };
    
    setItems([newItem, ...items]);
    setNewTitle('');
    setNewContent('');
    setNewPriority('media');
    setNewCategory('personal');
    setNewDueDate('');
  };

  const deleteItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const toggleComplete = (id) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditContent(item.content);
    setEditPriority(item.priority);
    setEditCategory(item.category);
    setEditDueDate(item.dueDate || '');
  };

  const saveEdit = () => {
    if (!editTitle.trim()) return;
    
    setItems(items.map(item =>
      item.id === editingId
        ? { 
            ...item, 
            title: editTitle.trim(), 
            content: editContent.trim(),
            priority: editPriority,
            category: editCategory,
            dueDate: editDueDate
          }
        : item
    ));
    
    cancelEdit();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditContent('');
    setEditPriority('media');
    setEditCategory('personal');
    setEditDueDate('');
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString();
  };

  const isDueToday = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate).toDateString() === new Date().toDateString();
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      filterStatus === 'all' ||
      (filterStatus === 'completed' && item.completed) ||
      (filterStatus === 'pending' && !item.completed);
    
    const matchesPriority = filterPriority === 'all' || item.priority === filterPriority;
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const stats = {
    total: items.length,
    completed: items.filter(i => i.completed).length,
    pending: items.filter(i => !i.completed).length,
    overdue: items.filter(i => !i.completed && isOverdue(i.dueDate)).length,
    today: items.filter(i => !i.completed && isDueToday(i.dueDate)).length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">📝 Mis Notas y Tareas</h1>
          
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm mb-6">
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="text-gray-600">Total</div>
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <div className="text-gray-600">Completadas</div>
              <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-3">
              <div className="text-gray-600">Pendientes</div>
              <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-3">
              <div className="text-gray-600">Para Hoy</div>
              <div className="text-2xl font-bold text-purple-600">{stats.today}</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3">
              <div className="text-gray-600">Vencidas</div>
              <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
            </div>
          </div>

          <div className="space-y-4 mb-6 border-t pt-6">
            <input
              type="text"
              placeholder="Título de la tarea o nota"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && addItem()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
            <textarea
              placeholder="Contenido o descripción (opcional)"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={2}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="alta">🔴 Alta</option>
                  <option value="media">🟡 Media</option>
                  <option value="baja">🟢 Baja</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha límite</label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
            <button
              onClick={addItem}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Plus size={20} />
              Agregar Tarea
            </button>
          </div>

          <div className="space-y-3 border-t pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Buscar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === 'all' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Todas
                </button>
                <button
                  onClick={() => setFilterStatus('pending')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === 'pending' ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Pendientes
                </button>
                <button
                  onClick={() => setFilterStatus('completed')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === 'completed' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Completadas
                </button>
              </div>

              <div className="flex gap-2">
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="all">Todas las prioridades</option>
                  <option value="alta">🔴 Alta</option>
                  <option value="media">🟡 Media</option>
                  <option value="baja">🟢 Baja</option>
                </select>

                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="all">Todas las categorías</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterPriority !== 'all' || filterCategory !== 'all'
                ? 'No se encontraron resultados'
                : 'No hay tareas. ¡Agrega tu primera nota!'}
            </div>
          ) : (
            filteredItems.map(item => {
              const priorityStyle = priorities[item.priority];
              const overdue = !item.completed && isOverdue(item.dueDate);
              const dueToday = !item.completed && isDueToday(item.dueDate);
              
              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-lg shadow-md p-5 transition-all hover:shadow-lg border-l-4 ${
                    item.completed ? 'opacity-75' : ''
                  } ${priorityStyle.border}`}
                >
                  {editingId === item.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                          <option value="alta">🔴 Alta</option>
                          <option value="media">🟡 Media</option>
                          <option value="baja">🟢 Baja</option>
                        </select>
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                          {categories.map(cat => (
                            <option key={cat} value={cat}>
                              {cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </option>
                          ))}
                        </select>
                        <input
                          type="date"
                          value={editDueDate}
                          onChange={(e) => setEditDueDate(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={saveEdit}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
                        >
                          <Check size={18} />
                          Guardar
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
                        >
                          <X size={18} />
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start gap-3 mb-3">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => toggleComplete(item.id)}
                          className="mt-1 w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h3 className={`text-lg font-semibold ${
                              item.completed ? 'line-through text-gray-500' : 'text-gray-800'
                            }`}>
                              {item.title}
                            </h3>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${priorityStyle.bg} ${priorityStyle.text}`}>
                              {priorityStyle.label}
                            </span>
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700 flex items-center gap-1">
                              <Tag size={12} />
                              {item.category}
                            </span>
                          </div>
                          {item.content && (
                            <p className={`text-gray-600 whitespace-pre-wrap ${
                              item.completed ? 'line-through' : ''
                            }`}>
                              {item.content}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                            <span>
                              Creada: {new Date(item.createdAt).toLocaleDateString('es-ES', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                            {item.dueDate && (
                              <span className={`flex items-center gap-1 font-medium ${
                                overdue ? 'text-red-600' : dueToday ? 'text-purple-600' : ''
                              }`}>
                                {overdue && <AlertCircle size={14} />}
                                {dueToday && <Clock size={14} />}
                                Vence: {new Date(item.dueDate).toLocaleDateString('es-ES', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                                {overdue && ' - ¡Vencida!'}
                                {dueToday && ' - ¡Hoy!'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => startEdit(item)}
                          className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg flex items-center gap-1 transition-colors text-sm"
                        >
                          <Edit2 size={16} />
                          Editar
                        </button>
                        <button
                          onClick={() => deleteItem(item.id)}
                          className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg flex items-center gap-1 transition-colors text-sm"
                        >
                          <Trash2 size={16} />
                          Eliminar
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}