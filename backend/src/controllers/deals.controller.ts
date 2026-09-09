import { Response, NextFunction } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const getDeals = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = '1', limit = '50', sortBy = 'createdAt', sortOrder = 'desc', search, stage, assignedUserId, customerId } = req.query as Record<string, string>;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where: Prisma.DealWhereInput = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { customer: { name: { contains: search } } },
      ];
    }
    if (stage) where.stage = stage as string;
    if (assignedUserId) where.assignedUserId = assignedUserId;
    if (customerId) where.customerId = customerId;

    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { [sortBy]: sortOrder },
        include: {
          customer: { select: { id: true, name: true, company: true } },
          assignedUser: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.deal.count({ where }),
    ]);

    res.json({
      success: true, data: deals,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

export const getDeal = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const deal = await prisma.deal.findUnique({
      where: { id: req.params.id },
      include: {
        customer: { select: { id: true, name: true, company: true, email: true } },
        assignedUser: { select: { id: true, name: true, email: true } },
        tasks: { include: { assignedUser: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } },
        notes: { include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } },
        activities: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' }, take: 30 },
      },
    });

    if (!deal) {
      res.status(404).json({ success: false, message: 'Deal not found' });
      return;
    }
    res.json({ success: true, data: deal });
  } catch (error) {
    next(error);
  }
};

export const createDeal = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const deal = await prisma.deal.create({
      data: req.body,
      include: {
        customer: { select: { id: true, name: true, company: true } },
        assignedUser: { select: { id: true, name: true, email: true } },
      },
    });

    if (deal.assignedUserId && deal.assignedUserId !== req.user!.id) {
      await prisma.notification.create({
        data: {
          userId: deal.assignedUserId,
          title: 'New Deal Assigned',
          message: `You have been assigned deal: ${deal.name}`,
          type: 'DEAL_ASSIGNED',
          link: `/deals/${deal.id}`,
        },
      });
    }

    await prisma.activity.create({
      data: {
        type: 'NOTE',
        title: 'Deal created',
        description: `Deal ${deal.name} was created`,
        userId: req.user!.id,
        relatedDealId: deal.id,
        relatedCustomerId: deal.customerId ?? undefined,
      },
    });

    res.status(201).json({ success: true, data: deal });
  } catch (error) {
    next(error);
  }
};

export const updateDeal = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existing = await prisma.deal.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Deal not found' });
      return;
    }

    const deal = await prisma.deal.update({
      where: { id: req.params.id },
      data: req.body,
      include: {
        customer: { select: { id: true, name: true, company: true } },
        assignedUser: { select: { id: true, name: true, email: true } },
      },
    });

    if (req.body.stage && req.body.stage !== existing.stage) {
      await prisma.activity.create({
        data: {
          type: 'STATUS_CHANGE',
          title: 'Deal stage changed',
          description: `Stage changed from ${existing.stage} to ${req.body.stage}`,
          userId: req.user!.id,
          relatedDealId: deal.id,
          relatedCustomerId: deal.customerId ?? undefined,
        },
      });

      if (deal.assignedUserId) {
        await prisma.notification.create({
          data: {
            userId: deal.assignedUserId,
            title: 'Deal Stage Changed',
            message: `Deal "${deal.name}" moved to ${req.body.stage}`,
            type: 'DEAL_STAGE_CHANGED',
            link: `/deals/${deal.id}`,
          },
        });
      }
    }

    res.json({ success: true, data: deal });
  } catch (error) {
    next(error);
  }
};

export const deleteDeal = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.deal.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Deal deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getPipelineStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await prisma.deal.groupBy({
      by: ['stage'],
      _count: { id: true },
      _sum: { value: true },
    });

    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

