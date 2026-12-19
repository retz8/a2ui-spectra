import {createComponentImplementation} from '@a2ui/react';
import {CommonSchemas} from '@a2ui/web_core/v1_0';
import {z} from 'zod';

/** A Material 3 card holding one child: elevated, filled or outlined, with the card's padding. */
export const CardApi = {
  name: 'Card',
  schema: z
    .object({
      child: CommonSchemas.ComponentId,
      variant: z.enum(['elevated', 'filled', 'outlined']).optional(),
    })
    .strict(),
} as const;

export const Card = createComponentImplementation(CardApi, ({props, buildChild}) => (
  <div className="ms-card" data-variant={props.variant ?? 'outlined'}>
    {buildChild(props.child)}
  </div>
));
