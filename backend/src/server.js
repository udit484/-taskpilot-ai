const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const client = require('prom-client');

const app = express();
const prisma = new PrismaClient();
const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequests = new client.Counter({
  name: 'taskpilot_http_requests_total',
  help: 'Total HTTP requests handled by TaskPilot API',
  labelNames: ['method', 'route', 'status']
});
register.registerMetric(httpRequests);

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  res.on('finish', () => httpRequests.inc({
    method: req.method,
    route: req.route?.path || req.path,
    status: String(res.statusCode)
  }));
  next();
});

app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', service: 'taskpilot-api', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', service: 'taskpilot-api', database: 'unavailable' });
  }
});

app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.get('/api/tasks', async (_req, res) => {
  try {
    const tasks = await prisma.task.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch tasks' });
  }
});

app.post('/api/tasks', async (req, res) => {
  const { title, description, priority = 'medium', dueDate } = req.body || {};
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'title is required' });
  }
  if (!['low', 'medium', 'high'].includes(priority)) {
    return res.status(400).json({ error: 'priority must be low, medium or high' });
  }
  try {
    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: typeof description === 'string' ? description : null,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null
      }
    });
    res.status(201).json(task);
  } catch {
    res.status(500).json({ error: 'Could not create task' });
  }
});

app.patch('/api/tasks/:id', async (req, res) => {
  const data = {};
  if (typeof req.body.title === 'string') data.title = req.body.title.trim();
  if (typeof req.body.description === 'string') data.description = req.body.description;
  if (req.body.status && ['todo', 'in_progress', 'done'].includes(req.body.status)) data.status = req.body.status;
  if (req.body.priority && ['low', 'medium', 'high'].includes(req.body.priority)) data.priority = req.body.priority;
  if (req.body.dueDate) data.dueDate = new Date(req.body.dueDate);
  try {
    const task = await prisma.task.update({ where: { id: req.params.id }, data });
    res.json(task);
  } catch {
    res.status(404).json({ error: 'Task not found or update failed' });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    await prisma.task.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: 'Task not found' });
  }
});

const port = Number(process.env.PORT || 4000);
const server = app.listen(port, '0.0.0.0', () => console.log(`TaskPilot API listening on ${port}`));

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
