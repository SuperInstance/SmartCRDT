import { afterEach, describe, expect, it, vi } from 'vitest';
import { FleetCollabStore, FleetHttpApi, LWWMap, TaskPriority } from '../index.js';

/** The same numbers in every run */
function chance(seed: number) {
  let s = seed;
  return (n: number) => {
    s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x6d2b79f5;
    return ((s ^ (s >>> 12)) >>> 0) % n;
  };
}

const view = (store: FleetCollabStore) => {
  const by = <T>(key: (item: T) => string, items: T[]) => items.sort((a, b) => (key(a) < key(b) ? -1 : 1));
  return {
    tasks: by(t => t.id, store.taskBoard.getAllTasks()),
    config: store.config.getAll().sort(),
    fleet: by(m => m.agentId, store.fleetState.getMembers()),
    fleetIds: ['x', 'y', 'z'].map(id => store.fleetState.isMember(id)),
    heartbeats: store.fleetState.getTotalHeartbeats(),
    members: by(m => m.agentId, store.membership.getAllMemberInfo()),
    memberIds: store.membership.getMembers().sort(),
    done: store.metrics.getGValue('done'),
    perAgent: store.metrics.getGPerAgent('done'),
    depth: store.metrics.getPnValue('depth'),
  };
};
/** As it arrives from the network */
const received = (store: FleetCollabStore) => {
  const copy = new FleetCollabStore('copy');
  copy.importAll(JSON.parse(JSON.stringify(store.exportAll())));
  return copy;
};

afterEach(() => {
  vi.useRealTimers();
});

describe('replicas that have seen the same', () => {
  it('show the same, whatever order it came in, however often, with clocks that differ', () => {
    vi.useFakeTimers();
    for (let seed = 1; seed <= 150; seed++) {
      const r = chance(seed);
      const stores = ['a', 'b', 'c'].map(id => new FleetCollabStore(id));
      const skew = [0, r(4), 1000 * r(3)];
      let [beats, done, depth] = [0, 0, 0];
      stores[0].taskBoard.createTask('t', '', TaskPriority.LOW, { id: 't1' });

      for (let step = 0; step < 40; step++) {
        const at = r(3);
        const store = stores[at];
        vi.setSystemTime(1_000_000 + Math.floor(step / 6) + skew[at]); // Often within the same millisecond
        const agent = ['x', 'y', 'z'][r(3)];
        const actions = [
          () => store.config.set(`k${r(2)}`, r(5)),
          () => store.config.delete(`k${r(2)}`),
          () => store.taskBoard.claimTask('t1', agent),
          () => store.taskBoard.completeTask('t1', agent, String(step)),
          () => void (store.fleetState.updateAgent(agent, { currentTask: String(step) }), beats++),
          () => store.fleetState.heartbeat(agent) && beats++,
          () => store.fleetState.removeAgent(agent),
          () => store.membership.join(agent, { displayName: String(step) }),
          () => store.membership.leave(agent),
          () => void (store.metrics.increment('done'), done++),
          () => void (store.metrics.recordIncrement('done', agent), done++),
          () => void (store.metrics.incrementPn('depth', 3), store.metrics.decrementPn('depth'), (depth += 2)),
          () => store.merge(received(stores[r(3)])),
          () => store.merge(stores[r(3)]),
        ];
        actions[r(actions.length)]();
      }
      for (let round = 0; round < 3; round++) {
        for (const x of stores) for (const y of stores) x.merge(received(y));
      }
      const [a, b, c] = stores.map(view);
      expect(b, `seed ${seed}`).toEqual(a);
      expect(c, `seed ${seed}`).toEqual(a);
      expect([a.heartbeats, a.done, a.depth], `seed ${seed}`).toEqual([beats, done, depth]);
    }
  });

  it('keep a change that was made after seeing another, even by a slow clock', () => {
    vi.useFakeTimers();
    const [ahead, behind] = [new FleetCollabStore('ahead'), new FleetCollabStore('behind')];
    vi.setSystemTime(9000);
    ahead.config.set('level', 'old');
    behind.merge(ahead);
    vi.setSystemTime(5000);
    behind.config.set('level', 'new');
    ahead.merge(behind);
    behind.merge(received(ahead));
    expect([ahead.config.get('level'), behind.config.get('level')]).toEqual(['new', 'new']);
  });

  it('do not share objects: changing one leaves the other alone', () => {
    const [a, b] = [new FleetCollabStore('a'), new FleetCollabStore('b')];
    a.membership.join('x', { roles: ['worker'] });
    a.config.set('list', [1]);
    b.merge(a);
    a.membership.getMemberInfo('x')!.roles.push('boss');
    (a.config.get('list') as number[]).push(2);
    expect(b.membership.getMemberInfo('x')!.roles).toEqual(['worker']);
    expect(b.config.get('list')).toEqual([1]);
  });
});

it('marks a silent agent as offline without pretending to have heard from it', () => {
  vi.useFakeTimers({ now: 1000 });
  const { fleetState } = new FleetCollabStore('a');
  fleetState.updateAgent('x', {});
  vi.setSystemTime(100_000);
  expect(fleetState.evictStaleAgents(5000)).toEqual(['x']);
  expect(fleetState.getMember('x')).toMatchObject({ status: 'offline', lastSeen: 1000 });
  expect(fleetState.getTotalHeartbeats()).toBe(1);
});

it('counts knowledge and metrics in its summary', () => {
  const store = new FleetCollabStore('a');
  store.metrics.increment('m');
  store.knowledgeBase.contribute({ title: 't', content: '', category: 'c', createdBy: 'a', tags: [], confidence: 1, metadata: {} });
  expect(store.getSnapshot()).toMatchObject({ totalKnowledgeEntries: 1, metricsCount: 1 });
});

it('refuses amounts that are not numbers, which would spoil a counter for everybody', () => {
  const { metrics } = new FleetCollabStore('a');
  for (const amount of [NaN, Infinity, -1, '5' as unknown as number]) {
    expect(() => metrics.increment('m', amount)).toThrow();
    expect(() => metrics.decrementPn('m', amount)).toThrow();
  }
});

it('does not take a key of a map for one of the object', () => {
  const map = new LWWMap();
  map.set('__proto__', { a: 1 }, 'n');
  const copy = LWWMap.fromJSON(JSON.parse(JSON.stringify(map.toJSON())));
  expect(copy.get('__proto__')).toEqual({ a: 1 });
});

describe('the HTTP server', () => {
  it('listens to this machine only, unless told otherwise, and on a free port if asked', async () => {
    const api = new FleetHttpApi({ store: new FleetCollabStore('a'), port: 0 });
    await api.start();
    expect(api.getAddress()).toMatchObject({ address: '127.0.0.1' });
    expect(api.getPort()).toBeGreaterThan(0);

    const taken = new FleetHttpApi({ store: new FleetCollabStore('b'), port: api.getPort() });
    await expect(taken.start()).rejects.toThrow('EADDRINUSE');

    const post = (body: string) => fetch(`http://127.0.0.1:${api.getPort()}/task/create`, { method: 'POST', body });
    expect((await post('{')).status).toBe(400);
    expect((await post(`"${'x'.repeat(11_000_000)}"`)).status).toBe(413);
    await api.stop();
  });
});
