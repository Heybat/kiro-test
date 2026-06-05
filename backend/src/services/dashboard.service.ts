import { eventRepository } from '../repositories/event.repository';

export interface DashboardStats {
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
  fullyBookedEvents: number;
  availableSeats: number;
}

export class DashboardService {
  async getStats(): Promise<DashboardStats> {
    return eventRepository.getDashboardStats();
  }
}

export const dashboardService = new DashboardService();
