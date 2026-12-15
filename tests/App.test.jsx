import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App.jsx';

describe('App Foundation Smoke Test', () => {
  it('renders WeJAG Technologies heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /WeJAG Technologies/i })).toBeInTheDocument();
  });
});
