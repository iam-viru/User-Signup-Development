import type { Request, Response } from 'express';
import { MOCK_DID_NUMBERS } from '../mocks/didData';
import { reservationStore } from '../mocks/store';

const RESERVATION_DURATION_MS = 10 * 60 * 1000; // 10 minutes

export async function getAvailableDids(req: Request, res: Response): Promise<void> {
  const { region, type } = req.query as { region?: string; type?: string };

  let dids = MOCK_DID_NUMBERS.filter(d => {
    if (!d.available) return false;
    if (reservationStore.isDidReserved(d.id)) return false;
    return true;
  });

  if (region) {
    dids = dids.filter(d => d.region.toLowerCase().includes(region.toLowerCase()));
  }
  if (type) {
    dids = dids.filter(d => d.type === type);
  }

  res.json({ dids });
}

export async function reserveDid(req: Request, res: Response): Promise<void> {
  const { didId, email } = req.body as { didId: string; email: string };

  const did = MOCK_DID_NUMBERS.find(d => d.id === didId);
  if (!did) {
    res.status(404).json({ error: 'DID number not found.' });
    return;
  }

  if (reservationStore.isDidReserved(didId)) {
    res.status(409).json({ error: 'This number was just reserved by someone else. Please choose a different one.' });
    return;
  }

  const reservation = {
    reservationId: `res-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    didId,
    email: email.toLowerCase(),
    expiresAt: Date.now() + RESERVATION_DURATION_MS,
  };

  reservationStore.create(reservation);

  res.json({
    reservationId: reservation.reservationId,
    expiresAt: reservation.expiresAt,
  });
}

export async function releaseDid(req: Request, res: Response): Promise<void> {
  const { reservationId } = req.body as { reservationId: string };

  if (!reservationId) {
    res.status(422).json({ error: 'reservationId is required.' });
    return;
  }

  const released = reservationStore.release(reservationId);
  res.json({ released });
}
