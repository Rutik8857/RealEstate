import { Sequelize } from 'sequelize';

// Set up Sequelize to connect to the MySQL database
const sequelize = new Sequelize('real_estate_db', 'root', 'your_mysql_password', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false, // Set to true if you want to see SQL queries in the console
});

export default sequelize;