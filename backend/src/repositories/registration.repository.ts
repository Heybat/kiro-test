import { Op, Transaction } from 'sequelize';
import { Registration, RegistrationStatus } from '../models/Registration';
import { Event } from '../models/Event';

export interface RegistrationListFilters {
  page: number;
  pageSize: number;
  eventId?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateRegistrationData {
  registration_code: string;
  event_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company?: string;
  notes?: string;
}

export class RegistrationRepository {
  async create(data: CreateRegistrationData, transaction: Transaction): Promise<Registration> {
    return Registration.create({ ...data, status: 'CONFIRMED' }, { transaction });
  }

  async findById(id: number): Promise<Registration | null> {
    return Registration.findByPk(id, { include: [{ model: Event, as: 'Event' }] });
  }

  async findAll(filters: RegistrationListFilters) {
    const { page, pageSize, eventId, search, sortBy = 'created_at', sortOrder = 'desc' } = filters;
    const where: any = {};
    if (eventId) where.event_id = eventId;
    if (search) {
      where[Op.or] = [
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const validSortFields: Record<string, string> = { created_at: 'created_at', first_name: 'first_name', last_name: 'last_name', email: 'email', status: 'status' };
    const orderField = validSortFields[sortBy] ?? 'created_at';
    const orderDir = sortOrder === 'asc' ? 'ASC' : 'DESC';

    return Registration.findAndCountAll({
      where,
      include: [{ model: Event, as: 'Event', attributes: ['id', 'title'], paranoid: false }],
      order: [[orderField, orderDir]],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
  }

  async countConfirmed(eventId: number, transaction?: Transaction): Promise<number> {
    return Registration.count({
      where: { event_id: eventId, status: 'CONFIRMED' },
      ...(transaction ? { transaction } : {}),
    });
  }

  async existsByEmailAndEvent(email: string, eventId: number, transaction?: Transaction): Promise<boolean> {
    const existing = await Registration.findOne({
      where: { email: email.toLowerCase(), event_id: eventId, status: 'CONFIRMED' },
      ...(transaction ? { transaction } : {}),
    });
    return existing !== null;
  }

  async updateStatus(id: number, status: RegistrationStatus): Promise<Registration | null> {
    const reg = await Registration.findByPk(id);
    if (!reg) return null;
    return reg.update({ status });
  }
}

export const registrationRepository = new RegistrationRepository();
