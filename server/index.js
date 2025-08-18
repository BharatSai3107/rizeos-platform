const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { createServer } = require('http');
const { Server } = require('socket.io');

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const jobRoutes = require('./routes/jobs');
const companyRoutes = require('./routes/companies');
const skillRoutes = require('./routes/skills');
const aiRoutes = require('./routes/ai');
const web3Routes = require('./routes/web3');
const chatRoutes = require('./routes/chat');
// const paymentRoutes = require('./routes/payments'); // legacy disabled
const aiSkillsRoutes = require('./routes/aiSkills');
// Models for optional demo seeding
const User = require('./models/User');
const Job = require('./models/Job');

// Import middleware
const { authenticateToken } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));

// Logging middleware
app.use(morgan('combined'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'RizeOS API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/ai', authenticateToken, aiRoutes);
app.use('/api/web3', authenticateToken, web3Routes);
app.use('/api/chat', authenticateToken, chatRoutes);
// app.use('/api/payments', paymentRoutes); // legacy disabled
app.use('/api/ai-skills', aiSkillsRoutes);

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on('send-message', (data) => {
    socket.to(data.roomId).emit('receive-message', data);
  });

  socket.on('typing', (data) => {
    socket.to(data.roomId).emit('user-typing', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rizeos', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  // Optional demo seeding for development
  if ((process.env.NODE_ENV || 'development') !== 'production') {
    seedDemoData().catch((e) => console.error('Seed error:', e));
  }
})
.catch((err) => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 RizeOS Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API URL: http://localhost:${PORT}`);
  console.log(`🌐 Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

module.exports = { app, io };

async function seedDemoData() {
  try {
    const jobsCount = await Job.countDocuments();
    if (jobsCount >= 3) {
      console.log('🔸 Demo seed skipped: jobs already present');
      return;
    }
    // Ensure at least one user exists to attribute postings
    let anyUser = await User.findOne();
    if (!anyUser) {
      anyUser = await User.create({
        firstName: 'Demo',
        lastName: 'Recruiter',
        email: `demo.recruiter@rizeos.local`,
        password: 'Password123!',
        userType: 'company',
        companyName: 'DemoSeed Co',
        emailVerified: true,
        isVerified: true
      });
    }
    const sample = [
      {
        title: 'Full Stack Engineer (React/Node)',
        companyName: 'Acme Tech',
        location: 'Bangalore, India',
        jobType: 'full-time',
        experience: 'mid-level',
        salary: '₹18L - ₹28L',
        description: 'Build and scale web apps using React and Node.js',
        requirements: 'React, Node.js, TypeScript, MongoDB, AWS',
        benefits: 'Health insurance, ESOPs',
        postedBy: anyUser._id,
        postedByEmail: anyUser.email,
        status: 'active',
        tier: 'basic',
        paymentStatus: 'completed',
        skills: ['react', 'node.js', 'typescript', 'mongodb', 'aws']
      },
      {
        title: 'Frontend Engineer (React/TypeScript)',
        companyName: 'DesignFirst',
        location: 'Remote',
        jobType: 'full-time',
        experience: 'mid-level',
        salary: '$100k - $130k',
        description: 'Frontend product work with React, TS, Tailwind',
        requirements: 'React, TypeScript, Tailwind, Testing',
        benefits: 'Remote-first, Learning budget',
        postedBy: anyUser._id,
        postedByEmail: anyUser.email,
        status: 'active',
        tier: 'basic',
        paymentStatus: 'completed',
        skills: ['react', 'typescript', 'tailwind', 'testing']
      },
      {
        title: 'Backend Engineer (Node.js)',
        companyName: 'APIWorks',
        location: 'Hyderabad, India',
        jobType: 'full-time',
        experience: 'mid-level',
        salary: '₹15L - ₹24L',
        description: 'APIs and microservices with Node.js',
        requirements: 'Node.js, Express, PostgreSQL, Redis',
        benefits: 'Hybrid work, Bonus',
        postedBy: anyUser._id,
        postedByEmail: anyUser.email,
        status: 'active',
        tier: 'basic',
        paymentStatus: 'completed',
        skills: ['node.js', 'express', 'postgresql', 'redis']
      }
    ];
    await Job.insertMany(sample);
    console.log('✅ Demo jobs seeded');
  } catch (e) {
    console.error('Seed exception:', e);
  }
}


