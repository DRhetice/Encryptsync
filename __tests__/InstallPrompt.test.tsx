import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import InstallPrompt from '@/components/InstallPrompt';

// Mock matchMedia
beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      addListener: jest.fn(),
      removeListener: jest.fn(),
    })),
  });
  sessionStorage.clear();
});

describe('InstallPrompt', () => {
  it('ne s\'affiche pas immédiatement (délai 2-3s)', () => {
    jest.useFakeTimers();
    render(<InstallPrompt />);
    expect(screen.queryByTestId('install-prompt')).toBeNull();
    jest.useRealTimers();
  });

  it('apparaît après beforeinstallprompt + délai 2s', async () => {
    jest.useFakeTimers();
    render(<InstallPrompt />);

    // Déclenche l'événement beforeinstallprompt
    const mockPrompt = {
      prompt: jest.fn().mockResolvedValue(undefined),
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
      preventDefault: jest.fn(),
    };
    const event = Object.assign(new Event('beforeinstallprompt'), mockPrompt);

    act(() => { window.dispatchEvent(event); });
    act(() => { jest.advanceTimersByTime(2100); });

    expect(screen.getByTestId('install-prompt')).toBeInTheDocument();
    jest.useRealTimers();
  });

  it('bouton "Plus tard" ferme le prompt et marque sessionStorage', async () => {
    jest.useFakeTimers();
    render(<InstallPrompt />);

    const mockPrompt = {
      prompt: jest.fn().mockResolvedValue(undefined),
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
      preventDefault: jest.fn(),
    };
    act(() => { window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), mockPrompt)); });
    act(() => { jest.advanceTimersByTime(2100); });

    const btn = screen.getByText('Plus tard');
    act(() => { fireEvent.click(btn); });

    expect(screen.queryByTestId('install-prompt')).toBeNull();
    expect(sessionStorage.getItem('pwa-dismissed')).toBe('1');
    jest.useRealTimers();
  });

  it('ne s\'affiche pas si déjà dismissed dans sessionStorage', () => {
    jest.useFakeTimers();
    sessionStorage.setItem('pwa-dismissed', '1');
    render(<InstallPrompt />);
    act(() => { jest.advanceTimersByTime(3000); });
    expect(screen.queryByTestId('install-prompt')).toBeNull();
    jest.useRealTimers();
  });

  it('ne s\'affiche pas en mode standalone (déjà installée)', () => {
    jest.useFakeTimers();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(() => ({ matches: true, addListener: jest.fn(), removeListener: jest.fn() })),
    });
    render(<InstallPrompt />);
    act(() => { jest.advanceTimersByTime(3000); });
    expect(screen.queryByTestId('install-prompt')).toBeNull();
    jest.useRealTimers();
  });
});
