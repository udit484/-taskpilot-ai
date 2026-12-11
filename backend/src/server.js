const { app, prisma } = require('./app');

const port = Number(process.env.PORT || 4000);

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`TaskPilot API listening on ${port}`);
});

async function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);