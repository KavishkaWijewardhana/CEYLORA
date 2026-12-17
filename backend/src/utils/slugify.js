import crypto from 'node:crypto';

export const toSlug = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

export const generateUniqueSlug = async (Model, baseText, excludeId = null) => {
  const base = toSlug(baseText) || 'listing';
  let candidate = base;
  let exists = await Model.findOne({
    slug: candidate,
    ...(excludeId && { _id: { $ne: excludeId } }),
  })
    .select('_id')
    .lean();

  if (exists) {
    const suffix = crypto.randomBytes(3).toString('hex');
    candidate = `${base}-${suffix}`;
  }
  return candidate;
};
