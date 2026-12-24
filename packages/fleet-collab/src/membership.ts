/**
 * @file membership.ts - CRDT-based fleet membership using OR-Set
 * @module @lsi/fleet-collab/membership
 *
 * Tracks which agents are part of the fleet using an OR-Set,
 * which handles concurrent join/leave operations correctly.
 */

import { AgentId, type CollabEvent, CollabEventType, type EventListener } from './types.js';
import { LWWMap, ORSet } from './crdt-primitives.js';

export interface MembershipInfo {
  agentId: AgentId;
  displayName: string;
  roles: string[];
  joinedAt: number;
  metadata: Record<string, unknown>;
}

interface MembershipState {
  memberSet: ReturnType<ORSet<string>['toJSON']>;
  memberData: ReturnType<LWWMap['toJSON']>;
}

export class MembershipRegistry {
  /** OR-Set of agent IDs */
  private memberSet: ORSet<string> = new ORSet();
  /** LWW data per agent */
  private memberData: LWWMap = new LWWMap();
  private listeners: Set<EventListener> = new Set();
  private replicaId: AgentId;

  constructor(replicaId: AgentId) {
    this.replicaId = replicaId;
  }

  /** Add an agent to the fleet */
  join(agentId: AgentId, opts?: { displayName?: string; roles?: string[]; metadata?: Record<string, unknown> }): MembershipInfo {
    this.memberSet.add(agentId, this.replicaId);
    const info: MembershipInfo = {
      agentId,
      displayName: opts?.displayName || agentId,
      roles: opts?.roles || [],
      joinedAt: Date.now(),
      metadata: opts?.metadata || {},
    };
    this.memberData.set(agentId, info, this.replicaId);
    this.emit({ type: CollabEventType.AGENT_JOINED, agentId, timestamp: info.joinedAt, payload: { info } });
    return info;
  }

  /** Remove an agent from the fleet */
  leave(agentId: AgentId): void {
    this.memberSet.remove(agentId);
    // The data stays: somebody else may be adding the agent again right now
    this.emit({ type: CollabEventType.AGENT_LEFT, agentId, timestamp: Date.now(), payload: {} });
  }

  /** Check if an agent is a member */
  isMember(agentId: AgentId): boolean {
    return this.memberSet.has(agentId);
  }

  /** Get all member IDs */
  getMembers(): string[] {
    return this.memberSet.values();
  }

  /** Get membership info for an agent */
  getMemberInfo(agentId: AgentId): MembershipInfo | undefined {
    return this.isMember(agentId) ? (this.memberData.get(agentId) as MembershipInfo | undefined) : undefined;
  }

  /** Get all membership info */
  getAllMemberInfo(): MembershipInfo[] {
    const result: MembershipInfo[] = [];
    for (const agentId of this.memberSet.values()) {
      const info = this.getMemberInfo(agentId);
      if (info) result.push(info);
    }
    return result;
  }

  /** Find members with a specific role */
  getMembersByRole(role: string): MembershipInfo[] {
    return this.getAllMemberInfo().filter(m => m.roles.includes(role));
  }

  /** Find members with a specific capability (stored in metadata) */
  getMembersWithCapability(capability: string): MembershipInfo[] {
    return this.getAllMemberInfo().filter(m =>
      (m.metadata.capabilities as string[] | undefined)?.includes(capability)
    );
  }

  /** Member count */
  size(): number {
    return this.memberSet.size();
  }

  // ------------------------------------------------------------------
  // MERGE
  // ------------------------------------------------------------------

  merge(other: MembershipRegistry): void {
    // Merge OR-Set handles concurrent add/remove correctly
    this.memberSet.merge(other.memberSet);
    this.memberData.merge(other.memberData);
  }

  exportState(): MembershipState {
    return {
      memberSet: this.memberSet.toJSON(),
      memberData: this.memberData.toJSON(),
    };
  }

  importState(data: MembershipState): void {
    this.memberSet = ORSet.fromJSON(data.memberSet);
    this.memberData = LWWMap.fromJSON(data.memberData);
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
