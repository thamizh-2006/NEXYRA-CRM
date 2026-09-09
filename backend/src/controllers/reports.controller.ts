import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { subMonths, startOfMonth, endOfMonth, eachMonthOfInterval, format, parseISO } from 'date-fns';

const prisma = new PrismaClient();

export const getRevenueReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { from, to, assignedUserId } = req.query as Record<string, string>;
    const startDate = from ? parseISO(from) : subMonths(new Date(), 11);
    const endDate = to ? parseISO(to) : new Date();

    const months = eachMonthOfInterval({ start: startOfMonth(startDate), end: endOfMonth(endDate) });

    const data = await Promise.all(months.map(async (month) => {
      const start = startOfMonth(month);
      const end = endOfMonth(month);
      const where: Record<string, unknown> = { stage: 'WON', updatedAt: { gte: start, lte: end } };
      if (assignedUserId) where.assignedUserId = assignedUserId;

      const result = await prisma.deal.aggregate({ where, _sum: { value: true }, _count: { id: true } });
      return { month: format(month, 'MMM yyyy'), revenue: Number(result._sum.value || 0), deals: result._count.id };
    }));

    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getLeadConversionReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const startDate = from ? parseISO(from) : subMonths(new Date(), 5);
    const endDate = to ? parseISO(to) : new Date();

    const months = eachMonthOfInterval({ start: startOfMonth(startDate), end: endOfMonth(endDate) });

    const data = await Promise.all(months.map(async (month) => {
      const start = startOfMonth(month);
      const end = endOfMonth(month);
      const [total, converted] = await Promise.all([
        prisma.lead.count({ where: { createdAt: { gte: start, lte: end } } }),
        prisma.lead.count({ where: { createdAt: { gte: start, lte: end }, status: 'CONVERTED' } }),
      ]);
      return { month: format(month, 'MMM yyyy'), total, converted, rate: total > 0 ? Math.round((converted / total) * 100) : 0 };
    }));

    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getPipelineReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stages = await prisma.deal.groupBy({
      by: ['stage'], _count: { id: true }, _sum: { value: true },
    });
    const data = stages.map(s => ({ stage: s.stage, count: s._count.id, value: Number(s._sum.value || 0) }));
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getSalespersonReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      where: { isActive: true, role: { in: ['SALES_REP', 'MANAGER'] } },
      select: {
        id: true, name: true,
        assignedLeads: { select: { id: true, status: true } },
        assignedDeals: { select: { id: true, stage: true, value: true } },
      },
    });

    const data = users.map(u => ({
      name: u.name,
      totalLeads: u.assignedLeads.length,
      convertedLeads: u.assignedLeads.filter(l => l.status === 'CONVERTED').length,
      totalDeals: u.assignedDeals.length,
      wonDeals: u.assignedDeals.filter(d => d.stage === 'WON').length,
      lostDeals: u.assignedDeals.filter(d => d.stage === 'LOST').length,
      totalRevenue: u.assignedDeals.filter(d => d.stage === 'WON').reduce((sum, d) => sum + Number(d.value), 0),
      pipelineValue: u.assignedDeals.filter(d => !['WON', 'LOST'].includes(d.stage)).reduce((sum, d) => sum + Number(d.value), 0),
    }));

    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getCustomerGrowthReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const months = eachMonthOfInterval({ start: subMonths(new Date(), 11), end: new Date() });

    const data = await Promise.all(months.map(async (month) => {
      const start = startOfMonth(month);
      const end = endOfMonth(month);
      const count = await prisma.customer.count({ where: { createdAt: { gte: start, lte: end } } });
      return { month: format(month, 'MMM yyyy'), count };
    }));

    res.json({ success: true, data });
  } catch (error) { next(error); }
};

