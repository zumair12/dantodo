'use strict';

/**
 * Development server that uses mongodb-memory-server
 * so no local MongoDB installation is needed.
 * Run with: node src/dev-server.js
 */

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// ── Start in-memory MongoDB ───────────────────────────────────────────────────
async function startInMemoryDB() {
  const mongod = await MongoMemoryServer.create({
    instance: { dbName: 'dantodo' },
  });
  const uri = mongod.getUri();
  console.log(`🧪 In-memory MongoDB started at: ${uri}`);

  await mongoose.connect(uri);
  console.log('✅ Mongoose connected to in-memory DB');

  return mongod;
}

// ── Seed demo data ────────────────────────────────────────────────────────────
async function seedDemoData() {
  const User = require('./models/user.model');
  const Board = require('./models/board.model');
  const List = require('./models/list.model');
  const Card = require('./models/card.model');
  const Label = require('./models/label.model');

  const user = await User.create({
    name: 'Demo User',
    email: 'demo@dantodo.com',
    password: 'password123',
    color: '#6366f1',
  });

  const board = await Board.create({
    title: '🚀 Product Roadmap',
    description: 'Track feature development and releases',
    background: '#6366f1',
    owner: user._id,
    members: [{ user: user._id, role: 'admin' }],
  });

  const labels = await Label.insertMany([
    { name: 'Bug', color: '#ef4444', board: board._id },
    { name: 'Feature', color: '#6366f1', board: board._id },
    { name: 'Design', color: '#ec4899', board: board._id },
    { name: 'Backend', color: '#f97316', board: board._id },
    { name: 'Frontend', color: '#14b8a6', board: board._id },
  ]);
  board.labels = labels.map((l) => l._id);

  const listTitles = ['📋 Backlog', '🔄 In Progress', '👀 Review', '✅ Done'];
  const lists = [];
  for (let i = 0; i < listTitles.length; i++) {
    const list = await List.create({ title: listTitles[i], board: board._id, position: i });
    lists.push(list);
  }

  const cardsData = [
    { title: 'Design onboarding flow', list: lists[3]._id, priority: 'medium', labels: [labels[2]._id], position: 0 },
    { title: 'Set up CI/CD pipeline', list: lists[3]._id, priority: 'high', labels: [labels[3]._id], position: 1 },
    { title: 'Implement JWT auth', list: lists[2]._id, priority: 'urgent', labels: [labels[1]._id, labels[3]._id], position: 0 },
    {
      title: 'Build drag-and-drop Kanban',
      list: lists[1]._id,
      priority: 'high',
      labels: [labels[1]._id, labels[4]._id],
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      checklist: [
        { text: 'List drag & drop', isCompleted: true },
        { text: 'Card drag & drop', isCompleted: true },
        { text: 'Cross-list card move', isCompleted: false },
        { text: 'Persist order to DB', isCompleted: false },
      ],
      position: 0,
    },
    {
      title: 'Card detail modal',
      list: lists[1]._id,
      priority: 'medium',
      labels: [labels[4]._id],
      comments: [{ text: 'This looks great!', author: user._id }],
      position: 1,
    },
    { title: 'Write API documentation', list: lists[0]._id, priority: 'low', position: 0 },
    { title: 'Add rate limiting to API', list: lists[0]._id, priority: 'medium', labels: [labels[0]._id], position: 1 },
    { title: 'Implement file uploads', list: lists[0]._id, priority: 'low', position: 2 },
  ];

  for (const cd of cardsData) {
    const card = await Card.create({ ...cd, board: board._id });
    await List.findByIdAndUpdate(cd.list, { $push: { cards: card._id } });
  }

  board.lists = lists.map((l) => l._id);
  await board.save();

  // Second board for demo
  const board2 = await Board.create({
    title: '🎨 Design System',
    description: 'UI component library and design tokens',
    background: '#ec4899',
    owner: user._id,
    members: [{ user: user._id, role: 'admin' }],
  });

  const lists2 = [];
  for (let i = 0; i < ['Ideas', 'In Progress', 'Done'].length; i++) {
    const list = await List.create({ title: ['Ideas', 'In Progress', 'Done'][i], board: board2._id, position: i });
    lists2.push(list);
  }

  const cards2Data = [
    { title: 'Create color palette', list: lists2[2]._id, priority: 'high', position: 0 },
    { title: 'Design button variants', list: lists2[1]._id, priority: 'medium', position: 0 },
    { title: 'Typography system', list: lists2[0]._id, priority: 'low', position: 0 },
  ];

  for (const cd2 of cards2Data) {
    const card2 = await Card.create({ ...cd2, board: board2._id });
    await List.findByIdAndUpdate(cd2.list, { $push: { cards: card2._id } });
  }

  board2.lists = lists2.map((l) => l._id);
  await board2.save();

  console.log('🌱 Demo data seeded!');
  console.log('──────────────────────────────────────');
  console.log('  📧 Email:    demo@dantodo.com');
  console.log('  🔑 Password: password123');
  console.log('──────────────────────────────────────');
  console.log('  2 boards, 4 lists, 8 cards created');
}

// ── Boot ──────────────────────────────────────────────────────────────────────
async function boot() {
  const mongod = await startInMemoryDB();
  await seedDemoData();

  // Now start the Express server
  const express = require('express');
  const cors = require('cors');
  const helmet = require('helmet');
  const morgan = require('morgan');

  const authRoutes = require('./routes/auth.routes');
  const boardRoutes = require('./routes/board.routes');
  const listRoutes = require('./routes/list.routes');
  const cardRoutes = require('./routes/card.routes');
  const labelRoutes = require('./routes/label.routes');
  const { notFound, errorHandler } = require('./middleware/error.middleware');

  const app = express();

  app.use(helmet());
  app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan('dev'));

  app.get('/api/health', (req, res) => res.json({ status: 'OK', db: 'in-memory', message: 'Dantodo API running!' }));
  app.use('/api/auth', authRoutes);
  app.use('/api/boards', boardRoutes);
  app.use('/api/lists', listRoutes);
  app.use('/api/cards', cardRoutes);
  app.use('/api/labels', labelRoutes);
  app.use(notFound);
  app.use(errorHandler);

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`\n🚀 Dantodo API running on http://localhost:${PORT}`);
    console.log(`🧪 Using in-memory MongoDB (no installation needed)\n`);
  });

  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\n⏹️  Shutting down...');
    await mongoose.disconnect();
    await mongod.stop();
    process.exit(0);
  });
}

boot().catch((err) => {
  console.error('❌ Boot error:', err);
  process.exit(1);
});
