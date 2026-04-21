import { z } from 'zod';

const skillLevels = ['casual', 'competitive', 'open'] as const;
const costSplitTypes = ['50_50', 'loser_pays', 'host_pays', 'challenger_pays'] as const;

/**
 * Match creation form validation schema.
 */
export const createMatchSchema = z.object({
  ground_id: z
    .string()
    .min(1, 'Please select a ground'),
  match_date: z
    .string()
    .min(1, 'Match date is required')
    .refine(
      (dateStr) => new Date(dateStr) > new Date(),
      'Match date must be in the future',
    ),
  match_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Enter a valid time in HH:MM format'),
  skill_level: z.enum(skillLevels, {
    message: 'Select a skill level',
  }),
  cost_split_type: z.enum(costSplitTypes, {
    message: 'Select a cost split type',
  }),
  total_cost: z
    .number()
    .positive('Cost must be a positive number'),
  notes: z
    .string()
    .max(200, 'Notes must be 200 characters or less')
    .optional()
    .or(z.literal('')),
});

export type CreateMatchFormData = z.infer<typeof createMatchSchema>;
