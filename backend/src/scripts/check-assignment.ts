import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAssignment() {
  const assignmentId = 'b4af97ae-4c85-4e03-b960-9ab3da7738e0';
  
  console.log('Checking assignment:', assignmentId);
  
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      module: {
        include: {
          course: {
            select: {
              instructorId: true,
              title: true,
            },
          },
        },
      },
    },
  });
  
  if (!assignment) {
    console.error('❌ Assignment not found!');
    return;
  }
  
  console.log('\n✅ Assignment found:');
  console.log('- ID:', assignment.id);
  console.log('- Title:', assignment.title);
  console.log('- Description:', assignment.description);
  console.log('- Has skeleton code:', !!assignment.skeletonCode);
  console.log('- Skeleton code length:', assignment.skeletonCode?.length || 0);
  console.log('- File name:', assignment.fileName || 'N/A');
  console.log('- Has repo template:', !!assignment.repoTemplate);
  console.log('- Repo template:', assignment.repoTemplate || 'N/A');
  console.log('- Course:', assignment.module.course.title);
  console.log('- Instructor ID:', assignment.module.course.instructorId);
  
  if (!assignment.skeletonCode && !assignment.repoTemplate) {
    console.error('\n❌ ERROR: Assignment has neither skeleton code nor repo template!');
    console.log('\nTo fix this:');
    console.log('1. Edit the assignment in the UI');
    console.log('2. Add either skeleton code OR a GitHub repository URL');
    console.log('3. Save the assignment');
    console.log('4. Try previewing again');
  } else {
    console.log('\n✅ Assignment has valid code/template');
  }
  
  await prisma.$disconnect();
}

checkAssignment().catch(console.error);
