import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Register from './Register';

// Vitest helper that mocks static data instead of using the authcontext
vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }));

// Another vitest helper that mocks firebase sign in/google auth
vi.mock('../components/ui/SignUpScreen', () => ({ default: () => <p>Sign-up form</p> }));
vi.mock('@firebase-oss/ui-react', () => ({ GoogleSignInButton: () => null }));

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

test('Path 1: loading is true and returns null', () => {
  useAuth.mockReturnValue({ loading: true, user: null });
  const { container } = renderRegister();
  expect(container).toBeEmptyDOMElement();
});

test('Path 2: user is logged in and redirects to /dashboard', () => {
  useAuth.mockReturnValue({ loading: false, user: { email: 'test@crumbs.dev' } });
  renderRegister();
  expect(screen.getByText('Dashboard page')).toBeInTheDocument();
});

test('Path 3: logged out and returns the sign-up form', () => {
  useAuth.mockReturnValue({ loading: false, user: null });
  renderRegister();
  expect(screen.getByText('Sign-up form')).toBeInTheDocument();
});