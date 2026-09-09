import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const getNotes = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { customerId, leadId, dealId } = req.query as Record<string, string>;
    const where: Record<string, string> = {};
    if (customerId) where.customerId = customerId;
    if (leadId) where.leadId = leadId;
    if (dealId) where.dealId = dealId;

    const notes = await prisma.note.findMany({
      where, orderBy: { createdAt: 'desc' },
      include: { author: { select: { id: true, name: true, avatar: true } } },
    });
    res.json({ success: true, data: notes });
  } catch (error) { next(error); }
};

export const createNote = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const note = await prisma.note.create({
      data: { ...req.body, authorId: req.user!.id },
      include: { author: { select: { id: true, name: true, avatar: true } } },
    });
    res.status(201).json({ success: true, data: note });
  } catch (error) { next(error); }
};

export const updateNote = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const note = await prisma.note.findUnique({ where: { id: req.params.id } });
    if (!note) { res.status(404).json({ success: false, message: 'Note not found' }); return; }
    if (note.authorId !== req.user!.id && req.user!.role === 'SALES_REP') {
      res.status(403).json({ success: false, message: 'Not authorized' }); return;
    }
    const updated = await prisma.note.update({
      where: { id: req.params.id }, data: { content: req.body.content },
      include: { author: { select: { id: true, name: true, avatar: true } } },
    });
    res.json({ success: true, data: updated });
  } catch (error) { next(error); }
};

export const deleteNote = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const note = await prisma.note.findUnique({ where: { id: req.params.id } });
    if (!note) { res.status(404).json({ success: false, message: 'Note not found' }); return; }
    if (note.authorId !== req.user!.id && req.user!.role === 'SALES_REP') {
      res.status(403).json({ success: false, message: 'Not authorized' }); return;
    }
    await prisma.note.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Note deleted' });
  } catch (error) { next(error); }
};

