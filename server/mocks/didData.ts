export interface MockDidNumber {
  id: string;
  number: string;
  region: string;
  type: 'local' | 'toll-free' | 'mobile';
  monthlyRate: number;
  available: boolean;
}

export const MOCK_DID_NUMBERS: MockDidNumber[] = [
  { id: 'did-001', number: '+1-212-555-0100', region: 'New York, NY', type: 'local', monthlyRate: 4.99, available: true },
  { id: 'did-002', number: '+1-212-555-0101', region: 'New York, NY', type: 'local', monthlyRate: 4.99, available: true },
  { id: 'did-003', number: '+1-310-555-0200', region: 'Los Angeles, CA', type: 'local', monthlyRate: 4.99, available: true },
  { id: 'did-004', number: '+1-312-555-0300', region: 'Chicago, IL', type: 'local', monthlyRate: 4.99, available: true },
  { id: 'did-005', number: '+1-713-555-0400', region: 'Houston, TX', type: 'local', monthlyRate: 4.99, available: true },
  { id: 'did-006', number: '+1-602-555-0500', region: 'Phoenix, AZ', type: 'local', monthlyRate: 4.99, available: true },
  { id: 'did-007', number: '+1-215-555-0600', region: 'Philadelphia, PA', type: 'local', monthlyRate: 4.99, available: true },
  { id: 'did-008', number: '+1-210-555-0700', region: 'San Antonio, TX', type: 'local', monthlyRate: 4.99, available: true },
  { id: 'did-009', number: '+1-800-555-0101', region: 'Nationwide', type: 'toll-free', monthlyRate: 9.99, available: true },
  { id: 'did-010', number: '+1-888-555-0102', region: 'Nationwide', type: 'toll-free', monthlyRate: 9.99, available: true },
  { id: 'did-011', number: '+1-877-555-0103', region: 'Nationwide', type: 'toll-free', monthlyRate: 9.99, available: true },
  { id: 'did-012', number: '+1-415-555-0800', region: 'San Francisco, CA', type: 'mobile', monthlyRate: 6.99, available: true },
  { id: 'did-013', number: '+1-206-555-0900', region: 'Seattle, WA', type: 'mobile', monthlyRate: 6.99, available: true },
  { id: 'did-014', number: '+1-404-555-1000', region: 'Atlanta, GA', type: 'mobile', monthlyRate: 6.99, available: true },
  { id: 'did-015', number: '+1-617-555-1100', region: 'Boston, MA', type: 'local', monthlyRate: 4.99, available: true },
];
