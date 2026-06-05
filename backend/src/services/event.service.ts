import { eventRepository, EventListFilters, AdminEventListFilters } from '../repositories/event.repository';
import { registrationRepository } from '../repositories/registration.repository';
import { CreateEventDto, UpdateEventDto } from '../validators/event.validator';
import { NotFoundError } from '../utils/errors';
import { buildPaginatedResult, PaginatedResult } from '../utils/pagination';
import { Event } from '../models/Event';
import { calculateRemainingSeats } from '../utils/seatCalculator';

async function enrichEventWithSeats(event: Event) {
  const registered_seats = await registrationRepository.countConfirmed(event.id);
  const remaining_seats = calculateRemainingSeats(event.seat_limit, registered_seats);
  const json = event.toJSON();
  return { ...json, registered_seats, remaining_seats };
}

export class EventService {
  async getPublishedEvents(filters: EventListFilters): Promise<PaginatedResult<any>> {
    const { rows, count } = await eventRepository.findPublished(filters);
    const enriched = await Promise.all(rows.map(enrichEventWithSeats));
    return buildPaginatedResult(enriched, count, filters);
  }

  async getPublishedEventById(id: number) {
    const event = await eventRepository.findById(id);
    if (!event || event.status !== 'PUBLISHED') throw new NotFoundError('Event not found');
    return enrichEventWithSeats(event);
  }

  async getAllAdminEvents(filters: AdminEventListFilters): Promise<PaginatedResult<any>> {
    const { rows, count } = await eventRepository.findAllAdmin(filters);
    const enriched = await Promise.all(rows.map(enrichEventWithSeats));
    return buildPaginatedResult(enriched, count, filters);
  }

  async createEvent(dto: CreateEventDto): Promise<Event> {
    return eventRepository.create(dto);
  }

  async updateEvent(id: number, dto: UpdateEventDto): Promise<Event> {
    const event = await eventRepository.update(id, dto);
    if (!event) throw new NotFoundError('Event not found');
    return event;
  }

  async deleteEvent(id: number): Promise<void> {
    const deleted = await eventRepository.softDelete(id);
    if (!deleted) throw new NotFoundError('Event not found');
  }

  async getDashboardStats() {
    return eventRepository.getDashboardStats();
  }
}

export const eventService = new EventService();
