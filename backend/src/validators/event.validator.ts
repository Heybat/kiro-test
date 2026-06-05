import { z } from 'zod';

const eventBaseSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().min(1).max(5000),
  location: z.string().min(1).max(500),
  start_date: z.string().datetime({ message: 'start_date must be a valid ISO datetime' }),
  end_date: z.string().datetime({ message: 'end_date must be a valid ISO datetime' }),
  registration_deadline: z.string().datetime({ message: 'registration_deadline must be a valid ISO datetime' }),
  seat_limit: z.number().int().min(1).max(10000),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED']).default('DRAFT'),
});

export const createEventSchema = eventBaseSchema
  .refine((d) => new Date(d.end_date) > new Date(d.start_date), {
    message: 'end_date must be after start_date',
    path: ['end_date'],
  })
  .refine((d) => new Date(d.registration_deadline) < new Date(d.start_date), {
    message: 'registration_deadline must be before start_date',
    path: ['registration_deadline'],
  });

export const updateEventSchema = eventBaseSchema.partial().refine(
  (d) => {
    if (d.start_date && d.end_date) {
      return new Date(d.end_date) > new Date(d.start_date);
    }
    return true;
  },
  { message: 'end_date must be after start_date', path: ['end_date'] }
).refine(
  (d) => {
    if (d.registration_deadline && d.start_date) {
      return new Date(d.registration_deadline) < new Date(d.start_date);
    }
    return true;
  },
  { message: 'registration_deadline must be before start_date', path: ['registration_deadline'] }
);

export type CreateEventDto = z.infer<typeof createEventSchema>;
export type UpdateEventDto = z.infer<typeof updateEventSchema>;
