import {createComponentImplementation} from '@a2ui/react';
import {CommonSchemas} from '@a2ui/web_core/v1_0';
import {z} from 'zod';

import {renderChildList} from '../child-list.tsx';

/** Lays its children out in a column or a row: the gap between them, alignment, wrapping, padding. */
export const StackApi = {
  name: 'Stack',
  schema: z
    .object({
      children: CommonSchemas.ChildList,
      direction: z.enum(['vertical', 'horizontal']).optional(),
      gap: z.enum(['none', 'xs', 'sm', 'md', 'lg', 'xl']).optional(),
      align: z.enum(['stretch', 'start', 'center', 'end', 'baseline']).optional(),
      justify: z.enum(['start', 'center', 'end', 'spaceBetween']).optional(),
      wrap: z.boolean().optional(),
      padding: z.enum(['none', 'sm', 'md', 'lg']).optional(),
    })
    .strict(),
} as const;

export const Stack = createComponentImplementation(StackApi, ({props, buildChild}) => {
  const direction = props.direction ?? 'vertical';
  return (
    <div
      className="ms-stack"
      data-direction={direction}
      data-gap={props.gap ?? 'sm'}
      data-align={props.align ?? (direction === 'horizontal' ? 'center' : 'stretch')}
      data-justify={props.justify ?? 'start'}
      data-wrap={props.wrap ? '' : undefined}
      data-padding={props.padding ?? 'none'}
    >
      {renderChildList(props.children, buildChild)}
    </div>
  );
});
