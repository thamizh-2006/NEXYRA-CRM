import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { subMonths, startOfMonth, endOfMonth, eachMonthOfInterval, format } from 'date-fns';

const prisma = new PrismaClient();

export const getDashboardStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const now = new Date();
    const thisMonthStart = startOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    const [
      totalCustomers, newCustomersThisMonth, newCustomersLastMonth,
      totalLeads, newLeadsThisMonth,
      activeDeals, wonDeals, lostDeals,
      totalPipelineValue, wonDealsThisMonth,
      totalContacts, pendingTasks, overdueTasks,
      recentActivities, upcomingTasks, recentLeads, recentDeals,
    ] = await Promise.all([
      prisma.customer.count(),
      prisma.customer.count({ where: { createdAt: { gte: thisMonthStart } } }),
      prisma.customer.count({ where: { createdAt: { gte: lastMonthStart, lte: lastMonthEnd } } }),

      prisma.lead.count(),
      prisma.lead.count({ where: { createdAt: { gte: thisMonthStart } } }),

      prisma.deal.count({ where: { stage: { notIn: ['WON', 'LOST'] } } }),
      prisma.deal.count({ where: { stage: 'WON' } }),
      prisma.deal.count({ where: { stage: 'LOST' } }),
      prisma.deal.aggregate({ where: { stage: { notIn: ['WON', 'LOST'] } }, _sum: { value: true } }),
      prisma.deal.aggregate({ where: { stage: 'WON', updatedAt: { gte: thisMonthStart } }, _sum: { value: true } }),

      prisma.contact.count(),
      prisma.task.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
      prisma.task.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] }, dueDate: { lt: now } } }),

      prisma.activity.findMany({ orderBy: { createdAt: 'desc' }, take: 10, include: { user: { select: { id: true, name: true } }, relatedCustomer: { select: { id: true, name: true } }, relatedLead: { select: { id: true, name: true } }, relatedDeal: { select: { id: true, name: true } } } }),
      prisma.task.findMany({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] }, dueDate: { gte: now } }, orderBy: { dueDate: 'asc' }, take: 5, include: { assignedUser: { select: { id: true, name: true } } } }),
      prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { assignedUser: { select: { id: true, name: true } } } }),
      prisma.deal.findMany({ orderBy: { updatedAt: 'desc' }, take: 5, include: { customer: { select: { id: true, name: true } }, assignedUser: { select: { id: true, name: true } } } }),
    ]);

    const convertedLeads = await prisma.lead.count({ where: { status: 'CONVERTED' } });
    const leadConversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

    const customerGrowth = newCustomersLastMonth > 0
      ? Math.round(((newCustomersThisMonth - newCustomersLastMonth) / newCustomersLastMonth) * 100)
      : 100;

    res.json({
      success: true,
      data: {
        stats: {
          totalCustomers, newCustomersThisMonth, customerGrowth,
          totalLeads, newLeadsThisMonth,
          activeDeals, wonDeals, lostDeals,
          totalPipelineValue: Number(totalPipelineValue._sum.value || 0),
          monthlyRevenue: Number(wonDealsThisMonth._sum.value || 0),
          leadConversionRate,
          totalContacts, pendingTasks, overdueTasks,
        },
        recentActivities, upcomingTasks, recentLeads, recentDeals,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getRevenueChart = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const months = eachMonthOfInterval({ start: subMonths(new Date(), 11), end: new Date() });

    const monthlyData = await Promise.all(
      months.map(async (month) => {
        const start = startOfMonth(month);
        const end = endOfMonth(month);
        const result = await prisma.deal.aggregate({
          where: { stage: 'WON', updatedAt: { gte: start, lte: end } },
          _sum: { value: true },
          _count: { id: true },
        });
        return {
          month: format(month, 'MMM yyyy'),
          revenue: Number(result._sum.value || 0),
          deals: result._count.id,
        };
      })
    );

    res.json({ success: true, data: monthlyData });
  } catch (error) { next(error); }
};

export const getLeadsChart = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const statusGroups = await prisma.lead.groupBy({
      by: ['status'], _count: { id: true },
    });
    res.json({ success: true, data: statusGroups.map(g => ({ status: g.status, count: g._count.id })) });
  } catch (error) { next(error); }
};

export const getDealsChart = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stageGroups = await prisma.deal.groupBy({
      by: ['stage'], _count: { id: true }, _sum: { value: true },
    });
    res.json({
      success: true,
      data: stageGroups.map(g => ({ stage: g.stage, count: g._count.id, value: Number(g._sum.value || 0) })),
    });
  } catch (error) { next(error); }
};

export const getSalesPerformance = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      where: { isActive: true },
      select: { id: true, name: true,
        assignedDeals: { where: { stage: 'WON' }, select: { value: true } },
        _count: { select: { assignedLeads: true, assignedDeals: true } }
      },
    });

    const data = users.map(user => ({
      name: user.name,
      wonDeals: user.assignedDeals.length,
      revenue: user.assignedDeals.reduce((sum, d) => sum + Number(d.value), 0),
      leads: user._count.assignedLeads,
      totalDeals: user._count.assignedDeals,
    }));

    res.json({ success: true, data });
  } catch (error) { next(error); }
};

