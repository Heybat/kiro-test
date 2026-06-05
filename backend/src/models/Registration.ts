import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { Event } from './Event';

export type RegistrationStatus = 'CONFIRMED' | 'CANCELLED';

export interface RegistrationAttributes {
  id: number;
  registration_code: string;
  event_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company?: string | null;
  notes?: string | null;
  status: RegistrationStatus;
  created_at?: Date;
  updated_at?: Date;
}

export interface RegistrationCreationAttributes
  extends Optional<RegistrationAttributes, 'id' | 'company' | 'notes'> {}

export class Registration
  extends Model<RegistrationAttributes, RegistrationCreationAttributes>
  implements RegistrationAttributes
{
  declare id: number;
  declare registration_code: string;
  declare event_id: number;
  declare first_name: string;
  declare last_name: string;
  declare email: string;
  declare phone: string;
  declare company: string | null;
  declare notes: string | null;
  declare status: RegistrationStatus;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;

  declare Event?: Event;
}

Registration.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    registration_code: { type: DataTypes.STRING(36), allowNull: false, unique: true },
    event_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Events', key: 'id' } },
    first_name: { type: DataTypes.STRING(100), allowNull: false },
    last_name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: false },
    company: { type: DataTypes.STRING(200), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
    status: {
      type: DataTypes.ENUM('CONFIRMED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'CONFIRMED',
    },
  },
  {
    sequelize,
    tableName: 'Registrations',
    underscored: true,
    timestamps: true,
    indexes: [
      { fields: ['event_id', 'status'] },
      { fields: ['event_id', 'email', 'status'] },
    ],
  }
);

// Associations
Event.hasMany(Registration, { foreignKey: 'event_id', as: 'Registrations' });
Registration.belongsTo(Event, { foreignKey: 'event_id', as: 'Event' });
