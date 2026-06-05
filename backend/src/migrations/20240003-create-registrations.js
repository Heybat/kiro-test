'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Registrations', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      registration_code: { type: Sequelize.STRING(36), allowNull: false, unique: true },
      event_id: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'Events', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      first_name: { type: Sequelize.STRING(100), allowNull: false },
      last_name: { type: Sequelize.STRING(100), allowNull: false },
      email: { type: Sequelize.STRING(255), allowNull: false },
      phone: { type: Sequelize.STRING(30), allowNull: false },
      company: { type: Sequelize.STRING(200), allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      status: { type: Sequelize.ENUM('CONFIRMED', 'CANCELLED'), allowNull: false, defaultValue: 'CONFIRMED' },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('Registrations', ['event_id', 'status']);
    await queryInterface.addIndex('Registrations', ['event_id', 'email', 'status']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('Registrations');
  },
};
