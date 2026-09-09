import { Router } from 'express';
import { getUsers, getUser, createUser, updateUser, updateProfile, toggleUserStatus, deleteUser, getAuditLogs } from '../controllers/users.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', getUsers);
router.put('/profile', updateProfile);
router.get('/audit-logs', authorize('ADMIN'), getAuditLogs);
router.get('/:id', getUser);
router.post('/', authorize('ADMIN'), createUser);
router.put('/:id', authorize('ADMIN'), updateUser);
router.put('/:id/toggle-status', authorize('ADMIN'), toggleUserStatus);
router.delete('/:id', authorize('ADMIN'), deleteUser);

export default router;
