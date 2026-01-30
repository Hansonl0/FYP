import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

// Configure your admin (super admin) and tutor accounts here
// Users listed under `admins` will have full ADMIN permissions, including
// the ability to assign/remove other users as ADMIN or INSTRUCTOR via the
// admin API.
const ROLE_ASSIGNMENTS = {
  // GitHub usernames or emails for super admin accounts
  admins: [
    'Hansonl0', // Primary super admin account
  ],
  // Optional: additional instructor-only accounts (non-admin)
  instructors: [
    // 'some-instructor-username',
  ],
};

async function main() {
  console.log('Starting seed...');

  // Assign admin roles
  for (const identifier of ROLE_ASSIGNMENTS.admins) {
    try {
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { username: identifier },
            { email: identifier },
          ],
        },
      });

      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { role: UserRole.ADMIN },
        });
        console.log(`✓ Assigned ADMIN role to ${user.username} (${user.email})`);
      } else {
        console.log(`✗ User not found: ${identifier} - they need to sign in first`);
      }
    } catch (error) {
      console.error(`Error assigning admin role to ${identifier}:`, error);
    }
  }

  // Assign instructor roles
  for (const identifier of ROLE_ASSIGNMENTS.instructors) {
    try {
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { username: identifier },
            { email: identifier },
          ],
        },
      });

      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { role: UserRole.INSTRUCTOR },
        });
        console.log(`✓ Assigned INSTRUCTOR role to ${user.username} (${user.email})`);
      } else {
        console.log(`✗ User not found: ${identifier} - they need to sign in first`);
      }
    } catch (error) {
      console.error(`Error assigning instructor role to ${identifier}:`, error);
    }
  }

  // Display all users and their roles
  console.log('\nCurrent users:');
  const allUsers = await prisma.user.findMany({
    select: {
      username: true,
      email: true,
      name: true,
      role: true,
    },
  });
  console.table(allUsers);

  console.log('\nSeed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
