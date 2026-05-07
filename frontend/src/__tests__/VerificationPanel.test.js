import { render, screen } from '@testing-library/react';
import VerificationPanel from '../components/VerificationPanel';


test('renders verification panel headings', () => {
  render(<VerificationPanel />);
  expect(screen.getByText(/Log Verification/i)).toBeInTheDocument();
  expect(screen.getByText(/Verify All Logs/i)).toBeInTheDocument();
  expect(screen.getByText(/Verify Entry/i)).toBeInTheDocument();
});
