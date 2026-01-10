'use strict';

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/user.model');
const Board = require('../models/board.model');
const List = require('../models/list.model');
const Card = require('../models/card.model');
const Label = require('../models/label.model');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  // Clean up
  await Promise.all([
    User.deleteMany({}),
    Board.deleteMany({}),
    List.deleteMany({}),
    Card.deleteMany({}),
    Label.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // Create demo user
  const user = await User.create({
    name: 'Demo User',
    email: 'demo@dantodo.com',
    password: 'password123',
    color: '#6366f1',
  });
  console.log(`👤 Created user: ${user.email}`);

  // Create board
  const board = await Board.create({
    title: 'My First Project',
    description: 'A sample project board to get you started',
    background: '#6366f1',
    owner: user._id,
    members: [{ user: user._id, role: 'admin' }],
  });

  // Create labels
  const labels = await Label.insertMany([
    { name: 'Bug', color: '#ef4444', board: board._id },
    { name: 'Feature', color: '#6366f1', board: board._id },
    { name: 'Design', color: '#ec4899', board: board._id },
    { name: 'Backend', color: '#f97316', board: board._id },
    { name: 'Frontend', color: '#14b8a6', board: board._id },
  ]);
  board.labels = labels.map((l) => l._id);

  // Create lists
  const listData = [
    { title: '📋 Backlog', position: 0 },
    { title: '🔄 In Progress', position: 1 },
    { title: '👀 Review', position: 2 },
    { title: '✅ Done', position: 3 },
  ];

  const lists = [];
  for (const ld of listData) {
    const list = await List.create({ ...ld, board: board._id });
    lists.push(list);
  }

  // Create cards
  const cardData = [
    {
      title: 'Set up project structure and dependencies',
      description: 'Initialize the MERN stack project with proper folder structure.',
      list: lists[3]._id,
      priority: 'high',
      labels: [labels[1]._id, labels[3]._id],
    },
    {
      title: 'Design UI mockups',
      description: 'Create wireframes and high-fidelity mockups for the main screens.',
      list: lists[3]._id,
      priority: 'medium',
      labels: [labels[2]._id],
    },
    {
      title: 'Implement authentication',
      description: 'JWT-based auth with register/login/logout flows.',
      list: lists[2]._id,
      priority: 'urgent',
      labels: [labels[3]._id],
    },
    {
      title: 'Build drag-and-drop kanban board',
      description: 'Use @hello-pangea/dnd to implement smooth card and list reordering.',
      list: lists[1]._id,
      priority: 'high',
      labels: [labels[1]._id, labels[4]._id],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Card detail modal with rich editing',
      description: 'Inline editing for title, description, checklist, comments.',
      list: lists[1]._id,
      priority: 'medium',
      labels: [labels[4]._id],
      checklist: [
        { text: 'Title inline editing', isCompleted: true },
        { text: 'Description with auto-save', isCompleted: true },
        { text: 'Checklist with progress bar', isCompleted: false },
        { text: 'Comments section', isCompleted: false },
      ],
    },
    {
      title: 'API rate limiting',
      description: 'Add express-rate-limit to protect the API.',
      list: lists[0]._id,
      priority: 'low',
      labels: [labels[0]._id, labels[3]._id],
    },
    {
      title: 'Unit tests for controllers',
      description: 'Write Jest tests for auth, board, list, and card controllers.',
      list: lists[0]._id,
      priority: 'medium',
    },
  ];

  for (let i = 0; i < cardData.length; i++) {
    const cd = cardData[i];
    const card = await Card.create({ ...cd, board: board._id, position: i });
    await List.findByIdAndUpdate(cd.list, { $push: { cards: card._id } });
  }

  // Update board with lists
  board.lists = lists.map((l) => l._id);
  await board.save();

  // Update list card arrays
  for (const list of lists) {
    const cards = await Card.find({ list: list._id }).sort({ position: 1 });
    await List.findByIdAndUpdate(list._id, { cards: cards.map((c) => c._id) });
  }

  console.log('🌱 Seed data created successfully!');
  console.log('─────────────────────────────────');
  console.log('📧 Email:    demo@dantodo.com');
  console.log('🔑 Password: password123');
  console.log('─────────────────────────────────');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seeder error:', err);
  process.exit(1);
});
