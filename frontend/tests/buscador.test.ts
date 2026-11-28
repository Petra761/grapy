import assert from 'node:assert/strict';
import test from 'node:test';
import { buscarLotes } from '../src/features/lotes/buscador.ts';

test('busca lotes por codigo, productor o variedad sin mayusculas ni tildes', () => {
  const lotes = [
    {
      id: '1',
      codigo: 'L-2026-0001',
      productor: 'Mario Vargas',
      variedad: 'Tannat',
      pesoKg: 10,
      fechaRecepcion: '2026-11-28T00:00:00Z',
    },
  ];

  assert.equal(buscarLotes(lotes, 'mario').length, 1);
  assert.equal(buscarLotes(lotes, 'tAnnAT').length, 1);
  assert.equal(buscarLotes(lotes, 'l-2026-0001').length, 1);
  assert.equal(buscarLotes(lotes, 'malbec').length, 0);
});
