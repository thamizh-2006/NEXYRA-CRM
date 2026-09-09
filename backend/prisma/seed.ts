import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Cleanup
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.note.deleteMany();
  await prisma.task.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  // --- USERS ---
  const password = await bcrypt.hash('Password123!', 12);

  const admin = await prisma.user.create({ data: { name: 'Alex Rivera', email: 'admin@nexyra.com', password, role: 'ADMIN', phone: '+1-555-0101' } });
  const manager = await prisma.user.create({ data: { name: 'Sarah Chen', email: 'manager@nexyra.com', password, role: 'MANAGER', phone: '+1-555-0102' } });
  const sales1 = await prisma.user.create({ data: { name: 'Marcus Johnson', email: 'marcus@nexyra.com', password, role: 'SALES_REP', phone: '+1-555-0103' } });
  const sales2 = await prisma.user.create({ data: { name: 'Emily Watson', email: 'emily@nexyra.com', password, role: 'SALES_REP', phone: '+1-555-0104' } });

  const users = [admin, manager, sales1, sales2];
  console.log('✅ Users created');

  // --- CUSTOMERS ---
  const customerData = [
    { name: 'TechVision Corp', company: 'TechVision Corp', email: 'hello@techvision.com', phone: '+1-555-1001', city: 'San Francisco', state: 'CA', country: 'USA', industry: 'Technology', status: 'ACTIVE' },
    { name: 'GlobalRetail Inc', company: 'GlobalRetail Inc', email: 'contact@globalretail.com', phone: '+1-555-1002', city: 'New York', state: 'NY', country: 'USA', industry: 'Retail', status: 'ACTIVE' },
    { name: 'HealthFirst Medical', company: 'HealthFirst Medical', email: 'info@healthfirst.com', phone: '+1-555-1003', city: 'Boston', state: 'MA', country: 'USA', industry: 'Healthcare', status: 'ACTIVE' },
    { name: 'BuildRight Construction', company: 'BuildRight Construction', email: 'ops@buildright.com', phone: '+1-555-1004', city: 'Dallas', state: 'TX', country: 'USA', industry: 'Construction', status: 'ACTIVE' },
    { name: 'FinEdge Capital', company: 'FinEdge Capital', email: 'sales@finedge.com', phone: '+1-555-1005', city: 'Chicago', state: 'IL', country: 'USA', industry: 'Finance', status: 'ACTIVE' },
    { name: 'EduLearn Academy', company: 'EduLearn Academy', email: 'admin@edulearn.com', phone: '+1-555-1006', city: 'Austin', state: 'TX', country: 'USA', industry: 'Education', status: 'PROSPECT' },
    { name: 'GreenEnergy Solutions', company: 'GreenEnergy Solutions', email: 'hello@greenenergy.com', phone: '+1-555-1007', city: 'Denver', state: 'CO', country: 'USA', industry: 'Energy', status: 'ACTIVE' },
    { name: 'LogiPrime Logistics', company: 'LogiPrime Logistics', email: 'ops@logiprime.com', phone: '+1-555-1008', city: 'Atlanta', state: 'GA', country: 'USA', industry: 'Logistics', status: 'ACTIVE' },
    { name: 'MediaWave Studios', company: 'MediaWave Studios', email: 'create@mediawave.com', phone: '+1-555-1009', city: 'Los Angeles', state: 'CA', country: 'USA', industry: 'Media', status: 'PROSPECT' },
    { name: 'AgroFarm Industries', company: 'AgroFarm Industries', email: 'info@agrofarm.com', phone: '+1-555-1010', city: 'Des Moines', state: 'IA', country: 'USA', industry: 'Agriculture', status: 'INACTIVE' },
    { name: 'CloudSphere Technologies', company: 'CloudSphere Technologies', email: 'sales@cloudsphere.com', phone: '+1-555-1011', city: 'Seattle', state: 'WA', country: 'USA', industry: 'Technology', status: 'ACTIVE' },
    { name: 'Nova Pharma Group', company: 'Nova Pharma Group', email: 'contact@novapharma.com', phone: '+1-555-1012', city: 'Philadelphia', state: 'PA', country: 'USA', industry: 'Pharmaceutical', status: 'ACTIVE' },
    { name: 'AutoDrive Motors', company: 'AutoDrive Motors', email: 'fleet@autodrive.com', phone: '+1-555-1013', city: 'Detroit', state: 'MI', country: 'USA', industry: 'Automotive', status: 'ACTIVE' },
    { name: 'StyleForward Fashion', company: 'StyleForward Fashion', email: 'buy@styleforward.com', phone: '+1-555-1014', city: 'Miami', state: 'FL', country: 'USA', industry: 'Fashion', status: 'PROSPECT' },
    { name: 'TravelBliss Agency', company: 'TravelBliss Agency', email: 'trips@travelbliss.com', phone: '+1-555-1015', city: 'Las Vegas', state: 'NV', country: 'USA', industry: 'Travel', status: 'ACTIVE' },
    { name: 'CyberShield Security', company: 'CyberShield Security', email: 'protect@cybershield.com', phone: '+1-555-1016', city: 'Washington', state: 'DC', country: 'USA', industry: 'Cybersecurity', status: 'ACTIVE' },
    { name: 'FoodChain Restaurants', company: 'FoodChain Restaurants', email: 'franchise@foodchain.com', phone: '+1-555-1017', city: 'Nashville', state: 'TN', country: 'USA', industry: 'Food & Beverage', status: 'ACTIVE' },
    { name: 'RealEstate Plus', company: 'RealEstate Plus', email: 'list@realestateplusus.com', phone: '+1-555-1018', city: 'Phoenix', state: 'AZ', country: 'USA', industry: 'Real Estate', status: 'PROSPECT' },
    { name: 'DataMinds Analytics', company: 'DataMinds Analytics', email: 'data@dataminds.com', phone: '+1-555-1019', city: 'San Jose', state: 'CA', country: 'USA', industry: 'Data Analytics', status: 'ACTIVE' },
    { name: 'SportsPeak Equipment', company: 'SportsPeak Equipment', email: 'orders@sportspeak.com', phone: '+1-555-1020', city: 'Portland', state: 'OR', country: 'USA', industry: 'Sports & Recreation', status: 'ACTIVE' },
  ];

  const customers = await Promise.all(
    customerData.map((c, i) =>
      prisma.customer.create({ data: { ...c, assignedUserId: users[i % 4].id } })
    )
  );
  console.log('✅ Customers created');

  // --- CONTACTS ---
  await Promise.all(customers.slice(0, 10).map((customer, i) =>
    prisma.contact.createMany({
      data: [
        { firstName: `John`, lastName: `Smith${i}`, jobTitle: 'CEO', email: `ceo${i}@example.com`, phone: `+1-555-20${i}1`, customerId: customer.id },
        { firstName: `Jane`, lastName: `Doe${i}`, jobTitle: 'CFO', email: `cfo${i}@example.com`, phone: `+1-555-20${i}2`, customerId: customer.id },
      ],
    })
  ));
  console.log('✅ Contacts created');

  // --- LEADS ---
  const leadData = [
    { name: 'Robert Klein', company: 'Apex Systems', email: 'robert@apexsys.com', phone: '+1-555-3001', source: 'WEBSITE', status: 'NEW', priority: 'HIGH', estimatedValue: 45000 },
    { name: 'Lisa Park', company: 'Quantum Tech', email: 'lisa@quantumtech.com', phone: '+1-555-3002', source: 'REFERRAL', status: 'CONTACTED', priority: 'HIGH', estimatedValue: 120000 },
    { name: 'Tom Bradley', company: 'Summit Corp', email: 'tom@summitcorp.com', phone: '+1-555-3003', source: 'COLD_CALL', status: 'QUALIFIED', priority: 'MEDIUM', estimatedValue: 28000 },
    { name: 'Maria Santos', company: 'BrightStar LLC', email: 'maria@brightstar.com', phone: '+1-555-3004', source: 'SOCIAL_MEDIA', status: 'PROPOSAL', priority: 'HIGH', estimatedValue: 75000 },
    { name: 'David Kim', company: 'Nexus Group', email: 'david@nexusgroup.com', phone: '+1-555-3005', source: 'TRADE_SHOW', status: 'CONVERTED', priority: 'MEDIUM', estimatedValue: 55000 },
    { name: 'Jessica Moore', company: 'TrueNorth Partners', email: 'jessica@truenorth.com', phone: '+1-555-3006', source: 'EMAIL_CAMPAIGN', status: 'NEW', priority: 'LOW', estimatedValue: 18000 },
    { name: 'Michael Brown', company: 'Elevation Co', email: 'michael@elevation.com', phone: '+1-555-3007', source: 'WEBSITE', status: 'CONTACTED', priority: 'MEDIUM', estimatedValue: 32000 },
    { name: 'Amanda Lee', company: 'Pinnacle Ltd', email: 'amanda@pinnacle.com', phone: '+1-555-3008', source: 'PARTNER', status: 'QUALIFIED', priority: 'HIGH', estimatedValue: 95000 },
    { name: 'Chris Davis', company: 'Vector Solutions', email: 'chris@vectorsol.com', phone: '+1-555-3009', source: 'REFERRAL', status: 'LOST', priority: 'LOW', estimatedValue: 12000 },
    { name: 'Sophia Turner', company: 'Aurora Analytics', email: 'sophia@aurora.com', phone: '+1-555-3010', source: 'COLD_CALL', status: 'NEW', priority: 'MEDIUM', estimatedValue: 40000 },
    { name: 'James Wilson', company: 'Meridian Corp', email: 'james@meridian.com', phone: '+1-555-3011', source: 'WEBSITE', status: 'CONTACTED', priority: 'HIGH', estimatedValue: 88000 },
    { name: 'Rachel Green', company: 'Horizon Labs', email: 'rachel@horizonlabs.com', phone: '+1-555-3012', source: 'SOCIAL_MEDIA', status: 'QUALIFIED', priority: 'MEDIUM', estimatedValue: 62000 },
    { name: 'Kevin White', company: 'Sterling Tech', email: 'kevin@sterlingtech.com', phone: '+1-555-3013', source: 'TRADE_SHOW', status: 'NEW', priority: 'HIGH', estimatedValue: 150000 },
    { name: 'Nicole Adams', company: 'Vanguard Inc', email: 'nicole@vanguard.com', phone: '+1-555-3014', source: 'EMAIL_CAMPAIGN', status: 'PROPOSAL', priority: 'MEDIUM', estimatedValue: 35000 },
    { name: 'Ryan Carter', company: 'Bluewave Co', email: 'ryan@bluewave.com', phone: '+1-555-3015', source: 'REFERRAL', status: 'CONVERTED', priority: 'HIGH', estimatedValue: 200000 },
    { name: 'Patricia Hill', company: 'Sunrise Ventures', email: 'patricia@sunrise.com', phone: '+1-555-3016', source: 'WEBSITE', status: 'NEW', priority: 'LOW', estimatedValue: 22000 },
    { name: 'Steven Scott', company: 'Ironclad Systems', email: 'steven@ironclad.com', phone: '+1-555-3017', source: 'PARTNER', status: 'CONTACTED', priority: 'MEDIUM', estimatedValue: 48000 },
    { name: 'Laura Martinez', company: 'Peak Performance Co', email: 'laura@peakperf.com', phone: '+1-555-3018', source: 'COLD_CALL', status: 'QUALIFIED', priority: 'HIGH', estimatedValue: 110000 },
    { name: 'Brian Thompson', company: 'Core Solutions', email: 'brian@coresol.com', phone: '+1-555-3019', source: 'SOCIAL_MEDIA', status: 'LOST', priority: 'LOW', estimatedValue: 9000 },
    { name: 'Megan Robinson', company: 'FuturePath LLC', email: 'megan@futurepath.com', phone: '+1-555-3020', source: 'WEBSITE', status: 'NEW', priority: 'HIGH', estimatedValue: 75000 },
    { name: 'Daniel Young', company: 'Techbridge Inc', email: 'daniel@techbridge.com', phone: '+1-555-3021', source: 'TRADE_SHOW', status: 'CONTACTED', priority: 'MEDIUM', estimatedValue: 58000 },
    { name: 'Olivia Walker', company: 'Streamline Corp', email: 'olivia@streamline.com', phone: '+1-555-3022', source: 'EMAIL_CAMPAIGN', status: 'PROPOSAL', priority: 'HIGH', estimatedValue: 92000 },
    { name: 'Andrew Harris', company: 'Prestige Group', email: 'andrew@prestige.com', phone: '+1-555-3023', source: 'REFERRAL', status: 'QUALIFIED', priority: 'MEDIUM', estimatedValue: 67000 },
    { name: 'Samantha Lewis', company: 'Catalyst Ventures', email: 'samantha@catalyst.com', phone: '+1-555-3024', source: 'WEBSITE', status: 'NEW', priority: 'LOW', estimatedValue: 31000 },
    { name: 'Eric Nelson', company: 'AgileWorks', email: 'eric@agileworks.com', phone: '+1-555-3025', source: 'COLD_CALL', status: 'CONTACTED', priority: 'HIGH', estimatedValue: 84000 },
    { name: 'Jennifer Clark', company: 'BrightPath Systems', email: 'jennifer@brightpath.com', phone: '+1-555-3026', source: 'PARTNER', status: 'QUALIFIED', priority: 'MEDIUM', estimatedValue: 43000 },
    { name: 'Charles Allen', company: 'Momentum Labs', email: 'charles@momentum.com', phone: '+1-555-3027', source: 'SOCIAL_MEDIA', status: 'NEW', priority: 'HIGH', estimatedValue: 130000 },
    { name: 'Dorothy Wright', company: 'Zenith Corp', email: 'dorothy@zenith.com', phone: '+1-555-3028', source: 'TRADE_SHOW', status: 'PROPOSAL', priority: 'MEDIUM', estimatedValue: 77000 },
    { name: 'Kenneth Anderson', company: 'ProStar Inc', email: 'kenneth@prostar.com', phone: '+1-555-3029', source: 'EMAIL_CAMPAIGN', status: 'LOST', priority: 'LOW', estimatedValue: 15000 },
    { name: 'Margaret Jackson', company: 'Titan Industries', email: 'margaret@titan.com', phone: '+1-555-3030', source: 'REFERRAL', status: 'CONVERTED', priority: 'HIGH', estimatedValue: 250000 },
  ];

  const leads = await Promise.all(
    leadData.map((l, i) => prisma.lead.create({ data: { ...l, assignedUserId: users[i % 4].id } }))
  );
  console.log('✅ Leads created');

  // --- DEALS ---
  const stages: string[] = ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];
  const probabilities: Record<string, number> = { NEW: 10, QUALIFIED: 25, PROPOSAL: 50, NEGOTIATION: 75, WON: 100, LOST: 0 };

  const dealData = [
    { name: 'TechVision Enterprise License', customerId: customers[0].id, value: 85000, stage: 'WON' },
    { name: 'GlobalRetail CRM Integration', customerId: customers[1].id, value: 42000, stage: 'NEGOTIATION' },
    { name: 'HealthFirst Data Platform', customerId: customers[2].id, value: 120000, stage: 'PROPOSAL' },
    { name: 'BuildRight Project Mgmt Suite', customerId: customers[3].id, value: 35000, stage: 'QUALIFIED' },
    { name: 'FinEdge Analytics Dashboard', customerId: customers[4].id, value: 68000, stage: 'WON' },
    { name: 'EduLearn Learning Platform', customerId: customers[5].id, value: 22000, stage: 'NEW' },
    { name: 'GreenEnergy IoT Solution', customerId: customers[6].id, value: 95000, stage: 'NEGOTIATION' },
    { name: 'LogiPrime Fleet Management', customerId: customers[7].id, value: 48000, stage: 'PROPOSAL' },
    { name: 'MediaWave Content Suite', customerId: customers[8].id, value: 31000, stage: 'QUALIFIED' },
    { name: 'CloudSphere Cloud Migration', customerId: customers[10].id, value: 175000, stage: 'WON' },
    { name: 'Nova Pharma Lab System', customerId: customers[11].id, value: 88000, stage: 'NEGOTIATION' },
    { name: 'AutoDrive Fleet Tracker', customerId: customers[12].id, value: 55000, stage: 'PROPOSAL' },
    { name: 'StyleForward Inventory Mgmt', customerId: customers[13].id, value: 28000, stage: 'NEW' },
    { name: 'TravelBliss Booking Platform', customerId: customers[14].id, value: 62000, stage: 'QUALIFIED' },
    { name: 'CyberShield Security Bundle', customerId: customers[15].id, value: 140000, stage: 'WON' },
    { name: 'FoodChain POS Integration', customerId: customers[16].id, value: 38000, stage: 'NEGOTIATION' },
    { name: 'DataMinds AI Analytics', customerId: customers[18].id, value: 220000, stage: 'PROPOSAL' },
    { name: 'SportsPeak Inventory Suite', customerId: customers[19].id, value: 19000, stage: 'LOST' },
    { name: 'TechVision Cloud Add-on', customerId: customers[0].id, value: 25000, stage: 'WON' },
    { name: 'HealthFirst Mobile App', customerId: customers[2].id, value: 45000, stage: 'QUALIFIED' },
  ];

  const deals = await Promise.all(
    dealData.map((d, i) =>
      prisma.deal.create({
        data: {
          ...d,
          probability: probabilities[d.stage],
          assignedUserId: users[i % 4].id,
          expectedCloseDate: new Date(Date.now() + (i + 1) * 14 * 24 * 60 * 60 * 1000),
          description: `Strategic partnership deal with ${customers[i % customers.length].company}`,
        },
      })
    )
  );
  console.log('✅ Deals created');

  // --- TASKS ---
  const now = new Date();
  const taskTypes: string[] = ['TASK', 'CALL', 'MEETING', 'EMAIL', 'FOLLOW_UP'];
  const taskStatuses: string[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'PENDING', 'PENDING'];

  await prisma.task.createMany({
    data: [
      { title: 'Follow up on TechVision proposal', type: 'FOLLOW_UP', status: 'PENDING', priority: 'HIGH', dueDate: new Date(now.getTime() + 2 * 86400000), assignedUserId: sales1.id, relatedCustomerId: customers[0].id, relatedDealId: deals[0].id },
      { title: 'Schedule demo for GlobalRetail', type: 'MEETING', status: 'PENDING', priority: 'HIGH', dueDate: new Date(now.getTime() + 1 * 86400000), assignedUserId: sales2.id, relatedCustomerId: customers[1].id },
      { title: 'Send contract to HealthFirst', type: 'EMAIL', status: 'IN_PROGRESS', priority: 'HIGH', dueDate: new Date(now.getTime() + 3 * 86400000), assignedUserId: manager.id, relatedDealId: deals[2].id },
      { title: 'Call BuildRight CEO', type: 'CALL', status: 'PENDING', priority: 'MEDIUM', dueDate: new Date(now.getTime() - 1 * 86400000), assignedUserId: sales1.id, relatedCustomerId: customers[3].id },
      { title: 'Prepare Q3 pipeline report', type: 'TASK', status: 'PENDING', priority: 'MEDIUM', dueDate: new Date(now.getTime() + 5 * 86400000), assignedUserId: manager.id },
      { title: 'Onboarding call with CloudSphere', type: 'MEETING', status: 'COMPLETED', priority: 'HIGH', dueDate: new Date(now.getTime() - 3 * 86400000), assignedUserId: sales2.id, relatedCustomerId: customers[10].id },
      { title: 'Review Nova Pharma requirements', type: 'TASK', status: 'IN_PROGRESS', priority: 'HIGH', dueDate: new Date(now.getTime() + 4 * 86400000), assignedUserId: sales1.id, relatedDealId: deals[10].id },
      { title: 'Send pricing sheet to AutoDrive', type: 'EMAIL', status: 'PENDING', priority: 'MEDIUM', dueDate: new Date(now.getTime() + 2 * 86400000), assignedUserId: sales2.id, relatedCustomerId: customers[12].id },
      { title: 'Follow up on CyberShield deal', type: 'FOLLOW_UP', status: 'COMPLETED', priority: 'HIGH', dueDate: new Date(now.getTime() - 5 * 86400000), assignedUserId: manager.id, relatedDealId: deals[14].id },
      { title: 'DataMinds technical review', type: 'MEETING', status: 'PENDING', priority: 'HIGH', dueDate: new Date(now.getTime() + 7 * 86400000), assignedUserId: admin.id, relatedDealId: deals[16].id },
      { title: 'Update CRM records for Q3', type: 'TASK', status: 'PENDING', priority: 'LOW', dueDate: new Date(now.getTime() + 10 * 86400000), assignedUserId: sales1.id },
      { title: 'Call overdue task from last week', type: 'CALL', status: 'PENDING', priority: 'HIGH', dueDate: new Date(now.getTime() - 2 * 86400000), assignedUserId: sales2.id, relatedLeadId: leads[0].id },
    ],
  });
  console.log('✅ Tasks created');

  // --- NOTES ---
  await prisma.note.createMany({
    data: [
      { content: 'Customer is interested in upgrading to enterprise tier. Decision expected by end of month.', authorId: sales1.id, customerId: customers[0].id },
      { content: 'Had a productive call. They want a custom dashboard feature included in the proposal.', authorId: sales2.id, customerId: customers[1].id },
      { content: 'Met with CEO and CTO. Both are enthusiastic. Need to finalize pricing.', authorId: manager.id, dealId: deals[1].id },
      { content: 'Lead came via website contact form. Very warm, responded within 2 hours.', authorId: sales1.id, leadId: leads[0].id },
      { content: 'Referred by existing customer TechVision. High-quality lead with clear budget.', authorId: sales2.id, leadId: leads[1].id },
      { content: 'Technical requirements doc received. Sending to engineering team for review.', authorId: manager.id, dealId: deals[2].id },
      { content: 'Customer requested a 15% discount for annual commitment. Escalated to manager.', authorId: sales1.id, customerId: customers[4].id },
      { content: 'Proposal sent via email. Following up in 3 business days.', authorId: sales2.id, dealId: deals[7].id },
    ],
  });
  console.log('✅ Notes created');

  // --- ACTIVITIES ---
  const activityTypes: string[] = ['CALL', 'EMAIL', 'MEETING', 'NOTE', 'STATUS_CHANGE', 'LEAD_CONVERTED', 'DEAL_WON'];
  const activityTitles = [
    ['Discovery call completed', 'Proposal email sent', 'Product demo meeting', 'Added customer note', 'Status moved to Qualified'],
    ['Initial contact made', 'Follow-up email sent', 'Intro meeting scheduled', 'Deal created', 'Stage changed to Proposal'],
    ['Technical call with IT team', 'Pricing sent', 'Decision meeting', 'Contract reviewed', 'Deal won'],
  ];

  const activityItems = [];
  for (let i = 0; i < 30; i++) {
    activityItems.push({
      type: activityTypes[i % activityTypes.length],
      title: activityTitles[i % 3][i % 5],
      description: `Activity log entry ${i + 1} for CRM tracking`,
      userId: users[i % 4].id,
      relatedCustomerId: customers[i % customers.length].id,
      relatedDealId: i % 3 === 0 ? deals[i % deals.length].id : undefined,
      createdAt: new Date(now.getTime() - i * 4 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - i * 4 * 60 * 60 * 1000),
    });
  }

  await prisma.activity.createMany({ data: activityItems });
  console.log('✅ Activities created');

  // --- NOTIFICATIONS ---
  await prisma.notification.createMany({
    data: [
      { userId: sales1.id, title: 'New Lead Assigned', message: 'You have been assigned lead: Robert Klein', type: 'LEAD_ASSIGNED', link: `/leads/${leads[0].id}` },
      { userId: sales2.id, title: 'Deal Stage Changed', message: 'Deal "GlobalRetail CRM Integration" moved to Negotiation', type: 'DEAL_STAGE_CHANGED', link: `/deals/${deals[1].id}` },
      { userId: manager.id, title: 'Task Due Tomorrow', message: 'Task "Send contract to HealthFirst" is due tomorrow', type: 'TASK_DUE' },
      { userId: sales1.id, title: 'Lead Converted', message: 'Lead David Kim has been converted to a customer', type: 'LEAD_CONVERTED' },
      { userId: admin.id, title: 'Deal Won!', message: 'Deal "TechVision Enterprise License" has been won - $85,000', type: 'DEAL_ASSIGNED', link: `/deals/${deals[0].id}` },
      { userId: sales2.id, title: 'New Deal Assigned', message: 'You have been assigned deal: Nova Pharma Lab System', type: 'DEAL_ASSIGNED', link: `/deals/${deals[10].id}` },
      { userId: sales1.id, title: 'Overdue Task', message: 'Task "Call BuildRight CEO" is overdue', type: 'TASK_DUE' },
      { userId: manager.id, title: 'Lead Converted', message: 'Lead Margaret Jackson has been converted — $250,000 opportunity', type: 'LEAD_CONVERTED' },
    ],
  });
  console.log('✅ Notifications created');

  console.log('\n🎉 Seed complete!');
  console.log('\n📋 Demo Credentials:');
  console.log('  Admin:   admin@nexyra.com   / Password123!');
  console.log('  Manager: manager@nexyra.com / Password123!');
  console.log('  Sales:   marcus@nexyra.com  / Password123!');
  console.log('  Sales:   emily@nexyra.com   / Password123!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
