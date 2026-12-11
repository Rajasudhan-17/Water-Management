import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

describe('Responsive Navigation Shell', () => {
  it('opens and closes mobile navigation drawer via hamburger button', () => {
    render(<App />);

    const menuButton = screen.getByLabelText(/Toggle mobile menu/i);
    expect(menuButton).toBeInTheDocument();

    fireEvent.click(menuButton);

    const closeButton = screen.getByLabelText(/Close navigation menu/i);
    expect(closeButton).toBeInTheDocument();

    fireEvent.click(closeButton);
    expect(screen.queryByLabelText(/Close navigation menu/i)).not.toBeInTheDocument();
  });

  it('navigates to another page when clicked', async () => {
    render(<App />);

    const settingsLink = screen.getAllByRole('link', { name: /Settings/i })[0];
    fireEvent.click(settingsLink);

    expect(
      await screen.findByText(/System Configuration/i)
    ).toBeInTheDocument();
  });
});
