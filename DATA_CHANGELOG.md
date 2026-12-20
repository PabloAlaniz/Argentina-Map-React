# Changelog de límites / Boundary data changelog

Qué cambió en la geometría entre versiones de los datos. La versión de cada
build está en `DATA_VERSION` (`argentina-map-react/geo`):
`<fecha de descarga>+<digest de data/source/>`. Si dos builds tienen la misma
`DATA_VERSION`, dibujan los mismos límites.

What changed in the geometry between data versions. Each build's version is
`DATA_VERSION` (`argentina-map-react/geo`): `<download date>+<digest of data/source/>`. Two builds with the
same `DATA_VERSION` draw the same boundaries.

Al actualizar los datos (`npm run data:fetch` + `npm run generate`), agregá una
entrada arriba con la nueva versión y qué límites cambiaron (provincia,
departamento o barrio, y la fuente).

## 2026-12-19+e156671d

Primera versión publicada de los datos. / First published data version.

- Provincias (24) y departamentos (528): IGN, capas `provincia` y
  `departamento`, simplificadas (ver `scripts/fetch-data.mjs`). / Provinces
  and departments: IGN, simplified.
- Barrios de la Ciudad de Buenos Aires (48): GCBA. / Barrios of the City: GCBA.
- Mapa nacional: sector continental americano e Islas Malvinas. Mapa
  bicontinental (Ley 26.651): todo el territorio, con las Islas Malvinas,
  Georgias del Sur y Sandwich del Sur y la Antártida Argentina. / National
  map: continental American sector and the Islas Malvinas. Bicontinental map:
  the whole territory, including the Islas Malvinas, Georgias del Sur,
  Sandwich del Sur and the Antártida Argentina.
