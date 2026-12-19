import {createElement, type CSSProperties} from 'react';
import {createComponentImplementation} from '@a2ui/react';
import {CommonSchemas} from '@a2ui/web_core/v1_0';
import {z} from 'zod';

const TYPE_ROLES = [
  'displaySmall',
  'headlineLarge',
  'headlineMedium',
  'headlineSmall',
  'titleLarge',
  'titleMedium',
  'titleSmall',
  'bodyLarge',
  'bodyMedium',
  'bodySmall',
  'labelLarge',
  'labelMedium',
  'labelSmall',
] as const;

type TypeRole = (typeof TYPE_ROLES)[number];

/**
 * A run of text in one of Material 3's type roles, from `displaySmall` down to `labelSmall`, with
 * an optional weight, a colour role, and a clamp to a number of lines.
 */
export const TextApi = {
  name: 'Text',
  schema: z
    .object({
      text: CommonSchemas.DynamicString,
      variant: z.enum(TYPE_ROLES).optional(),
      weight: z.enum(['regular', 'medium', 'bold']).optional(),
      color: z.enum(['onSurface', 'onSurfaceVariant', 'primary', 'error', 'inherit']).optional(),
      maxLines: z.number().int().min(1).optional(),
    })
    .strict(),
} as const;

/** Display and headline roles title a surface; title roles head its sections. */
function elementOf(variant: TypeRole): 'h2' | 'h3' | 'span' {
  if (variant.startsWith('display') || variant.startsWith('headline') || variant === 'titleLarge')
    return 'h2';
  if (variant.startsWith('title')) return 'h3';
  return 'span';
}

export const Text = createComponentImplementation(TextApi, ({props}) => {
  const text = props.text ?? '';
  const variant = props.variant ?? 'bodyMedium';
  const maxLines = props.maxLines;
  return createElement(
    elementOf(variant),
    {
      className: 'ms-text',
      'data-variant': variant,
      'data-weight': props.weight,
      'data-color': props.color ?? 'onSurface',
      'data-clamp': maxLines ? '' : undefined,
      style: maxLines ? ({'--ms-text-lines': maxLines} as CSSProperties) : undefined,
      title: maxLines ? text : undefined,
    },
    text,
  );
});
