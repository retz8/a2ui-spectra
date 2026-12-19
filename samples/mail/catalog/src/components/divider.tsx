import {createComponentImplementation} from '@a2ui/react';
import {z} from 'zod';

/** A hairline between sections: full width, inset at the start, or inset on both sides. */
export const DividerApi = {
  name: 'Divider',
  schema: z
    .object({
      inset: z.enum(['none', 'start', 'middle']).optional(),
    })
    .strict(),
} as const;

export const Divider = createComponentImplementation(DividerApi, ({props}) => (
  <hr className="ms-divider" data-inset={props.inset ?? 'none'} />
));
