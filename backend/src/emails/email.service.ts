import fs from 'fs';
import path from 'path';
import Handlebars from 'handlebars';
import { transporter } from '../config/email';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { Registration } from '../models/Registration';
import { Event } from '../models/Event';

function loadTemplate(name: string): HandlebarsTemplateDelegate {
  const filePath = path.join(__dirname, 'templates', `${name}.html`);
  const source = fs.readFileSync(filePath, 'utf-8');
  return Handlebars.compile(source);
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export class EmailService {
  async sendConfirmationEmail(registration: Registration, event: Event): Promise<void> {
    try {
      const template = loadTemplate('registration-confirmation');
      const html = template({
        firstName: registration.first_name,
        lastName: registration.last_name,
        eventName: event.title,
        eventDate: formatDate(event.start_date),
        eventLocation: event.location,
        registrationCode: registration.registration_code,
        email: registration.email,
      });

      await transporter.sendMail({
        from: env.SMTP_FROM,
        to: registration.email,
        subject: `Registration Confirmed: ${event.title}`,
        html,
      });

      logger.info({ message: 'Confirmation email sent', registrationCode: registration.registration_code });
    } catch (err: any) {
      logger.warn({ message: 'Failed to send confirmation email', error: err.message, registrationCode: registration.registration_code });
    }
  }

  async sendAdminNewRegistrationNotification(registration: Registration, event: Event): Promise<void> {
    try {
      const template = loadTemplate('admin-new-registration');
      const html = template({
        eventName: event.title,
        registrantName: `${registration.first_name} ${registration.last_name}`,
        registrantEmail: registration.email,
        registrationCode: registration.registration_code,
        registeredAt: formatDate(registration.created_at),
      });

      await transporter.sendMail({
        from: env.SMTP_FROM,
        to: env.ADMIN_NOTIFICATION_EMAIL,
        subject: `New Registration: ${event.title}`,
        html,
      });
    } catch (err: any) {
      logger.warn({ message: 'Failed to send admin new-registration notification', error: err.message });
    }
  }

  async sendAdminFullyBookedNotification(event: Event, totalRegistrations: number): Promise<void> {
    try {
      const template = loadTemplate('admin-fully-booked');
      const html = template({
        eventName: event.title,
        eventDate: formatDate(event.start_date),
        totalRegistrations,
      });

      await transporter.sendMail({
        from: env.SMTP_FROM,
        to: env.ADMIN_NOTIFICATION_EMAIL,
        subject: `Event Fully Booked: ${event.title}`,
        html,
      });
    } catch (err: any) {
      logger.warn({ message: 'Failed to send admin fully-booked notification', error: err.message });
    }
  }
}

export const emailService = new EmailService();
