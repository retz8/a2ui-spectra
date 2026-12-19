import {Children} from 'react';
import {createComponentImplementation} from '@a2ui/react';
import {CommonSchemas} from '@a2ui/web_core/v1_0';
import {z} from 'zod';

import {renderChildList} from '../child-list.tsx';

/** A list of `ListItem` rows, optionally with a hairline between rows. */
export const ListApi = {
  name: 'List',
  schema: z
    .object({
      children: CommonSchemas.ChildList,
      dividers: z.boolean().optional(),
    })
    .strict(),
} as const;

/** Each child sits in an `<li>` of the list's own, the element its component renders in inside it. */
export const List = createComponentImplementation(ListApi, ({props, buildChild}) => (
  <ul className="ms-list" data-dividers={props.dividers ? '' : undefined}>
    {Children.map(renderChildList(props.children, buildChild), child => (
      <li>{child}</li>
    ))}
  </ul>
));
