/**
 * @file fleet-state.ts - CRDT-based fleet state tracking
 * @module @lsi/fleet-collab/fleet-state
 *
 * Tracks who's working on what, last seen times, capabilities, and agent status.
 * Uses an LWW-Map: an agent that was removed is back when it reports again.
 */

import {
  FleetMember, AgentId, AgentStatus,
  type CollabEvent, CollabEventType, type EventListener, type FleetSummary,
} from './types.js';
import { LWWMap } from './crdt-primitives.js';
import { GCounter } from './crdt-primitives.js';

type Serialized = ReturnType<LWWMap['toJSON']>;

export class FleetState {
  /** agentId -> LWWRegister<FleetMember> */
  private members: LWWMap = new LWWMap();
  /** G-Counter: heartbeats that each replica received */
  private heartbeats: GCounter = new GCounter();
  private listeners: Set<EventListener> = new Set();
  private replicaId: AgentId;

  constructor(replicaId: AgentId) {
    this.replicaId = replicaId;
  }

  /** Register or update an agent in the fleet */
  updateAgent(agentId: AgentId, updates: Partial<Pick<FleetMember, 'agentName' | 'status' | 'capabilities' | 'currentTask'>>): FleetMember {
    const existing = this.getMember(agentId);
    const now = Date.now();
    const member: FleetMember = {
      agentId,
      agentName: updates.agentName || existing?.agentName || agentId,
      status: updates.status || existing?.status || AgentStatus.ONLINE,
      capabilities: updates.capabilities || existing?.capabilities || [],
      currentTask: updates.currentTask ?? existing?.currentTask,
      lastSeen: now,
      joinedAt: existing?.joinedAt || now,
      metadata: existing?.metadata || {},
    };

    this.members.set(agentId, member, this.replicaId);
    this.heartbeats.increment(this.replicaId);

    const isNew = !existing;
    if (isNew) {
      this.emit({ type: CollabEventType.AGENT_JOINED, agentId, timestamp: now, payload: { member } });
    } else if (existing && existing.status !== member.status) {
      this.emit({ type: CollabEventType.AGENT_STATUS_CHANGED, agentId, timestamp: now, payload: { oldStatus: existing.status, newStatus: member.status } });
    }

    return member;
  }

  /** Record a heartbeat (just updates lastSeen) */
  heartbeat(agentId: AgentId, opts?: { status?: AgentStatus; currentTask?: string }): FleetMember | null {
    const existing = this.getMember(agentId);
    if (!existing) return null;

    const now = Date.now();
    const member: FleetMember = {
      ...existing,
      lastSeen: now,
      ...(opts?.status ? { status: opts.status } : {}),
      ...(opts?.currentTask !== undefined ? { currentTask: opts.currentTask } : {}),
    };
    this.members.set(agentId, member, this.replicaId);
    this.heartbeats.increment(this.replicaId);
    return member;
  }

  /** Remove an agent from the fleet */
  removeAgent(agentId: AgentId): void {
    this.members.delete(agentId, this.replicaId);
    this.emit({ type: CollabEventType.AGENT_LEFT, agentId, timestamp: Date.now(), payload: {} });
  }

  /** Mark agents as offline if they haven't been seen within threshold ms */
  evictStaleAgents(thresholdMs: number): string[] {
    const now = Date.now();
    const evicted: string[] = [];
    for (const m of this.getMembers()) {
      if (now - m.lastSeen > thresholdMs && m.status !== AgentStatus.OFFLINE) {
        // Not `updateAgent`: nobody has heard from it
        this.members.set(m.agentId, { ...m, status: AgentStatus.OFFLINE }, this.replicaId);
        this.emit({ type: CollabEventType.AGENT_STATUS_CHANGED, agentId: m.agentId, timestamp: now, payload: { oldStatus: m.status, newStatus: AgentStatus.OFFLINE } });
        evicted.push(m.agentId);
      }
    }
    return evicted;
  }

  // ------------------------------------------------------------------
  // QUERIES
  // ------------------------------------------------------------------

  getMember(agentId: AgentId): FleetMember | null {
    const val = this.members.get(agentId);
    if (val === undefined || val === null) return null;
    return val as FleetMember;
  }

  getMembers(): FleetMember[] {
    return this.members.entries_list()
      .map(([, v]) => v as FleetMember)
      .sort((a, b) => b.lastSeen - a.lastSeen);
  }

  getMembersByStatus(status: AgentStatus): FleetMember[] {
    return this.getMembers().filter(m => m.status === status);
  }

  getMembersByCapability(capability: string): FleetMember[] {
    return this.getMembers().filter(m => m.capabilities.includes(capability));
  }

  getOnlineAgents(): FleetMember[] {
    return this.getMembers().filter(m => m.status !== AgentStatus.OFFLINE && m.status !== AgentStatus.ERROR);
  }

  /** Find idle agents with the given capabilities */
  findAvailableAgents(requiredCapabilities: string[]): FleetMember[] {
    return this.getMembers().filter(m =>
      m.status === AgentStatus.IDLE &&
      requiredCapabilities.every(c => m.capabilities.includes(c))
    );
  }

  /** Check membership */
  isMember(agentId: AgentId): boolean {
    return this.members.has(agentId);
  }

  getMemberCount(): number {
    return this.members.size();
  }

  /** Get total heartbeat count */
  getTotalHeartbeats(): number {
    return this.heartbeats.value();
  }

  /** Generate a summary of the fleet state */
  getSummary(taskInfo?: Partial<FleetSummary>): FleetSummary {
    const members = this.getMembers();
    const onlineCount = members.filter(m => m.status === AgentStatus.ONLINE || m.status === AgentStatus.IDLE).length;
    const busyCount = members.filter(m => m.status === AgentStatus.BUSY).length;
    const idleCount = members.filter(m => m.status === AgentStatus.IDLE).length;

    return {
      totalAgents: members.length,
      onlineAgents: onlineCount,
      busyAgents: busyCount,
      idleAgents: idleCount,
      totalTasks: taskInfo?.totalTasks || 0,
      pendingTasks: taskInfo?.pendingTasks || 0,
      inProgressTasks: taskInfo?.inProgressTasks || 0,
      completedTasks: taskInfo?.completedTasks || 0,
      totalKnowledgeEntries: taskInfo?.totalKnowledgeEntries || 0,
      metricsCount: taskInfo?.metricsCount || 0,
    };
  }

  // ------------------------------------------------------------------
  // MERGE
  // ------------------------------------------------------------------

  merge(other: FleetState): void {
    this.members.merge(other.members);
    this.heartbeats.merge(other.heartbeats);
  }

  exportState(): { members: Serialized; heartbeats: Record<string, number> } {
    return {
      members: this.members.toJSON(),
      heartbeats: this.heartbeats.toJSON(),
    };
  }

  importState(data: { members: Serialized; heartbeats: Record<string, number> }): void {
    this.members = LWWMap.fromJSON(data.members);
    this.heartbeats = GCounter.fromJSON(data.heartbeats);
  }

  // ------------------------------------------------------------------
  // EVENTS
  // ------------------------------------------------------------------

  on(listener: EventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(event: CollabEvent): void {
    for (const l of this.listeners) {
      try { l(event); } catch { /* swallow */ }
    }
  }
}
