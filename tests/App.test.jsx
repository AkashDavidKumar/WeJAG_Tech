import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App.jsx';

vi.mock('@/services/firebase/config', () => ({
  isFirebaseConfigured: false,
  app: null,
  auth: null,
  db: null,
  storage: null,
  functions: null,
}));

describe('App Public Homepage Smoke Test', () => {
  it('renders WeJAG Technologies hero headline and navigation', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /Building Resilient Digital Products for Modern Teams/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /Main navigation/i })).toBeInTheDocument();
  });
});
