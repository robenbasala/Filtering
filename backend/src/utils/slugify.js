export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function generateUniqueSlug(prisma, title, excludeId = null) {
  let base = slugify(title) || 'campaign';
  let slug = base;
  let counter = 1;

  while (true) {
    const existing = await prisma.campaign.findFirst({
      where: {
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
    });
    if (!existing) return slug;
    slug = `${base}-${counter}`;
    counter++;
  }
}
