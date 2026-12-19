import {createComponentImplementation} from '@a2ui/react';
import {CommonSchemas} from '@a2ui/web_core/v1_0';
import {z} from 'zod';

import {renderChildList} from '../child-list.tsx';

/**
 * One row of a `List`: leading visuals, a headline with its meta at the far end of the line,
 * supporting content beneath it, and trailing visuals.
 */
export const ListItemApi = {
  name: 'ListItem',
  schema: z
    .object({
      headline: CommonSchemas.ComponentId,
      supporting: CommonSchemas.ComponentId.optional(),
      meta: CommonSchemas.ComponentId.optional(),
      leading: CommonSchemas.ChildList.optional(),
      trailing: CommonSchemas.ChildList.optional(),
      selected: CommonSchemas.DynamicBoolean.optional(),
    })
    .strict(),
} as const;

export const ListItem = createComponentImplementation(ListItemApi, ({props, buildChild}) => (
  <div className="ms-list-item" data-selected={props.selected ? '' : undefined}>
    <div
      className="ms-list-row"
      data-leading={props.leading ? '' : undefined}
      data-trailing={props.trailing ? '' : undefined}
    >
      {props.leading ? (
        <span className="ms-list-leading">{renderChildList(props.leading, buildChild)}</span>
      ) : null}
      <span className="ms-list-headline">{buildChild(props.headline)}</span>
      {props.supporting ? (
        <span className="ms-list-supporting">{buildChild(props.supporting)}</span>
      ) : null}
      {props.meta ? <span className="ms-list-meta">{buildChild(props.meta)}</span> : null}
      {props.trailing ? (
        <span className="ms-list-trailing">{renderChildList(props.trailing, buildChild)}</span>
      ) : null}
    </div>
  </div>
));
