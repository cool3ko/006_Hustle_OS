import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => localStorage.clear());

test('shows the login screen when signed out', () => {
  render(<App />);
  expect(screen.getByPlaceholderText('your_username')).toBeInTheDocument();
  expect(screen.getAllByText(/login/i).length).toBeGreaterThan(0);
});
