import type { APIRoute, GetStaticPaths } from 'astro';
import { cards, type Card } from '../../og/cards';
import { draw } from '../../og/draw';

export const getStaticPaths = (async () =>
  [...await cards()].map(([path, card]) => ({ params: { path: path.slice(1) }, props: { card } }))
) satisfies GetStaticPaths;

export const GET: APIRoute<{ card: Card }> = async ({ props }) =>
  new Response(new Uint8Array(await draw(props.card)), { headers: { 'Content-Type': 'image/png' } });
