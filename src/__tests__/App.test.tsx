import '@testing-library/jest-dom';

import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import App from '../App';

// Mock Firebase
vi.mock('../services/firebase', () => ({
  auth: {},
  db: {}
}));

// Mock Firebase services
vi.mock('../services/auth', () => ({
  authService: {
    onAuthStateChanged: vi.fn((callback) => {
      // Simulate auth state change with no user
      setTimeout(() => callback(null), 0);
      return () => {}; // Unsubscribe function
    }),
    getCurrentUser: vi.fn(() => null)
  }
}));

describe('App', () => {
  it('renders the food log application', async () => {
    render(<App />);

    // Wait for loading to complete and check for Food Timeline elements
    await waitFor(() => {
      expect(screen.getByText('Food Timeline')).toBeInTheDocument(); // Main header
    });

    // Check if the sign in button is present when not authenticated
    expect(screen.getByText('Sign In')).toBeInTheDocument();
  });

  it('shows loading state initially', () => {
    render(<App />);

    // Initially should show loading state
    expect(screen.getByText('Loading your food log...')).toBeInTheDocument();
  });
});