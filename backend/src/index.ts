import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import passport from 'passport';
import authRoutes from './routes/auth.routes';
import courseRoutes from './routes/course.routes';
import assignmentRoutes from './routes/assignment.routes';
import codespaceRoutes from './routes/codespace.routes';
import userRoutes from './routes/user.routes';
import enrollmentRoutes from './routes/enrollment.routes';
import moduleRoutes from './routes/module.routes';
import moduleTemplateRoutes from './routes/moduleTemplate.routes';
import gradingRoutes from './routes/grading.routes';
import gradingConfigRoutes from './routes/grading-config.routes';
import webhookRoutes from './routes/webhooks.routes';
import { errorHandler } from './middleware/errorHandler';
import './config/passport';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api', assignmentRoutes); // Assignment routes (includes /modules/:id/assignments and /assignments/:id)
app.use('/api/codespaces', codespaceRoutes);
app.use('/api/users', userRoutes);
app.use('/api', enrollmentRoutes); // Enrollment and student routes
app.use('/api', moduleRoutes); // Module routes
app.use('/api/module-templates', moduleTemplateRoutes); // Module template routes
app.use('/api', gradingRoutes); // Auto-grading routes
app.use('/api', gradingConfigRoutes); // Auto-grading configuration routes
app.use('/api/webhooks', webhookRoutes); // Webhook routes for GitHub Actions

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
