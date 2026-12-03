import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Login from './Login';

// Vitest helper that mocks static data instead of using the authcontext
vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }));

// Another vitest helper that mocks firebase sign in/google auth
vi.mock('@firebase-oss/ui-react', () => ({
  SignInAuthScreen: () => <p>Sign-in form</p>,
  GoogleSignInButton: () => null,
}));

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

test('Path 1: loading is true and returns null', () => {
  useAuth.mockReturnValue({ loading: true, user: null });
  const { container } = renderLogin();
  expect(container).toBeEmptyDOMElement();
});

test('Path 2: user is logged in and redirects to /dashboard', () => {
  useAuth.mockReturnValue({ loading: false, user: { email: 'test@crumbs.dev' } });
  renderLogin();
  expect(screen.getByText('Dashboard page')).toBeInTheDocument();
});

test('Path 3: logged out and returns the sign-in form', () => {
  useAuth.mockReturnValue({ loading: false, user: null });
  renderLogin();
  expect(screen.getByText('Sign-in form')).toBeInTheDocument();
});