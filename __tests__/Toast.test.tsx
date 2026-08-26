import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { ToastProvider, useToast } from '@/components/Toast';

function TriggerButton({ message, type }: { message: string; type?: 'success' | 'error' | 'info' }) {
  const { showToast } = useToast();
  return <button onClick={() => showToast(message, type)}>show</button>;
}

function setup(message: string, type?: 'success' | 'error' | 'info') {
  render(
    <ToastProvider>
      <TriggerButton message={message} type={type} />
    </ToastProvider>
  );
}

describe('Toast', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('affiche le message après showToast', () => {
    setup('Copié !', 'success');
    act(() => { screen.getByText('show').click(); });
    expect(screen.getByText('Copié !')).toBeInTheDocument();
  });

  it('disparaît après 2500ms', () => {
    setup('Copié !', 'success');
    act(() => { screen.getByText('show').click(); });
    expect(screen.getByText('Copié !')).toBeInTheDocument();
    act(() => { jest.advanceTimersByTime(2600); });
    expect(screen.queryByText('Copié !')).toBeNull();
  });

  it('affiche plusieurs toasts simultanément', () => {
    setup('First', 'info');
    act(() => { screen.getByText('show').click(); });
    act(() => { screen.getByText('show').click(); });
    expect(screen.getAllByText('First')).toHaveLength(2);
  });

  it('icône correcte pour type success', () => {
    setup('OK', 'success');
    act(() => { screen.getByText('show').click(); });
    expect(screen.getByRole('img', { name: 'Succès' })).toBeInTheDocument();
  });

  it('icône correcte pour type error', () => {
    setup('Erreur', 'error');
    act(() => { screen.getByText('show').click(); });
    expect(screen.getByRole('img', { name: 'Erreur' })).toBeInTheDocument();
  });

  it('type info par défaut', () => {
    setup('Info msg');
    act(() => { screen.getByText('show').click(); });
    expect(screen.getByText('Info msg')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Information' })).toBeInTheDocument();
  });
});
