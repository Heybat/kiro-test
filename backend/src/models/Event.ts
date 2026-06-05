import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED';

export interface EventAttributes {
  id: number;
  title: string;
  description: string;
  location: string;
  start_date: Date;
  end_date: Date;
  registration_deadline: Date;
  seat_limit: number;
  status: EventStatus;
  deleted_at?: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export interface EventCreationAttributes extends Optional<EventAttributes, 'id' | 'deleted_at'> {}

export class Event
  extends Model<EventAttributes, EventCreationAttributes>
  implements EventAttributes
{
  declare id: number;
  declare title: string;
  declare description: string;
  declare location: string;
  declare start_date: Date;
  declare end_date: Date;
  declare registration_deadline: Date;
  declare seat_limit: number;
  declare status: EventStatus;
  declare deleted_at: Date | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;

  // Virtual fields populated by service layer
  declare registered_seats?: number;
  declare remaining_seats?: number;
}

Event.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    location: { type: DataTypes.STRING(500), allowNull: false },
    start_date: { type: DataTypes.DATE, allowNull: false },
    end_date: { type: DataTypes.DATE, allowNull: false },
    registration_deadline: { type: DataTypes.DATE, allowNull: false },
    seat_limit: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM('DRAFT', 'PUBLISHED', 'CLOSED'),
      allowNull: false,
      defaultValue: 'DRAFT',
    },
    deleted_at: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
  },
  {
    sequelize,
    tableName: 'Events',
    underscored: true,
    timestamps: true,
    paranoid: true,
    deletedAt: 'deleted_at',
  }
);
