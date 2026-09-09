import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const getContacts = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = '1', limit = '20', search, customerId } = req.query as Record<string, string>;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where: Record<string, unknown> = {};
    if (customerId) where.customerId = customerId;
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: { customer: { select: { id: true, name: true, company: true } } },
      }),
      prisma.contact.count({ where }),
    ]);

    res.json({ success: true, data: contacts, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    next(error);
  }
};

export const getContact = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const contact = await prisma.contact.findUnique({
      where: { id: req.params.id },
      include: { customer: { select: { id: true, name: true, company: true } } },
    });
    if (!contact) { res.status(404).json({ success: false, message: 'Contact not found' }); return; }
    res.json({ success: true, data: contact });
  } catch (error) { next(error); }
};

export const createContact = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const contact = await prisma.contact.create({
      data: req.body,
      include: { customer: { select: { id: true, name: true, company: true } } },
    });
    res.status(201).json({ success: true, data: contact });
  } catch (error) { next(error); }
};

export const updateContact = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const contact = await prisma.contact.update({
      where: { id: req.params.id },
      data: req.body,
      include: { customer: { select: { id: true, name: true, company: true } } },
    });
    res.json({ success: true, data: contact });
  } catch (error) { next(error); }
};

export const deleteContact = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.contact.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Contact deleted' });
  } catch (error) { next(error); }
};

