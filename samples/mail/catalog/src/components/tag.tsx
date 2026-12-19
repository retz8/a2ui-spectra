import {createComponentImplementation} from '@a2ui/react';
import {CommonSchemas} from '@a2ui/web_core/v1_0';
import {z} from 'zod';

/** A label's name in a small tinted tag, set beside what it labels. Not interactive. */
export const TagApi = {
  name: 'Tag',
  schema: z
    .object({
      text: CommonSchemas.DynamicString,
      tone: z.enum(['neutral', 'primary', 'error']).optional(),
    })
    .strict(),
} as const;

export const Tag = createComponentImplementation(TagApi, ({props}) => (
  <span className="ms-tag" data-tone={props.tone ?? 'neutral'}>
    {props.text ?? ''}
  </span>
));
