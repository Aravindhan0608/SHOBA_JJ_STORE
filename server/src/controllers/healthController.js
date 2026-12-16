import mongoose from 'mongoose';

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getHealth(_req, res) {
  const readyState = mongoose.connection.readyState;
  const dbStatus = DB_STATES[readyState] || 'unknown';

  return res.status(200).json({
    success: true,
    server: {
      status: 'ok',
    },
    database: {
      status: dbStatus,
      connected: readyState === 1,
    },
  });
}
