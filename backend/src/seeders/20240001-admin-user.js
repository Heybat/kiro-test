'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const password_hash = await bcrypt.hash('Admin@123456', 12);
    await queryInterface.bulkInsert('Users', [
      {
        email: 'admin@example.com',
        password_hash,
        role: 'ADMIN',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', { email: 'admin@example.com' });
  },
};
