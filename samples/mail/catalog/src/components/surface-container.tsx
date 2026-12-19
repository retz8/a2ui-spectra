import type {ReactNode} from 'react';
import {createComponentImplementation} from '@a2ui/react';
import {CommonSchemas} from '@a2ui/web_core/v1_0';
import {z} from 'zod';

/**
 * A Material 3 surface holding one child: a surface-container tier, a corner shape, padding and
 * an elevation. The tiers step from `lowest`, the brightest in light mode, to `highest`.
 */
export const SurfaceContainerApi = {
  name: 'SurfaceContainer',
  schema: z
    .object({
      child: CommonSchemas.ComponentId,
      container: z.enum(['lowest', 'low', 'default', 'high', 'highest']).optional(),
      shape: z.enum(['none', 'small', 'medium', 'large', 'extraLarge']).optional(),
      padding: z.enum(['none', 'small', 'medium', 'large']).optional(),
      elevation: z.enum(['level0', 'level1', 'level2', 'level3']).optional(),
    })
    .strict(),
} as const;

type SurfaceContainerProps = z.infer<typeof SurfaceContainerApi.schema>;

function SurfaceContainerView({
  container = 'lowest',
  shape = 'large',
  padding = 'medium',
  elevation = 'level0',
  children,
}: Omit<SurfaceContainerProps, 'child'> & {children?: ReactNode}) {
  return (
    <div
      className="ms-surface"
      data-container={container}
      data-shape={shape}
      data-padding={padding}
      data-elevation={elevation}
    >
      {children}
    </div>
  );
}

export const SurfaceContainer = createComponentImplementation(
  SurfaceContainerApi,
  ({props, buildChild}) => (
    <SurfaceContainerView
      container={props.container}
      shape={props.shape}
      padding={props.padding}
      elevation={props.elevation}
    >
      {buildChild(props.child)}
    </SurfaceContainerView>
  ),
);
