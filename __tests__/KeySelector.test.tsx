import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import KeySelector from '@/components/KeySelector';

// scrollTo non implémenté dans jsdom
beforeAll(() => {
  Element.prototype.scrollTo = jest.fn();
});

describe('KeySelector', () => {
  it('affiche les 26 lettres', () => {
    render(<KeySelector selected="A" onChange={() => {}} />);
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(l => {
      expect(screen.getByText(l)).toBeInTheDocument();
    });
  });

  it('appelle onChange avec la bonne lettre au clic', () => {
    const onChange = jest.fn();
    render(<KeySelector selected="A" onChange={onChange} />);
    fireEvent.click(screen.getByText('M'));
    expect(onChange).toHaveBeenCalledWith('M');
  });

  it('affiche le numéro de la lettre active', () => {
    // A est sélectionné → affiche "01"
    render(<KeySelector selected="A" onChange={() => {}} />);
    expect(screen.getByText('01')).toBeInTheDocument();
  });

  it('change le numéro affiché selon la lettre active', () => {
    render(<KeySelector selected="Z" onChange={() => {}} />);
    expect(screen.getByText('26')).toBeInTheDocument();
  });

  it('onChange appelé pour chaque lettre cliquable', () => {
    const onChange = jest.fn();
    render(<KeySelector selected="A" onChange={onChange} />);
    ['B', 'C', 'Z'].forEach(l => {
      fireEvent.click(screen.getByText(l));
    });
    expect(onChange).toHaveBeenCalledTimes(3);
  });
});
