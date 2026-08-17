import jwt from 'jsonwebtoken';

export const generateAdminToken = (adminId) => {
  return jwt.sign({ id: adminId, role: 'admin' }, process.env.ADMIN_JWT_SECRET || 'anytime_cake_parlour_admin_jwt_secret_key_2026', {
    expiresIn: '7d'
  });
};

export const generateUserToken = (userId) => {
  return jwt.sign({ id: userId, role: 'customer' }, process.env.JWT_SECRET || 'anytime_cake_parlour_super_secret_jwt_key_2026', {
    expiresIn: '30d'
  });
};
