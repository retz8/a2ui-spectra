import {createComponentImplementation} from '@a2ui/react';
import {CommonSchemas} from '@a2ui/web_core/v1_0';
import {z} from 'zod';

/** A person's initial in a filled circle: the first letter of their name or address. */
export const AvatarApi = {
  name: 'Avatar',
  schema: z
    .object({
      name: CommonSchemas.DynamicString,
      size: z.enum(['small', 'medium', 'large']).optional(),
    })
    .strict(),
} as const;

/** The first letter or digit of the name, upper-cased; an address counts from its local part. */
function initialOf(name: string): string {
  const match = name.match(/[\p{L}\p{N}]/u);
  return match ? match[0].toLocaleUpperCase() : '?';
}

export const Avatar = createComponentImplementation(AvatarApi, ({props}) => {
  const name = props.name ?? '';
  return (
    <span className="ms-avatar" data-size={props.size ?? 'large'} role="img" aria-label={name}>
      {initialOf(name)}
    </span>
  );
});
