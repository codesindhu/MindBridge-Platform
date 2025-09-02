const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    // Connection options for production-ready setup
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10, // Maximum number of connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      family: 4, // Use IPv4, skip trying IPv6
      retryWrites: true,
      retryReads: true,
      bufferMaxEntries: 0, // Disable mongoose buffering
      bufferCommands: false, // Disable mongoose buffering
    };

    const conn = await mongoose.connect(process.env.MONGODB_URI, options);

    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    logger.info(`Database Name: ${conn.connection.name}`);
    
    // Connection event listeners
    mongoose.connection.on('connected', () => {
      logger.info('Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        logger.info('MongoDB connection closed through app termination');
        process.exit(0);
      } catch (error) {
        logger.error('Error during MongoDB disconnection:', error);
        process.exit(1);
      }
    });

    return conn;

  } catch (error) {
    logger.error('Database connection failed:', error);
    
    // Retry connection after 5 seconds
    setTimeout(() => {
      logger.info('Retrying database connection...');
      connectDB();
    }, 5000);
  }
};

// Health check function
const checkDatabaseHealth = async () => {
  try {
    const state = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    return {
      status: states[state],
      host: mongoose.connection.host,
      name: mongoose.connection.name,
      collections: await mongoose.connection.db?.listCollections().toArray() || []
    };
  } catch (error) {
    logger.error('Database health check failed:', error);
    return { status: 'error', error: error.message };
  }
};

// Database cleanup utilities
const cleanupDatabase = async () => {
  try {
    // Remove expired sessions, old messages, etc.
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    // This would be called by a scheduled job
    await mongoose.connection.db.collection('chats').updateMany(
      { 'messages.timestamp': { $lt: thirtyDaysAgo } },
      { $pull: { messages: { timestamp: { $lt: thirtyDaysAgo } } } }
    );
    
    logger.info('Database cleanup completed');
  } catch (error) {
    logger.error('Database cleanup failed:', error);
  }
};

module.exports = {
  connectDB,
  checkDatabaseHealth,
  cleanupDatabase
};
