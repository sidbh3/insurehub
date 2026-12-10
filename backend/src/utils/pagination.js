function parsePagination(req) {
  const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '10', 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
}
function paginate(items, req) {
  const { page, limit, skip } = parsePagination(req);
  const total = items.length;
  return { data: items.slice(skip, skip + limit), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}
function parseSort(req, allowed = []) {
  const sort = req.query.sort || '';
  if (!sort) return null;
  const dir = sort.startsWith('-') ? -1 : 1;
  const field = sort.replace(/^-/, '');
  if (allowed.length && !allowed.includes(field)) return null;
  return { field, dir };
}
function applySort(items, req, allowed) {
  const s = parseSort(req, allowed);
  if (!s) return items;
  return [...items].sort((a, b) => {
    const av = a[s.field], bv = b[s.field];
    if (av == null) return 1; if (bv == null) return -1;
    return (av > bv ? 1 : av < bv ? -1 : 0) * s.dir;
  });
}
module.exports = { parsePagination, paginate, parseSort, applySort };
