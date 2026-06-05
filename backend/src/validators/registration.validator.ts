import { z } from 'zod';

export const createRegistrationSchema = z.object({
  event_id: z.number().int().positive(),
  first_name: z.string().min(1, 'First name is required').max(100),
  last_name: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Invalid email address').max(255),
  phone: z
    .string()
    .min(7, 'Phone number must be at least 7 characters')
    .max(30)
    .regex(/^[0-9\s\+\-\(\)]+$/, 'Phone number contains invalid characters'),
  company: z.string().max(200).optional(),
  notes: z.string().max(1000).optional(),
});

export type CreateRegistrationDto = z.infer<typeof createRegistrationSchema>;
