// Ethiopia is UTC+3, so the queue resets at local midnight.
function today() {
  return new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
module.exports = { today };