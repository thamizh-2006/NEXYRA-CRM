import { Response, NextFunction } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const getTasks = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = '1', limit = '20', status, priority, type, assignedUserId, search, overdue } = req.query as Record<string, string>;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where: Prisma.TaskWhereInput = {};
    if (status) where.status = status as string;
    if (priority) where.priority = priority as string;
    if (type) where.type = type as string;
    if (assignedUserId) where.assignedUserId = assignedUserId;
    if (search) where.title = { contains: search };
    if (overdue === 'true') { where.dueDate = { lt: new Date() }; where.status = { not: 'COMPLETED' }; }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { dueDate: 'asc' },
        include: {
          assignedUser: { select: { id: true, name: true } },
          relatedCustomer: { select: { id: true, name: true } },
          relatedLead: { select: { id: true, name: true } },
          relatedDeal: { select: { id: true, name: true } },
        },
      }),
      prisma.task.count({ where }),
    ]);

    res.json({ success: true, data: tasks, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { next(error); }
};

export const getTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const task = await prisma.task.findUnique({
      where: { id: req.params.id },
      include: {
        assignedUser: { select: { id: true, name: true } },
        relatedCustomer: { select: { id: true, name: true } },
        relatedLead: { select: { id: true, name: true } },
        relatedDeal: { select: { id: true, name: true } },
      },
    });
    if (!task) { res.status(404).json({ success: false, message: 'Task not found' }); return; }
    res.json({ success: true, data: task });
  } catch (error) { next(error); }
};

export const createTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const task = await prisma.task.create({
      data: req.body,
      include: { assignedUser: { select: { id: true, name: true } } },
    });

    if (task.assignedUserId && task.assignedUserId !== req.user!.id) {
      await prisma.notification.create({
        data: {
          userId: task.assignedUserId,
          title: 'New Task Assigned',
          message: `You have a new task: ${task.title}`,
          type: 'TASK_DUE',
          link: `/tasks/${task.id}`,
        },
      });
    }

    res.status(201).json({ success: true, data: task });
  } catch (error) { next(error); }
};

export const updateTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: req.body,
      include: { assignedUser: { select: { id: true, name: true } } },
    });
    res.json({ success: true, data: task });
  } catch (error) { next(error); }
};

export const deleteTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.task.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Task deleted' });
  } catch (error) { next(error); }
};

