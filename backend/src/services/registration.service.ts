import { Transaction } from 'sequelize';
import { sequelize } from '../config/database';
import { eventRepository } from '../repositories/event.repository';
import { registrationRepository, RegistrationListFilters } from '../repositories/registration.repository';
import { emailService } from '../emails/email.service';
import { CreateRegistrationDto } from '../validators/registration.validator';
import { NotFoundError, BadRequestError, ConflictError } from '../utils/errors';
import { generateRegistrationCode } from '../utils/registrationCode';
import { buildPaginatedResult, PaginatedResult } from '../utils/pagination';
import { Registration } from '../models/Registration';

export class RegistrationService {
  async createRegistration(dto: CreateRegistrationDto) {
    // Fast-fail: check event exists before acquiring lock
    const eventCheck = await eventRepository.findById(dto.event_id);
    if (!eventCheck) throw new NotFoundError('Event not found');

    const transaction: Transaction = await sequelize.transaction({
      isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE,
    });

    try {
      // Lock event row for the duration of this transaction
      const event = await eventRepository.findByIdWithLock(dto.event_id, transaction);
      if (!event) throw new NotFoundError('Event not found');

      if (event.status !== 'PUBLISHED') {
        throw new BadRequestError('This event is not open for registration');
      }
      if (new Date(event.registration_deadline) < new Date()) {
        throw new BadRequestError('Registration deadline has passed');
      }

      const confirmedCount = await registrationRepository.countConfirmed(dto.event_id, transaction);
      if (confirmedCount >= event.seat_limit) {
        throw new BadRequestError('This event is fully booked');
      }

      const duplicate = await registrationRepository.existsByEmailAndEvent(dto.email, dto.event_id, transaction);
      if (duplicate) {
        throw new ConflictError('This email is already registered for this event');
      }

      const registration_code = generateRegistrationCode();
      const registration = await registrationRepository.create(
        {
          registration_code,
          event_id: dto.event_id,
          first_name: dto.first_name,
          last_name: dto.last_name,
          email: dto.email.toLowerCase(),
          phone: dto.phone,
          company: dto.company,
          notes: dto.notes,
        },
        transaction
      );

      const fullyBooked = confirmedCount + 1 >= event.seat_limit;

      await transaction.commit();

      // Fire-and-forget emails after commit
      setImmediate(() => {
        emailService.sendConfirmationEmail(registration, event);
        emailService.sendAdminNewRegistrationNotification(registration, event);
        if (fullyBooked) {
          emailService.sendAdminFullyBookedNotification(event, confirmedCount + 1);
        }
      });

      return {
        registrationCode: registration.registration_code,
        eventName: event.title,
        eventDate: event.start_date,
        eventLocation: event.location,
        firstName: registration.first_name,
        lastName: registration.last_name,
        email: registration.email,
      };
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }

  async getRegistrations(filters: RegistrationListFilters): Promise<PaginatedResult<Registration>> {
    const { rows, count } = await registrationRepository.findAll(filters);
    return buildPaginatedResult(rows, count, filters);
  }

  async getRegistrationById(id: number): Promise<Registration> {
    const reg = await registrationRepository.findById(id);
    if (!reg) throw new NotFoundError('Registration not found');
    return reg;
  }

  async cancelRegistration(id: number): Promise<void> {
    const reg = await registrationRepository.findById(id);
    if (!reg) throw new NotFoundError('Registration not found');
    if (reg.status === 'CANCELLED') throw new BadRequestError('Registration is already cancelled');
    await registrationRepository.updateStatus(id, 'CANCELLED');
  }

  async resendConfirmationEmail(id: number): Promise<void> {
    const reg = await registrationRepository.findById(id);
    if (!reg) throw new NotFoundError('Registration not found');
    if (!reg.Event) throw new NotFoundError('Associated event not found');
    await emailService.sendConfirmationEmail(reg, reg.Event);
  }
}

export const registrationService = new RegistrationService();
