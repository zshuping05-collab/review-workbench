const { prisma } = require("..")

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "owner@review-workbench.local" },
    update: { name: "Default Owner" },
    create: {
      email: "owner@review-workbench.local",
      name: "Default Owner",
    },
  })

  const existingWorkspace = await prisma.workspace.findFirst({
    where: { name: "Default Workspace" },
  })

  const workspace = existingWorkspace
    ? await prisma.workspace.update({
        where: { id: existingWorkspace.id },
        data: { ownerId: user.id },
      })
    : await prisma.workspace.create({
        data: {
          name: "Default Workspace",
          ownerId: user.id,
        },
      })

  console.log(
    JSON.stringify(
      {
        user: { id: user.id, email: user.email },
        workspace: { id: workspace.id, name: workspace.name },
      },
      null,
      2,
    ),
  )
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
