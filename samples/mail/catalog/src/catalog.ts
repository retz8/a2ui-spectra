/**
 * The mail sample's catalog in React: its ten components and the basic catalog's functions, as
 * `@a2ui/web_core` implements them, under the id its definition, `catalog/catalog.json`, carries.
 */
import type {ReactCatalogComponent} from '@a2ui/react';
import {BASIC_FUNCTIONS} from '@a2ui/web_core/catalogs/basic/v1';
import {Catalog} from '@a2ui/web_core/v1_0';

import {Avatar} from './components/avatar.tsx';
import {Card} from './components/card.tsx';
import {Divider} from './components/divider.tsx';
import {Icon} from './components/icon.tsx';
import {List} from './components/list.tsx';
import {ListItem} from './components/list-item.tsx';
import {Stack} from './components/stack.tsx';
import {SurfaceContainer} from './components/surface-container.tsx';
import {Tag} from './components/tag.tsx';
import {Text} from './components/text.tsx';

export const CATALOG_ID =
  'https://github.com/retz8/a2ui-spectra/blob/main/samples/mail/catalog/catalog.json';

export const CATALOG = new Catalog<ReactCatalogComponent>(
  CATALOG_ID,
  '1.0',
  [SurfaceContainer, Card, Stack, Divider, Text, Icon, Tag, Avatar, List, ListItem],
  BASIC_FUNCTIONS,
);
