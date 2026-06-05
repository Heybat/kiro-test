import { Op, Transaction, WhereOptions } from 'sequelize';
import { Event, EventAttributes } from '../models/Event';
import { Registration } from '../models/Registration';
import { CreateEventDto, UpdateEventDto } from '../validators/event.validator';

export interface EventListFilters {
  page: number;
  pageSize: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AdminEventListFilters extends EventListFilters {
  status?: string;
  includeDeleted?: boolean;
}

export class EventRepository {
  async findPublished(filters: EventListFilters) {
    const { page, pageSize, search, dateFrom, dateTo, sortBy = 'start_date', sortOrder = 'asc' } = filters;
    const where: WhereOptions<EventAttributes> = {
      status: 'PUBLISHED',
      start_date: { [Op.gt]: new Date() },
    };

    if (search) {
      (where as any).title = { [Op.like]: `%${search}%` };
    }
    if (dateFrom || dateTo) {
      const dateFilter: any = {};
      if (dateFrom) dateFilter[Op.gte] = new Date(dateFrom);
      if (dateTo) dateFilter[Op.lte] = new Date(dateTo);
      (where as any).start_date = dateFilter;
    }

    const validSortFields: Record<string, string> = { start_date: 'start_date', title: 'title', created_at: 'created_at' };
    const orderField = validSortFields[sortBy] ?? 'start_date';
    const orderDir = sortOrder === 'desc' ? 'DESC' : 'ASC';

    return Event.findAndCountAll({
      where,
      order: [[orderField, orderDir]],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
  }

  async findById(id: number): Promise<Event | null> {
    return Event.findByPk(id);
  }

  async findByIdWithLock(id: number, transaction: Transaction): Promise<Event | null> {
    return Event.findOne({
      where: { id },
      lock: transaction.LOCK.UPDATE,
      transaction,
    });
  }

  async findAllAdmin(filters: AdminEventListFilters) {
    const { page, pageSize, status, includeDeleted, sortBy = 'created_at', sortOrder = 'desc' } = filters;
    const where: any = {};
    if (status) where.status = status;

    const validSortFields: Record<string, string> = { start_date: 'start_date', title: 'title', created_at: 'created_at', status: 'status' };
    const orderField = validSortFields[sortBy] ?? 'created_at';
    const orderDir = sortOrder === 'asc' ? 'ASC' : 'DESC';

    return Event.findAndCountAll({
      where,
      paranoid: !includeDeleted,
      order: [[orderField, orderDir]],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
  }

  async create(data: CreateEventDto): Promise<Event> {
    return Event.create({
      ...data,
      start_date: new Date(data.start_date),
      end_date: new Date(data.end_date),
      registration_deadline: new Date(data.registration_deadline),
    });
  }

  async update(id: number, data: UpdateEventDto): Promise<Event | null> {
    const event = await Event.findByPk(id);
    if (!event) return null;
    const updateData: any = { ...data };
    if (data.start_date) updateData.start_date = new Date(data.start_date);
    if (data.end_date) updateData.end_date = new Date(data.end_date);
    if (data.registration_deadline) updateData.registration_deadline = new Date(data.registration_deadline);
    return event.update(updateData);
  }

  async softDelete(id: number): Promise<boolean> {
    const event = await Event.findByPk(id);
    if (!event) return false;
    await event.destroy();
    return true;
  }

  async countConfirmedRegistrations(eventId: number): Promise<number> {
    return Registration.count({ where: { event_id: eventId, status: 'CONFIRMED' } });
  }

  async getDashboardStats() {
    const [totalEvents, publishedEvents, totalRegistrations] = await Promise.all([
      Event.count({ paranoid: true }),
      Event.count({ where: { status: 'PUBLISHED' }, paranoid: true }),
      Registration.count({ where: { status: 'CONFIRMED' } }),
    ]);

    const publishedEventsWithCounts = await Event.findAll({
      where: { status: 'PUBLISHED' },
      include: [{ model: Registration, as: 'Registrations', where: { status: 'CONFIRMED' }, required: false }],
      paranoid: true,
    });

    let fullyBookedEvents = 0;
    let availableSeats = 0;
    for (const event of publishedEventsWithCounts) {
      const confirmed = (event as any).Registrations?.length ?? 0;
      if (confirmed >= event.seat_limit) fullyBookedEvents++;
      else availableSeats += event.seat_limit - confirmed;
    }

    return { totalEvents, publishedEvents, totalRegistrations, fullyBookedEvents, availableSeats };
  }
}

export const eventRepository = new EventRepository();
