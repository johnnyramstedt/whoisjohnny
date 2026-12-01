// Makes sure every request under /assets/cabin-crew/full/ goes through _middleware.js (the time lock).
// After the lock opens, the picture itself is served as a normal file.
export async function onRequest({ request, env }) {
  return env.ASSETS.fetch(request);
}
