const db = require('./app/models');

db.sequelize.sync({ alter: true })
  .then(() => {
    console.log('All models synced to MySQL');
  })
  .catch(err => {
    console.error('Error syncing models:', err);
  });
