import { docsSchema } from '@astrojs/starlight/schema';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

export const collections = {
  docs: defineCollection({
    loader: glob({ base: '../docs', pattern: '**/*.{md,mdx}' }),
    schema: docsSchema({
      extend: z.object({
        published: z.boolean().optional(),
        date: z.coerce.date().optional(),
        tags: z.array(z.string()).optional(),
        cover_image: z.string().optional(),
      }),
    }),
  }),
};
