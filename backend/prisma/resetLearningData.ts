import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Resetting course/module/assignment/submission data...');

  // Deleting courses will cascade to modules, assignments, submissions,
  // enrollments, grading rubrics/results, etc., because of onDelete: Cascade
  // defined in schema.prisma.
  const deleted = await prisma.course.deleteMany({});

  console.log(`Deleted ${deleted.count} courses (and related modules/assignments/submissions).`);
}

main()
  .catch((err) => {
    console.error('Error while resetting learning data:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
