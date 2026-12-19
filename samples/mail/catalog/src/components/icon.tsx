import {createComponentImplementation} from '@a2ui/react';
import {z} from 'zod';

import {Glyph} from '../glyph.tsx';
import {ICON_NAMES, type IconName} from '../icons.generated.ts';

/** A system glyph from the catalog's set: outlined or filled, in a size and a colour role. */
export const IconApi = {
  name: 'Icon',
  schema: z
    .object({
      name: z.enum(ICON_NAMES as [IconName, ...IconName[]]),
      filled: z.boolean().optional(),
      size: z.enum(['small', 'medium', 'large']).optional(),
      color: z.enum(['onSurface', 'onSurfaceVariant', 'primary', 'error', 'inherit']).optional(),
    })
    .strict(),
} as const;

export const Icon = createComponentImplementation(IconApi, ({props}) => (
  <span
    className="ms-icon"
    data-size={props.size ?? 'large'}
    data-color={props.color ?? 'onSurfaceVariant'}
  >
    <Glyph name={props.name} filled={props.filled} />
  </span>
));
