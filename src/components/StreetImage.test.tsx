import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createDefaultStreet } from '@/defaultStreet';
import { StreetImage } from './StreetImage';

vi.mock('@/streetmix/StreetImage', () => ({
  StreetImage: ({ label }: { label: string }) => (
    <div role="img" aria-label={label} />
  ),
}));

describe('StreetImage', () => {
  it('renders the street with the caller label', async () => {
    render(<StreetImage street={createDefaultStreet()} label="Existing" />);
    expect(await screen.findByRole('img', { name: 'Existing' })).toBeTruthy();
  });
});
