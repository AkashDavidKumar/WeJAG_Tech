import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App.jsx';

describe('App Public Homepage Smoke Test', () => {
  it('renders WeJAG Technologies hero headline and navigation', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /Building Resilient Digital Products for Modern Teams/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /Main navigation/i })).toBeInTheDocument();
  });
});
