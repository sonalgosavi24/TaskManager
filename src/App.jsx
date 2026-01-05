import React, { useState, useEffect } from 'react';
import './TaskManager.css';

const TaskManager = () => {
  // State for tasks
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('tasks');
    return savedTasks ? JSON.parse(savedTasks) : [];
  });
  
  // Form state
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: 'work',
    dueDate: ''
  });
  
  // UI state
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created');
  const [searchTerm, setSearchTerm] = useState('');

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewTask(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Add new task
  const addTask = (e) => {
    e.preventDefault();
    
    if (!newTask.title.trim()) return;

    const task = {
      id: Date.now(),
      title: newTask.title.trim(),
      description: newTask.description.trim(),
      priority: newTask.priority,
      category: newTask.category,
      dueDate: newTask.dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null
    };

    setTasks(prev => [task, ...prev]);
    
    // Reset form
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      category: 'work',
      dueDate: ''
    });
  };

  // Edit task
  const startEdit = (task) => {
    setEditingId(task.id);
    setNewTask({
      title: task.title,
      description: task.description,
      priority: task.priority,
      category: task.category,
      dueDate: task.dueDate
    });
  };

  const saveEdit = (e) => {
    e.preventDefault();
    
    if (!newTask.title.trim()) return;

    setTasks(prev => prev.map(task => 
      task.id === editingId 
        ? { 
            ...task, 
            title: newTask.title.trim(),
            description: newTask.description.trim(),
            priority: newTask.priority,
            category: newTask.category,
            dueDate: newTask.dueDate
          }
        : task
    ));

    setEditingId(null);
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      category: 'work',
      dueDate: ''
    });
  };

  // Toggle task completion
  const toggleComplete = (id) => {
    setTasks(prev => prev.map(task => 
      task.id === id 
        ? { 
            ...task, 
            completed: !task.completed,
            completedAt: !task.completed ? new Date().toISOString() : null
          }
        : task
    ));
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks(prev => prev.filter(task => task.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setNewTask({
        title: '',
        description: '',
        priority: 'medium',
        category: 'work',
        dueDate: ''
      });
    }
  };

  // Clear all tasks
  const clearAllTasks = () => {
    if (window.confirm('Are you sure you want to delete all tasks?')) {
      setTasks([]);
    }
  };

  // Clear completed tasks
  const clearCompleted = () => {
    setTasks(prev => prev.filter(task => !task.completed));
  };

  // Filter and sort tasks
  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'active') return !task.completed;
    if (filter === 'high') return task.priority === 'high';
    if (filter === 'today') {
      const today = new Date().toISOString().split('T')[0];
      return task.dueDate === today;
    }
    return true;
  }).filter(task => 
    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.description.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => {
    if (sortBy === 'created') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (sortBy === 'priority') {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    return 0;
  });

  // Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  // Priority colors
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#ff4444';
      case 'medium': return '#ffbb33';
      case 'low': return '#00C851';
      default: return '#33b5e5';
    }
  };

  // Category colors
  const getCategoryColor = (category) => {
    const colors = {
      work: '#4285f4',
      personal: '#aa66cc',
      shopping: '#ff4444',
      health: '#00C851',
      other: '#ffbb33'
    };
    return colors[category] || '#33b5e5';
  };

  return (
    <div className="task-manager">
      <header className="header">
        <h1>📝 Task Manager</h1>
        <p>Organize your tasks efficiently</p>
      </header>

      <div className="stats">
        <div className="stat-card">
          <span className="stat-number">{totalTasks}</span>
          <span className="stat-label">Total Tasks</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{pendingTasks}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{completedTasks}</span>
          <span className="stat-label">Completed</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">
            {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
          </span>
          <span className="stat-label">Progress</span>
        </div>
      </div>

      <div className="controls">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-sort">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Tasks</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="high">High Priority</option>
            <option value="today">Due Today</option>
          </select>

          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="created">Newest First</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="title">Title</option>
          </select>

          <button 
            onClick={clearCompleted}
            className="btn btn-secondary"
            disabled={completedTasks === 0}
          >
            Clear Completed
          </button>
          
          <button 
            onClick={clearAllTasks}
            className="btn btn-danger"
            disabled={totalTasks === 0}
          >
            Clear All
          </button>
        </div>
      </div>

      <form onSubmit={editingId ? saveEdit : addTask} className="task-form">
        <div className="form-row">
          <input
            type="text"
            name="title"
            placeholder="Task title"
            value={newTask.title}
            onChange={handleInputChange}
            className="title-input"
            required
          />
          
          <select
            name="priority"
            value={newTask.priority}
            onChange={handleInputChange}
            className="priority-select"
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>

        <textarea
          name="description"
          placeholder="Task description (optional)"
          value={newTask.description}
          onChange={handleInputChange}
          className="description-input"
          rows="3"
        />

        <div className="form-row">
          <select
            name="category"
            value={newTask.category}
            onChange={handleInputChange}
            className="category-select"
          >
            <option value="work">Work</option>
            <option value="personal">Personal</option>
            <option value="shopping">Shopping</option>
            <option value="health">Health</option>
            <option value="other">Other</option>
          </select>

          <input
            type="date"
            name="dueDate"
            value={newTask.dueDate}
            onChange={handleInputChange}
            className="date-input"
          />

          <button type="submit" className="btn btn-primary">
            {editingId ? 'Update Task' : 'Add Task'}
          </button>
          
          {editingId && (
            <button 
              type="button" 
              onClick={() => {
                setEditingId(null);
                setNewTask({
                  title: '',
                  description: '',
                  priority: 'medium',
                  category: 'work',
                  dueDate: ''
                });
              }}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="tasks-container">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks found. Add your first task above!</p>
          </div>
        ) : (
          <div className="tasks-list">
            {filteredTasks.map(task => (
              <div 
                key={task.id} 
                className={`task-card ${task.completed ? 'completed' : ''}`}
              >
                <div className="task-header">
                  <div className="task-title-section">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleComplete(task.id)}
                      className="task-checkbox"
                    />
                    <div className="task-title-wrapper">
                      <h3 className={`task-title ${task.completed ? 'completed' : ''}`}>
                        {task.title}
                      </h3>
                      <div className="task-meta">
                        <span 
                          className="priority-badge"
                          style={{ backgroundColor: getPriorityColor(task.priority) }}
                        >
                          {task.priority}
                        </span>
                        <span 
                          className="category-badge"
                          style={{ backgroundColor: getCategoryColor(task.category) }}
                        >
                          {task.category}
                        </span>
                        {task.dueDate && (
                          <span className="due-date">
                            📅 Due: {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="task-actions">
                    <button 
                      onClick={() => startEdit(task)}
                      className="btn-icon"
                      title="Edit task"
                    >
                      ✏️
                    </button>
                    <button 
                      onClick={() => deleteTask(task.id)}
                      className="btn-icon delete"
                      title="Delete task"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}
                
                <div className="task-footer">
                  <span className="task-date">
                    Created: {new Date(task.createdAt).toLocaleDateString()}
                  </span>
                  {task.completed && task.completedAt && (
                    <span className="completed-date">
                      Completed: {new Date(task.completedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskManager;