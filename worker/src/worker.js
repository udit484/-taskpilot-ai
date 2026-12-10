const { Worker } = require('bullmq');

const connection = {
  url: process.env.REDIS_URL || 'redis://localhost:6379'
};

const worker = new Worker('taskpilot-jobs', async job => {
  console.log(`Processing job ${job.id}: ${job.name}`);
  // Add reminder delivery / calendar sync processors here.
  return { processed: true };
}, { connection });

worker.on('completed', job => console.log(`Job ${job.id} completed`));
worker.on('failed', (job, err) => console.error(`Job ${job?.id} failed`, err.message));
console.log('TaskPilot worker listening for jobs');
