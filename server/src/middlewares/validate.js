export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      const message = firstIssue?.message || 'Validation failed.';
      return res.status(400).json({ message });
    }

    // In Express 5, req.query is read-only; keep validated payloads on req.validated.
    req.validated = { ...req.validated, [source]: result.data };
    if (source === 'body') {
      req.body = result.data;
    }
    return next();
  };
}
