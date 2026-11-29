/**
 * Centralized Express error handler preventing stack traces or internal details
 * from leaking to clients while returning clean 400/500 JSON responses.
 */
export function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err && err.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }

  if (err && err.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request payload is too large.' });
    return;
  }

  res.status(500).json({ error: 'Internal server error.' });
}
