import { Response, NextFunction } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

const buildWhere = (query: Record<string, string | undefined>): Prisma.CustomerWhereInput => {
  const where: Prisma.CustomerWhereInput = {};
  if (query.search) {
    where.OR = [
      { name: { contains: query.search } },
      { company: { contains: query.search } },
      { email: { contains: query.search } },
    ];
  }
  if (query.status) where.status = query.status as string;
  if (query.industry) where.industry = { contains: query.industry };
  if (query.assignedUserId) where.assignedUserId = query.assignedUserId;
  return where;
};

export const getCustomers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = '1', limit = '20', sortBy = 'createdAt', sortOrder = 'desc', ...filters } = req.query as Record<string, string>;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = buildWhere(filters);

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { [sortBy]: sortOrder },
        include: { assignedUser: { select: { id: true, name: true, email: true } }, _count: { select: { contacts: true, deals: true } } },
      }),
      prisma.customer.count({ where }),
    ]);

    res.json({
      success: true,
      data: customers,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: req.params.id },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
        contacts: true,
        deals: { include: { assignedUser: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } },
        tasks: { include: { assignedUser: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' }, take: 10 },
        notes: { include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } },
        activities: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });

    if (!customer) {
      res.status(404).json({ success: false, message: 'Customer not found' });
      return;
    }
    res.json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

export const createCustomer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const customer = await prisma.customer.create({
      data: req.body,
      include: { assignedUser: { select: { id: true, name: true, email: true } } },
    });

    await prisma.activity.create({
      data: {
        type: 'NOTE',
        title: 'Customer created',
        description: `Customer ${customer.name} was created`,
        userId: req.user!.id,
        relatedCustomerId: customer.id,
      },
    });

    res.status(201).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const customer = await prisma.customer.update({
      where: { id: req.params.id },
      data: req.body,
      include: { assignedUser: { select: { id: true, name: true, email: true } } },
    });
    res.json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

export const deleteCustomer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.customer.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (error) {
    next(error);
  }
};

