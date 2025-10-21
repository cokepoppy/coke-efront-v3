import { AppDataSource } from '../config/database';
import { Role } from '../entities/Role';
import { User, UserStatus } from '../entities/User';
import bcrypt from 'bcryptjs';
import logger from '../utils/logger';

const PERMISSIONS = {
  // Fund permissions
  FUND_CREATE: 'fund:create',
  FUND_READ: 'fund:read',
  FUND_UPDATE: 'fund:update',
  FUND_DELETE: 'fund:delete',

  // Investor permissions
  INVESTOR_CREATE: 'investor:create',
  INVESTOR_READ: 'investor:read',
  INVESTOR_UPDATE: 'investor:update',
  INVESTOR_DELETE: 'investor:delete',

  // Investment permissions
  INVESTMENT_CREATE: 'investment:create',
  INVESTMENT_READ: 'investment:read',
  INVESTMENT_UPDATE: 'investment:update',
  INVESTMENT_DELETE: 'investment:delete',

  // Report permissions
  REPORT_GENERATE: 'report:generate',
  REPORT_VIEW: 'report:view',

  // System permissions
  USER_MANAGE: 'user:manage',
  SYSTEM_CONFIG: 'system:config',
};

async function seed() {
  try {
    await AppDataSource.initialize();
    logger.info('Database connected');

    const roleRepository = AppDataSource.getRepository(Role);
    const userRepository = AppDataSource.getRepository(User);

    // Create roles
    logger.info('Creating roles...');

    const adminRole = await roleRepository.save({
      name: 'Administrator',
      description: 'Full system access',
      permissions: Object.values(PERMISSIONS),
    });

    const fundManagerRole = await roleRepository.save({
      name: 'Fund Manager',
      description: 'Manage funds and investments',
      permissions: [
        PERMISSIONS.FUND_READ,
        PERMISSIONS.FUND_UPDATE,
        PERMISSIONS.INVESTOR_READ,
        PERMISSIONS.INVESTMENT_CREATE,
        PERMISSIONS.INVESTMENT_READ,
        PERMISSIONS.INVESTMENT_UPDATE,
        PERMISSIONS.REPORT_GENERATE,
        PERMISSIONS.REPORT_VIEW,
      ],
    });

    const investorRelationsRole = await roleRepository.save({
      name: 'Investor Relations',
      description: 'Manage investor relationships',
      permissions: [
        PERMISSIONS.FUND_READ,
        PERMISSIONS.INVESTOR_CREATE,
        PERMISSIONS.INVESTOR_READ,
        PERMISSIONS.INVESTOR_UPDATE,
        PERMISSIONS.REPORT_VIEW,
      ],
    });

    const analystRole = await roleRepository.save({
      name: 'Analyst',
      description: 'View and analyze data',
      permissions: [
        PERMISSIONS.FUND_READ,
        PERMISSIONS.INVESTOR_READ,
        PERMISSIONS.INVESTMENT_READ,
        PERMISSIONS.REPORT_VIEW,
      ],
    });

    const userRole = await roleRepository.save({
      name: 'User',
      description: 'Basic user access',
      permissions: [
        PERMISSIONS.FUND_READ,
        PERMISSIONS.REPORT_VIEW,
      ],
    });

    logger.info('✓ Roles created');

    // Create admin user
    logger.info('Creating admin user...');

    const adminPassword = await bcrypt.hash('admin123456', 10);

    const adminUser = await userRepository.save({
      username: 'admin',
      email: 'admin@pe-management.com',
      passwordHash: adminPassword,
      fullName: 'System Administrator',
      status: UserStatus.ACTIVE,
      roles: [adminRole],
    });

    logger.info('✓ Admin user created');
    logger.info('  Email: admin@pe-management.com');
    logger.info('  Password: admin123456');

    // Create demo users
    logger.info('Creating demo users...');

    const demoPassword = await bcrypt.hash('demo123456', 10);

    await userRepository.save({
      username: 'fundmanager',
      email: 'fundmanager@pe-management.com',
      passwordHash: demoPassword,
      fullName: 'Fund Manager Demo',
      status: UserStatus.ACTIVE,
      roles: [fundManagerRole],
    });

    await userRepository.save({
      username: 'analyst',
      email: 'analyst@pe-management.com',
      passwordHash: demoPassword,
      fullName: 'Analyst Demo',
      status: UserStatus.ACTIVE,
      roles: [analystRole],
    });

    logger.info('✓ Demo users created');
    logger.info('');
    logger.info('=== Seed completed successfully ===');
    logger.info('');
    logger.info('Demo Accounts:');
    logger.info('1. Admin:');
    logger.info('   Email: admin@pe-management.com');
    logger.info('   Password: admin123456');
    logger.info('');
    logger.info('2. Fund Manager:');
    logger.info('   Email: fundmanager@pe-management.com');
    logger.info('   Password: demo123456');
    logger.info('');
    logger.info('3. Analyst:');
    logger.info('   Email: analyst@pe-management.com');
    logger.info('   Password: demo123456');

    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    logger.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
