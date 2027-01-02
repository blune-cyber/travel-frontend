import { z } from 'zod';

export const styles = ['Coastal', 'Culture', 'Nature', 'Adventure'] as const;
const id = z.string().regex(/^[a-z0-9-]+$/);
const amount = z.number().int().nonnegative().max(1_000_000);
const image = z.object({ src: z.string(), alt: z.string() });
export const destination = z.object({
  id,
  name: z.string(),
  country: z.string(),
  style: z.enum(styles),
  days: z.number().int().positive(),
  dailyRate: amount,
  season: z.string(),
  story: z.string(),
  images: z.tuple([image, image, image]),
});
export const travelPackage = z.object({
  id,
  destinationId: id,
  title: z.string(),
  price: amount,
  inclusions: z.array(z.string()),
});
export const itinerary = z.object({ destinationId: id, activities: z.array(z.string()).min(1) });
export const favorite = z.object({ kind: z.enum(['destination', 'package']), id });
export const paces = ['Relaxed', 'Balanced', 'Active'] as const;
const travelers = z.number().int().min(1).max(12);
export const trip = z.object({
  id,
  stops: z.array(id).min(1),
  start: z.iso.date(),
  people: travelers,
  budget: amount.positive(),
  pace: z.enum(paces),
  days: z
    .array(
      z.object({ destinationId: id, activity: z.string().trim().min(1).max(200), cost: amount }),
    )
    .min(1)
    .max(30),
});
export const previewRequest = z.object({ packageId: id, start: z.iso.date(), people: travelers });
export const previewResponse = z.object({ simulated: z.literal(true), total: amount });
export const apiError = z.object({ code: z.string(), message: z.string() });
export type Destination = z.infer<typeof destination>;
export type TravelPackage = z.infer<typeof travelPackage>;
export type Itinerary = z.infer<typeof itinerary>;
export type Favorite = z.infer<typeof favorite>;
export type Trip = z.infer<typeof trip>;
export type PreviewRequest = z.infer<typeof previewRequest>;
