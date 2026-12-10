import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, CalendarDays, CheckCircle2, Circle, Clock3, Command,
  LayoutDashboard, ListTodo, MessageSquare, Plus, Send, Users,
  Zap, Pencil, Trash2, X, Save, ChevronLeft, ChevronRight
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([
    {
      role: 'assistant',
      text: 'Hi! I’m TaskPilot. I can help you organise your tasks. AI integration is currently in demo mode.'
    }
  ]);
  const [newTask, setNewTask] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState('');
  const [calendarDate, setCalendarDate] = useState(new Date());

  async function request(path, options = {}) {
    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!res.ok) {
      const result = await res.json().catch(() => ({}));
      throw new Error(result.error || 'Request failed');
    }

    return res.status === 204 ? null : res.json();
  }

  async function loadTasks() {
    try {
      const data = await request('/api/tasks');
      setTasks(data);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    if (!activeModal) return;

    function handleEscape(e) {
      if (e.key === 'Escape') {
        setActiveModal(null);
        setEditingTask(null);
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [activeModal]);

  async function addTask(e) {
    e.preventDefault();
    if (!newTask.trim()) return;

    setLoading(true);

    try {
      await request('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: newTask.trim(),
          priority: newPriority
        })
      });

      setNewTask('');
      setNewPriority('medium');
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateTask(id, updates) {
    try {
      await request(`/api/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
      });

      await loadTasks();
      setEditingTask(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleTask(task) {
    await updateTask(task.id, {
      status: task.status === 'done' ? 'todo' : 'done'
    });
  }

  async function deleteTask(id) {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await request(`/api/tasks/${id}`, { method: 'DELETE' });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function sendMessage(e) {
    e.preventDefault();
    if (!message.trim()) return;

    const text = message.trim();

    setChat(current => [
      ...current,
      { role: 'user', text },
      {
        role: 'assistant',
        text: 'I received your message! The AI model is not connected yet. We will integrate the AI API in the next development phase.'
      }
    ]);

    setMessage('');
  }

  const completed = useMemo(
    () => tasks.filter(task => task.status === 'done').length,
    [tasks]
  );

  const inProgress = tasks.filter(
    task => task.status === 'in_progress'
  ).length;

  const nav = [
    { icon: LayoutDashboard, label: 'Overview' },
    { icon: ListTodo, label: 'My Tasks' },
    { icon: CalendarDays, label: 'Calendar' },
    { icon: MessageSquare, label: 'AI Assistant' },
    { icon: Users, label: 'Workspace' }
  ];

  function openModal(label) {
    setEditingTask(null);
    setActiveModal(label === 'Overview' ? null : label);
  }

  const monthName = calendarDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const calendarTasks = tasks.filter(task => task.dueDate);

  const calendarDays = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth() + 1,
    0
  ).getDate();

  const firstDay = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth(),
    1
  ).getDay();

  function tasksForDay(day) {
    return calendarTasks.filter(task => {
      const date = new Date(task.dueDate);
      return (
        date.getFullYear() === calendarDate.getFullYear() &&
        date.getMonth() === calendarDate.getMonth() &&
        date.getDate() === day
      );
    });
  }

  return (
    <div className="shell">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Zap size={19} /></div>
          <span>TaskPilot<span className="brand-ai"> AI</span></span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <div className="workspace-switch">
          <div className="avatar">U</div>
          <div>
            <b>Udit’s workspace</b>
            <small>Personal plan</small>
          </div>
          <span className="chevron">⌄</span>
        </div>

        <nav>
          {nav.map(({ icon: Icon, label }) => (
            <button
              key={label}
              className={`nav-item ${
                activeModal === label ||
                (!activeModal && label === 'Overview')
                  ? 'active'
                  : ''
              }`}
              onClick={() => openModal(label)}
            >
              <Icon size={18} />
              {label}
              {label === 'AI Assistant' && <span className="new-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade">
            <div className="upgrade-icon"><Zap size={16} /></div>
            <b>Make every day count</b>
            <p>Your AI productivity copilot is getting ready.</p>
          </div>

          <div className="profile">
            <div className="avatar">U</div>
            <div>
              <b>Udit Singh</b>
              <small>Starter workspace</small>
            </div>
            <span className="chevron">•••</span>
          </div>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="main">
        <header className="topbar">
          <div className="crumb">Workspace <span>/</span> Overview</div>
          <div className="top-actions">
            <span className="date-label">
              <CalendarDays size={15} /> Today
            </span>
            <div className="avatar small">U</div>
          </div>
        </header>

        <div className="content">

          <div className="welcome-row">
            <div>
              <div className="eyebrow">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric'
                }).toUpperCase()}
              </div>
              <h1>Good evening, Udit <span>✦</span></h1>
              <p>Small steps today. Big progress tomorrow.</p>
            </div>

            <button
              className="primary-btn"
              onClick={() => openModal('My Tasks')}
            >
              <Plus size={17} /> New task
            </button>
          </div>

          {error && (
            <div className="error-message">
              {error}
              <button onClick={() => setError('')}>
                <X size={15} />
              </button>
            </div>
          )}

          <section className="stats">
            <Stat
              icon={<ListTodo />}
              label="Total tasks"
              value={tasks.length}
              note="In your workspace"
            />
            <Stat
              icon={<CheckCircle2 />}
              label="Completed"
              value={completed}
              note="Keep it going"
            />
            <Stat
              icon={<Clock3 />}
              label="In progress"
              value={inProgress}
              note="One step at a time"
            />
            <Stat
              icon={<Activity />}
              label="Completion"
              value={`${tasks.length ? Math.round(completed / tasks.length * 100) : 0}%`}
              note="Based on your tasks"
            />
          </section>

          <div className="columns">

            {/* TASK PANEL */}
            <section className="panel task-panel">
              <div className="panel-head">
                <div>
                  <h2>My tasks</h2>
                  <p>Your priorities at a glance</p>
                </div>
                <button
                  className="text-btn"
                  onClick={() => openModal('My Tasks')}
                >
                  View all <span>→</span>
                </button>
              </div>

              <form className="add-task" onSubmit={addTask}>
                <input
                  id="new-task"
                  value={newTask}
                  onChange={e => setNewTask(e.target.value)}
                  placeholder="Add a task to get started..."
                />
                <button
                  disabled={loading || !newTask.trim()}
                  aria-label="Add task"
                >
                  <Plus size={18} />
                </button>
              </form>

              <div className="task-list">
                {tasks.length === 0 ? (
                  <div className="empty">
                    <ListTodo size={28} />
                    <b>No tasks yet</b>
                    <span>Add your first task above.</span>
                  </div>
                ) : tasks.slice(0, 5).map(task => (
                  <div className="task-row" key={task.id}>
                    <button
                      className="check-btn"
                      onClick={() => toggleTask(task)}
                      aria-label="Toggle task"
                    >
                      {task.status === 'done'
                        ? <CheckCircle2 className="checked" />
                        : <Circle />}
                    </button>

                    <div className="task-info">
                      <b className={task.status === 'done' ? 'done' : ''}>
                        {task.title}
                      </b>
                      <small>{task.description || 'Personal task'}</small>
                    </div>

                    <span className={`priority ${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* ASSISTANT PREVIEW */}
            <section className="panel assistant-panel">
              <div className="panel-head">
                <div className="assistant-title">
                  <div className="ai-icon"><Zap size={17} /></div>
                  <div>
                    <h2>AI Assistant</h2>
                    <p><span className="online" /> Demo mode · integration pending</p>
                  </div>
                </div>
                <span className="sparkle">✦</span>
              </div>

              <div className="chat-area">
                {chat.slice(-3).map((m, i) => (
                  <div key={i} className={`bubble ${m.role}`}>
                    {m.text}
                  </div>
                ))}
              </div>

              <form
                className="chat-input"
                onSubmit={e => {
                  sendMessage(e);
                  openModal('AI Assistant');
                }}
              >
                <input
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Ask TaskPilot anything..."
                />
                <button disabled={!message.trim()} aria-label="Send message">
                  <Send size={16} />
                </button>
              </form>

              <div className="suggestions">
                <button onClick={() => {
                  setMessage('Help me plan my day');
                  openModal('AI Assistant');
                }}>
                  Plan my day
                </button>
                <button onClick={() => {
                  setMessage('What should I prioritise?');
                  openModal('AI Assistant');
                }}>
                  Prioritise tasks
                </button>
              </div>
            </section>
          </div>

          <div className="footer-note">
            <Command size={14} />
            TaskPilot AI starter · AI and Google Calendar integrations are pending.
          </div>
        </div>
      </main>

      {/* POPUP MODALS */}
      {activeModal && (
        <div
          className="tp-modal-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              setActiveModal(null);
              setEditingTask(null);
            }
          }}
        >
          <div
            className="tp-modal"
            role="dialog"
            aria-modal="true"
            aria-label={activeModal}
          >

            {/* MODAL HEADER */}
            <div className="tp-modal-header">
              <div>
                <span className="tp-modal-eyebrow">TASKPILOT AI WORKSPACE</span>
                <h2>{activeModal}</h2>
              </div>

              <button
                className="tp-close"
                onClick={() => {
                  setActiveModal(null);
                  setEditingTask(null);
                }}
                aria-label="Close popup"
              >
                <X size={20} />
              </button>
            </div>

            {/* MY TASKS POPUP */}
            {activeModal === 'My Tasks' && (
              <div className="tp-modal-body">
                <div className="tp-summary">
                  <div>
                    <strong>{tasks.length}</strong>
                    <span>Total tasks</span>
                  </div>
                  <div>
                    <strong>{completed}</strong>
                    <span>Completed</span>
                  </div>
                  <div>
                    <strong>{inProgress}</strong>
                    <span>In progress</span>
                  </div>
                </div>

                <h3>Create a new task</h3>

                <form className="tp-create-form" onSubmit={addTask}>
                  <input
                    value={newTask}
                    onChange={e => setNewTask(e.target.value)}
                    placeholder="What do you need to do?"
                  />

                  <select
                    value={newPriority}
                    onChange={e => setNewPriority(e.target.value)}
                  >
                    <option value="low">Low priority</option>
                    <option value="medium">Medium priority</option>
                    <option value="high">High priority</option>
                  </select>

                  <button type="submit" disabled={loading || !newTask.trim()}>
                    <Plus size={17} /> Add task
                  </button>
                </form>

                <div className="tp-section-title">
                  <h3>All tasks</h3>
                  <span>{tasks.length} tasks</span>
                </div>

                <div className="tp-task-list">
                  {tasks.length === 0 && (
                    <p className="tp-empty">No tasks found. Create your first task above.</p>
                  )}

                  {tasks.map(task => (
                    <div className="tp-task" key={task.id}>
                      <button
                        className="tp-check"
                        onClick={() => toggleTask(task)}
                        title="Toggle completion"
                      >
                        {task.status === 'done'
                          ? <CheckCircle2 color="#16a36a" />
                          : <Circle />}
                      </button>

                      {editingTask?.id === task.id ? (
                        <div className="tp-edit">
                          <input
                            value={editingTask.title}
                            onChange={e => setEditingTask({
                              ...editingTask,
                              title: e.target.value
                            })}
                          />

                          <select
                            value={editingTask.priority}
                            onChange={e => setEditingTask({
                              ...editingTask,
                              priority: e.target.value
                            })}
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>

                          <button
                            onClick={() => updateTask(task.id, {
                              title: editingTask.title.trim(),
                              priority: editingTask.priority
                            })}
                            disabled={!editingTask.title.trim()}
                            title="Save"
                          >
                            <Save size={17} />
                          </button>

                          <button
                            onClick={() => setEditingTask(null)}
                            title="Cancel"
                          >
                            <X size={17} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="tp-task-info">
                            <b className={task.status === 'done' ? 'done' : ''}>
                              {task.title}
                            </b>
                            <small>
                              {task.description || 'Personal task'}
                            </small>
                          </div>

                          <select
                            className="tp-status"
                            value={task.status}
                            onChange={e => updateTask(task.id, {
                              status: e.target.value
                            })}
                          >
                            <option value="todo">To do</option>
                            <option value="in_progress">In progress</option>
                            <option value="done">Done</option>
                          </select>

                          <span className={`priority ${task.priority}`}>
                            {task.priority}
                          </span>

                          <button
                            className="tp-icon-btn"
                            onClick={() => setEditingTask({
                              id: task.id,
                              title: task.title,
                              priority: task.priority
                            })}
                            title="Edit task"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="tp-icon-btn tp-delete"
                            onClick={() => deleteTask(task.id)}
                            title="Delete task"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CALENDAR POPUP */}
            {activeModal === 'Calendar' && (
              <div className="tp-modal-body">
                <div className="tp-calendar-heading">
                  <button
                    onClick={() => setCalendarDate(new Date(
                      calendarDate.getFullYear(),
                      calendarDate.getMonth() - 1,
                      1
                    ))}
                  >
                    <ChevronLeft />
                  </button>

                  <h3>{monthName}</h3>

                  <button
                    onClick={() => setCalendarDate(new Date(
                      calendarDate.getFullYear(),
                      calendarDate.getMonth() + 1,
                      1
                    ))}
                  >
                    <ChevronRight />
                  </button>
                </div>

                <div className="tp-calendar-grid">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div className="tp-calendar-weekday" key={day}>
                      {day}
                    </div>
                  ))}

                  {Array.from({ length: firstDay }, (_, i) => (
                    <div className="tp-calendar-day blank" key={`blank-${i}`} />
                  ))}

                  {Array.from({ length: calendarDays }, (_, i) => {
                    const day = i + 1;
                    const dayTasks = tasksForDay(day);

                    return (
                      <div className="tp-calendar-day" key={day}>
                        <span>{day}</span>
                        {dayTasks.map(task => (
                          <div
                            key={task.id}
                            className="tp-calendar-event"
                            title={task.title}
                          >
                            {task.title}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>

                <div className="tp-calendar-note">
                  <CalendarDays size={17} />
                  Calendar events are based on task due dates. Add due-date support when creating or editing tasks to populate this calendar.
                </div>
              </div>
            )}

            {/* AI ASSISTANT POPUP */}
            {activeModal === 'AI Assistant' && (
              <div className="tp-modal-body tp-ai-body">
                <div className="tp-ai-status">
                  <div className="ai-icon"><Zap size={18} /></div>
                  <div>
                    <b>TaskPilot AI</b>
                    <small>Demo mode · AI model not connected</small>
                  </div>
                </div>

                <div className="tp-chat-messages">
                  {chat.map((item, i) => (
                    <div key={i} className={`bubble ${item.role}`}>
                      {item.text}
                    </div>
                  ))}
                </div>

                <div className="tp-chat-suggestions">
                  <button onClick={() => setMessage('Help me plan my day')}>
                    Plan my day
                  </button>
                  <button onClick={() => setMessage('Prioritise my tasks')}>
                    Prioritise tasks
                  </button>
                </div>

                <form className="tp-chat-form" onSubmit={sendMessage}>
                  <input
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Ask TaskPilot anything..."
                  />
                  <button type="submit" disabled={!message.trim()}>
                    <Send size={17} />
                  </button>
                </form>
              </div>
            )}

            {/* WORKSPACE POPUP */}
            {activeModal === 'Workspace' && (
              <div className="tp-modal-body">
                <div className="tp-workspace-card">
                  <div className="avatar">U</div>
                  <div>
                    <h3>Udit’s workspace</h3>
                    <p>Personal workspace</p>
                  </div>
                </div>

                <div className="tp-workspace-info">
                  <div>
                    <span>Workspace owner</span>
                    <b>Udit Singh</b>
                  </div>
                  <div>
                    <span>Plan</span>
                    <b>Starter</b>
                  </div>
                  <div>
                    <span>Total tasks</span>
                    <b>{tasks.length}</b>
                  </div>
                  <div>
                    <span>Completed tasks</span>
                    <b>{completed}</b>
                  </div>
                </div>

                <div className="tp-coming">
                  <Users size={20} />
                  <div>
                    <b>Team collaboration</b>
                    <p>Invitations, team members and workspace permissions will be added in a future phase.</p>
                  </div>
                </div>
              </div>
            )}

            <div className="tp-modal-footer">
              <span>TaskPilot AI · Your productivity workspace</span>
              <button onClick={() => setActiveModal(null)}>Close</button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ icon, label, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <i>{icon}</i>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}
