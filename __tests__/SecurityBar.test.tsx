import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import SecurityBar from '@/components/SecurityBar';

describe('SecurityBar', () => {
  it('affiche le label', () => {
    render(<SecurityBar label="Key Entropy" initialValue={80} animate={false} />);
    expect(screen.getByText('Key Entropy')).toBeInTheDocument();
  });

  it('affiche la valeur initiale arrondie', () => {
    render(<SecurityBar label="Test" initialValue={87} animate={false} />);
    expect(screen.getByText('87%')).toBeInTheDocument();
  });

  it('affiche 20 segments', () => {
    const { container } = render(<SecurityBar label="T" initialValue={50} animate={false} />);
    // Les segments sont des div enfants du conteneur flex
    const wrapper = container.querySelector('.flex.gap-\\[3px\\]');
    expect(wrapper?.children.length).toBe(20);
  });

  it('calcule le bon nombre de segments remplis', () => {
    const { container } = render(<SecurityBar label="T" initialValue={50} animate={false} />);
    const filled = container.querySelectorAll('[data-filled="true"]');
    expect(filled.length).toBe(10);
  });

  it('valeur 0 → aucun segment rempli', () => {
    const { container } = render(<SecurityBar label="T" initialValue={0} animate={false} />);
    const filled = container.querySelectorAll('[data-filled="true"]');
    expect(filled.length).toBe(0);
  });

  it('valeur 100 → 20 segments remplis', () => {
    const { container } = render(<SecurityBar label="T" initialValue={100} animate={false} />);
    const filled = container.querySelectorAll('[data-filled="true"]');
    expect(filled.length).toBe(20);
  });
});
