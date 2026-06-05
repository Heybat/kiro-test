export interface Event {
  id: number;
  title: string;
  description: string;
  location: string;
  start_date: string;
  end_date: string;
  registration_deadline: string;
  seat_limit: number;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  registered_seats: number;
  remaining_seats: number;
  created_at: string;
  updated_at: string;
}

export interface Registration {
  id: number;
  registration_code: string;
  event_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string | null;
  notes: string | null;
  status: 'CONFIRMED' | 'CANCELLED';
  created_at: string;
  updated_at: string;
  Event?: { id: number; title: string };
}

export interface RegistrationConfirmation {
  registrationCode: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface DashboardStats {
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
  fullyBookedEvents: number;
  availableSeats: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthToken {
  token: string;
}

export interface ApiError {
  error: string;
  details?: { field: string; message: string }[];
}
