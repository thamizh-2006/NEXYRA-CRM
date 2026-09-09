import { Response, NextFunction } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const getLeads = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = '1', limit = '20', sortBy = 'createdAt', sortOrder = 'desc', search, status, priority, source, assignedUserId } = req.query as Record<string, string>;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where: Prisma.LeadWhereInput = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { company: { contains: search } },
        { email: { contains: search } },
      ];
    }
    if (status) where.status = status as string;
    if (priority) where.priority = priority as string;
    if (source) where.source = source as string;
    if (assignedUserId) where.assignedUserId = assignedUserId;

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { [sortBy]: sortOrder },
        include: { assignedUser: { select: { id: true, name: true, email: true } } },
      }),
      prisma.lead.count({ where }),
    ]);

    res.json({
      success: true, data: leads,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

export const getLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lead = await prisma.lead.findUnique({
      where: { id: req.params.id },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
        tasks: { include: { assignedUser: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } },
        notes_rel: { include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } },
        activities: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });

    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }
    res.json({ success: true, data: lead });
  } catch (error) {
    next(error);
  }
};

export const createLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lead = await prisma.lead.create({
      data: req.body,
      include: { assignedUser: { select: { id: true, name: true, email: true } } },
    });

    // Notify assigned user
    if (lead.assignedUserId && lead.assignedUserId !== req.user!.id) {
      await prisma.notification.create({
        data: {
          userId: lead.assignedUserId,
          title: 'New Lead Assigned',
          message: `You have been assigned lead: ${lead.name}`,
          type: 'LEAD_ASSIGNED',
          link: `/leads/${lead.id}`,
        },
      });
    }

    await prisma.activity.create({
      data: {
        type: 'NOTE',
        title: 'Lead created',
        description: `Lead ${lead.name} was created`,
        userId: req.user!.id,
        relatedLeadId: lead.id,
      },
    });

    res.status(201).json({ success: true, data: lead });
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existingLead = await prisma.lead.findUnique({ where: { id: req.params.id } });
    if (!existingLead) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    const lead = await prisma.lead.update({
      where: { id: req.params.id },
      data: req.body,
      include: { assignedUser: { select: { id: true, name: true, email: true } } },
    });

    // Log status changes
    if (req.body.status && req.body.status !== existingLead.status) {
      await prisma.activity.create({
        data: {
          type: 'STATUS_CHANGE',
          title: 'Lead status changed',
          description: `Status changed from ${existingLead.status} to ${req.body.status}`,
          userId: req.user!.id,
          relatedLeadId: lead.id,
        },
      });
    }

    res.json({ success: true, data: lead });
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.lead.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Lead deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const convertLead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lead = await prisma.lead.findUnique({ where: { id: req.params.id } });
    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    const { createDeal, dealName, dealValue } = req.body;

    // Create customer from lead
    const customer = await prisma.customer.create({
      data: {
        name: lead.name,
        company: lead.company,
        email: lead.email,
        phone: lead.phone,
        status: 'ACTIVE',
        assignedUserId: lead.assignedUserId,
      },
    });

    // Optionally create a deal
    let deal = null;
    if (createDeal) {
      deal = await prisma.deal.create({
        data: {
          name: dealName || `Deal - ${lead.name}`,
          customerId: customer.id,
          value: dealValue || lead.estimatedValue || 0,
          stage: 'NEW',
          probability: 20,
          assignedUserId: lead.assignedUserId,
        },
      });
    }

    // Update lead status to CONVERTED
    await prisma.lead.update({
      where: { id: lead.id },
      data: { status: 'CONVERTED', convertedAt: new Date(), convertedToCustomerId: customer.id },
    });

    await prisma.activity.create({
      data: {
        type: 'LEAD_CONVERTED',
        title: 'Lead converted',
        description: `Lead ${lead.name} converted to customer`,
        userId: req.user!.id,
        relatedLeadId: lead.id,
        relatedCustomerId: customer.id,
      },
    });

    if (lead.assignedUserId) {
      await prisma.notification.create({
        data: {
          userId: lead.assignedUserId,
          title: 'Lead Converted',
          message: `Lead ${lead.name} has been converted to a customer`,
          type: 'LEAD_CONVERTED',
          link: `/customers/${customer.id}`,
        },
      });
    }

    res.json({ success: true, data: { customer, deal } });
  } catch (error) {
    next(error);
  }
};

