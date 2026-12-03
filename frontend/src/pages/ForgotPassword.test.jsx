import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { FirebaseUIProvider } from '@firebase-oss/ui-react';
import {
  createUserWithEmailAndPassword, signOut,
  confirmPasswordReset, signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth, ui } from '../lib/firebase';
import { clearUsers, getOobCodes } from '../test/emulator';
import ForgotPassword from './ForgotPassword';

beforeEach(async () => {
  await clearUsers();
  await createUserWithEmailAndPassword(auth, 'test@crumbs.dev', 'password123');
  await signOut(auth);
});

test('sends a reset email and the reset link actually works', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <FirebaseUIProvider ui={ui}><ForgotPassword /></FirebaseUIProvider>
    </MemoryRouter>
  );

  await user.type(await screen.findByLabelText(/email/i), 'test@crumbs.dev');
  await user.click(screen.getByRole('button', { name: /reset|send/i }));

  // The emulator records the "email" instead of sending it
  let reset;
  await waitFor(async () => {
    const codes = await getOobCodes();
    reset = codes.find(c => c.email === 'test@crumbs.dev' && c.requestType === 'PASSWORD_RESET');
    expect(reset).toBeDefined();
  });

  // Do what clicking the email link would do, then log in with the new password
  await confirmPasswordReset(auth, reset.oobCode, 'newPassword456');
  const cred = await signInWithEmailAndPassword(auth, 'test@crumbs.dev', 'newPassword456');
  expect(cred.user.email).toBe('test@crumbs.dev');
});