/**
 * Keeps the tests on this machine. A test that needs an answer from a service replaces `fetch`
 * or starts a server on localhost. One that forgets gets an error at once, where it would
 * otherwise send its data out, and pass or fail with the speed of somebody else's server.
 * ALLOW_NETWORK=1 lifts this, for the test that needs OpenAI.
 */

const local = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/;
const { fetch } = globalThis;

globalThis.fetch = async (input, init) => {
  const { hostname, protocol } = new URL(input instanceof Request ? input.url : input);
  if (protocol.startsWith('http') && !local.test(hostname) && !process.env.ALLOW_NETWORK) {
    throw new TypeError(`fetch failed: tests may not reach ${hostname} (tests/setup/no-network.mjs)`);
  }
  return fetch(input, init);
};
