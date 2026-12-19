/**
 * The mail sample's preview page: the mail catalog drawn through Spectra's React preview adapter,
 * inside the catalog's Provider, as a host drawing it wraps its surfaces.
 */
import {SpectraPreview} from 'a2ui-spectra-preview-react';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';

import {CATALOG} from '../catalog/src/catalog.ts';
import {Provider} from '../catalog/src/provider.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider>
      <SpectraPreview catalogs={[CATALOG]} />
    </Provider>
  </StrictMode>,
);
