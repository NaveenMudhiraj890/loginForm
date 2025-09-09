const express = require('express');
const jwt = require('jsonwebtoken');
const pool = require('../../ds'); // Using your existing ds.js file (up two levels from src/routes/)

const router = express.Router();

// Middleware to verify JWT token (use your existing token verification if you have one)
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// USERS ROUTES
// Get all users
router.get('/users', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, name, email, role, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user by ID
router.get('/users/:id', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?',
      [req.params.id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(users[0]);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// CUSTOMERS ROUTES
// Get all customers
router.get('/customers', authenticateToken, async (req, res) => {
  try {
    const [customers] = await pool.execute(`
      SELECT c.*, u.name as created_by_name 
      FROM customers c 
      LEFT JOIN users u ON c.created_by = u.id 
      ORDER BY c.created_at DESC
    `);
    res.json(customers);
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add new customer
router.post('/customers', authenticateToken, async (req, res) => {
  try {
    const { name, email, phone, company, address, status } = req.body;
    
    const [result] = await pool.execute(
      'INSERT INTO customers (name, email, phone, company, address, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, email, phone, company, address, status || 'prospect', req.user.id]
    );
    
    res.status(201).json({ 
      message: 'Customer created successfully',
      customer_id: result.insertId 
    });
  } catch (error) {
    console.error('Add customer error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// PROJECTS ROUTES
// Get all projects
router.get('/projects', authenticateToken, async (req, res) => {
  try {
    const [projects] = await pool.execute(`
      SELECT p.*, 
             c.name as customer_name, 
             u.name as assigned_to_name 
      FROM projects p 
      LEFT JOIN customers c ON p.customer_id = c.id 
      LEFT JOIN users u ON p.assigned_to = u.id 
      ORDER BY p.created_at DESC
    `);
    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add new project
router.post('/projects', authenticateToken, async (req, res) => {
  try {
    const { name, description, customer_id, assigned_to, status, start_date, end_date, budget } = req.body;
    
    const [result] = await pool.execute(
      'INSERT INTO projects (name, description, customer_id, assigned_to, status, start_date, end_date, budget) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, description, customer_id, assigned_to, status || 'planning', start_date, end_date, budget]
    );
    
    res.status(201).json({ 
      message: 'Project created successfully',
      project_id: result.insertId 
    });
  } catch (error) {
    console.error('Add project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// TASKS ROUTES
// Get all tasks
router.get('/tasks', authenticateToken, async (req, res) => {
  try {
    const [tasks] = await pool.execute(`
      SELECT t.*, 
             p.name as project_name, 
             u.name as assigned_to_name 
      FROM tasks t 
      LEFT JOIN projects p ON t.project_id = p.id 
      LEFT JOIN users u ON t.assigned_to = u.id 
      ORDER BY t.created_at DESC
    `);
    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add new task
router.post('/tasks', authenticateToken, async (req, res) => {
  try {
    const { title, description, project_id, assigned_to, status, priority, due_date } = req.body;
    
    const [result] = await pool.execute(
      'INSERT INTO tasks (title, description, project_id, assigned_to, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description, project_id, assigned_to, status || 'pending', priority || 'medium', due_date]
    );
    
    res.status(201).json({ 
      message: 'Task created successfully',
      task_id: result.insertId 
    });
  } catch (error) {
    console.error('Add task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// DASHBOARD STATS
router.get('/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    // Get counts for dashboard
    const [userCount] = await pool.execute('SELECT COUNT(*) as count FROM users WHERE is_active = true');
    const [customerCount] = await pool.execute('SELECT COUNT(*) as count FROM customers');
    const [projectCount] = await pool.execute('SELECT COUNT(*) as count FROM projects');
    const [taskCount] = await pool.execute('SELECT COUNT(*) as count FROM tasks');
    
    // Get recent activity
    const [recentTasks] = await pool.execute(`
      SELECT t.title, t.status, t.created_at, p.name as project_name 
      FROM tasks t 
      LEFT JOIN projects p ON t.project_id = p.id 
      ORDER BY t.created_at DESC 
      LIMIT 5
    `);

    res.json({
      stats: {
        users: userCount[0].count,
        customers: customerCount[0].count,
        projects: projectCount[0].count,
        tasks: taskCount[0].count
      },
      recent_tasks: recentTasks
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;