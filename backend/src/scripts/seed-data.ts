import { AppDataSource } from '../config/database';
import { Fund } from '../entities/Fund';
import { Investor } from '../entities/Investor';
import { Investment } from '../entities/Investment';
import logger from '../utils/logger';

async function seedData() {
  try {
    await AppDataSource.initialize();
    logger.info('Database connected for seeding data');

    const fundRepo = AppDataSource.getRepository(Fund);
    const investorRepo = AppDataSource.getRepository(Investor);
    const investmentRepo = AppDataSource.getRepository(Investment);

    // Create Funds
    const funds = [
      {
        fundCode: 'FUND001',
        fundName: 'Tech Growth Fund I',
        fundType: 'VC' as any,
        currency: 'USD',
        committedCapital: 500000000,
        calledCapital: 350000000,
        distributedCapital: 120000000,
        nav: 480000000,
        vintageYear: 2020,
        status: 'investing' as any,
      },
      {
        fundCode: 'FUND002',
        fundName: 'Healthcare Fund II',
        fundType: 'PE' as any,
        currency: 'USD',
        committedCapital: 800000000,
        calledCapital: 600000000,
        distributedCapital: 250000000,
        nav: 720000000,
        vintageYear: 2019,
        status: 'harvesting' as any,
      },
      {
        fundCode: 'FUND003',
        fundName: 'Asia Opportunity Fund',
        fundType: 'PE' as any,
        currency: 'USD',
        committedCapital: 300000000,
        calledCapital: 200000000,
        distributedCapital: 80000000,
        nav: 250000000,
        vintageYear: 2021,
        status: 'investing' as any,
      },
    ];

    const createdFunds = [];
    for (const fundData of funds) {
      const fund = fundRepo.create(fundData);
      const savedFund = await fundRepo.save(fund);
      createdFunds.push(savedFund);
      logger.info(`Created fund: ${savedFund.fundName}`);
    }

    // Create Investors
    const investors = [
      {
        investorCode: 'INV001',
        investorName: 'Pension Fund Alpha',
        investorType: 'Institution' as any,
        country: 'USA',
        currency: 'USD',
        totalCommitment: 200000000,
        totalCalled: 150000000,
        totalDistributed: 60000000,
        kycStatus: 'verified' as any,
        amlStatus: 'cleared' as any,
      },
      {
        investorCode: 'INV002',
        investorName: 'Insurance Corp Beta',
        investorType: 'Institution' as any,
        country: 'UK',
        currency: 'GBP',
        totalCommitment: 150000000,
        totalCalled: 100000000,
        totalDistributed: 40000000,
        kycStatus: 'verified' as any,
        amlStatus: 'cleared' as any,
      },
      {
        investorCode: 'INV003',
        investorName: 'Family Office Gamma',
        investorType: 'Family Office' as any,
        country: 'Singapore',
        currency: 'USD',
        totalCommitment: 80000000,
        totalCalled: 60000000,
        totalDistributed: 25000000,
        kycStatus: 'verified' as any,
        amlStatus: 'cleared' as any,
      },
    ];

    const createdInvestors = [];
    for (const investorData of investors) {
      const investor = investorRepo.create(investorData);
      const savedInvestor = await investorRepo.save(investor);
      createdInvestors.push(savedInvestor);
      logger.info(`Created investor: ${savedInvestor.investorName}`);
    }

    // Create Investments
    const investments = [
      {
        investmentCode: 'INV-001',
        fundId: createdFunds[0].id,
        companyName: 'TechStart Inc',
        industry: 'Technology',
        investmentDate: new Date('2021-03-15'),
        cost: 25000000,
        fairValue: 45000000,
        ownershipPercentage: 15.5,
        status: 'active' as any,
      },
      {
        investmentCode: 'INV-002',
        fundId: createdFunds[0].id,
        companyName: 'CloudSolutions Ltd',
        industry: 'Technology',
        investmentDate: new Date('2020-08-20'),
        cost: 30000000,
        fairValue: 85000000,
        ownershipPercentage: 20.0,
        status: 'active' as any,
      },
      {
        investmentCode: 'INV-003',
        fundId: createdFunds[1].id,
        companyName: 'MediCare Plus',
        industry: 'Healthcare',
        investmentDate: new Date('2019-11-10'),
        cost: 40000000,
        fairValue: 95000000,
        ownershipPercentage: 25.0,
        status: 'active' as any,
      },
      {
        investmentCode: 'INV-004',
        fundId: createdFunds[1].id,
        companyName: 'BioTech Innovations',
        industry: 'Healthcare',
        investmentDate: new Date('2020-05-18'),
        cost: 35000000,
        fairValue: 72000000,
        ownershipPercentage: 18.5,
        status: 'active' as any,
      },
      {
        investmentCode: 'INV-005',
        fundId: createdFunds[2].id,
        companyName: 'E-Commerce Asia',
        industry: 'E-Commerce',
        investmentDate: new Date('2021-09-05'),
        cost: 20000000,
        fairValue: 38000000,
        ownershipPercentage: 12.0,
        status: 'pipeline' as any,
      },
      {
        investmentCode: 'INV-006',
        fundId: createdFunds[0].id,
        companyName: 'FinTech Solutions',
        industry: 'Financial Services',
        investmentDate: new Date('2019-12-01'),
        cost: 50000000,
        fairValue: 0,
        realizedValue: 120000000,
        ownershipPercentage: 22.0,
        status: 'exited' as any,
        exitDate: new Date('2023-06-30'),
      },
    ];

    for (const investmentData of investments) {
      const investment = investmentRepo.create(investmentData);
      const savedInvestment = await investmentRepo.save(investment);
      logger.info(`Created investment: ${savedInvestment.companyName}`);
    }

    logger.info('✓ Sample data seeding completed successfully');
    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    logger.error('Seeding error:', error);
    process.exit(1);
  }
}

seedData();
