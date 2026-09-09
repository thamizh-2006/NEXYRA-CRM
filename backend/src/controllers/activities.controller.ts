import { Response, NextFunction } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const getActivities = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = '1', limit = '20', customerId, leadId, dealId, type } = req.query as Record<string, string>;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where: Prisma.ActivityWhereInput = {};
    if (customerId) where.relatedCustomerId = customerId;
    if (leadId) where.relatedLeadId = leadId;
    if (dealId) where.relatedDealId = dealId;
    if (type) where.type = type as string;

    const [activities, total] = await Promise.all([
      prisma.activity.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
          relatedCustomer: { select: { id: true, name: true } },
          relatedLead: { select: { id: true, name: true } },
          relatedDeal: { select: { id: true, name: true } },
        },
      }),
      prisma.activity.count({ where }),
    ]);

    res.json({ success: true, data: activities, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { next(error); }
};

export const createActivity = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const activity = await prisma.activity.create({
      data: { ...req.body, userId: req.user!.id },
      include: { user: { select: { id: true, name: true } } },
    });
    res.status(201).json({ success: true, data: activity });
  } catch (error) { next(error); }
};

