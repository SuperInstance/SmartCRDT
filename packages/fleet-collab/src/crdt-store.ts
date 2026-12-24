/**
 * @file crdt-store.ts - Unified CRDT store for fleet collaboration
 * @module @lsi/fleet-collab/crdt-store
 *
 * Central store that combines all CRDT-based collaboration components.
 * Handles serialization, merging, and provides a unified interface.
 */

import { AgentId, TaskStatus, type FleetSummary, type MergeResult } from './types.js';
import { TaskBoard } from './task-board.js';
import { KnowledgeBase } from './knowledge-base.js';
import { FleetState } from './fleet-state.js';
import { MetricsAggregator } from './metrics.js';
import { ConfigRegistry } from './config-registry.js';
import { MembershipRegistry } from './membership.js';
import type { CollabEvent, EventListener } from './types.js';

/** Everything a store holds, as plain data */
export interface FleetExport {
  tasks: ReturnType<TaskBoard['exportState']>;
  knowledge: ReturnType<KnowledgeBase['exportState']>;
  fleetState: ReturnType<FleetState['exportState']>;
  metrics: ReturnType<MetricsAggregator['exportState']>;
  config: ReturnType<ConfigRegistry['exportState']>;
  membership: ReturnType<MembershipRegistry['exportState']>;
}

export class FleetCollabStore {
  readonly taskBoard: TaskBoard;
  readonly knowledgeBase: KnowledgeBase;
  readonly fleetState: FleetState;
  readonly metrics: MetricsAggregator;
  readonly config: ConfigRegistry;
  readonly membership: MembershipRegistry;

  private replicaId: AgentId;
  private globalListeners: Set<EventListener> = new Set();

  constructor(replicaId: AgentId) {
    this.replicaId = replicaId;
    this.taskBoard = new TaskBoard(replicaId);
    this.knowledgeBase = new KnowledgeBase(replicaId);
    this.fleetState = new FleetState(replicaId);
    this.metrics = new MetricsAggregator(replicaId);
    this.config = new ConfigRegistry(replicaId);
    this.membership = new MembershipRegistry(replicaId);

    // Forward all sub-component events to global listeners
    for (const sub of [this.taskBoard, this.knowledgeBase, this.fleetState, this.config, this.membership]) {
      sub.on((event: CollabEvent) => this.forwardEvent(event));
    }
  }

  // ------------------------------------------------------------------
  // UNIFIED MERGE
  // ------------------------------------------------------------------

  /** Merge another store's full state into this one */
  merge(other: FleetCollabStore): MergeResult {
    const before = this.getSnapshot();

    this.taskBoard.merge(other.taskBoard);
    this.knowledgeBase.merge(other.knowledgeBase);
    this.fleetState.merge(other.fleetState);
    this.metrics.merge(other.metrics);
    this.config.merge(other.config);
    this.membership.merge(other.membership);

    const after = this.getSnapshot();

    return {
      merged: true,
      conflictsDetected: 0,
      conflictsResolved: 0,
      keysAffected: Math.abs(after.totalAgents - before.totalAgents) +
        Math.abs(after.totalTasks - before.totalTasks) +
        Math.abs(after.totalKnowledgeEntries - before.totalKnowledgeEntries),
    };
  }

  // ------------------------------------------------------------------
  // FULL SNAPSHOT
  // ------------------------------------------------------------------

  getSnapshot(): FleetSummary {
    const tasks = this.taskBoard.getAllTasks();
    return this.fleetState.getSummary({
      totalTasks: tasks.length,
      pendingTasks: tasks.filter(t => t.status === TaskStatus.PENDING).length,
      inProgressTasks: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
      completedTasks: tasks.filter(t => t.status === TaskStatus.COMPLETED).length,
      totalKnowledgeEntries: this.knowledgeBase.size(),
      metricsCount: this.metrics.getMetricNames().length,
    });
  }

  /** Export entire store state */
  exportAll(): FleetExport & { replicaId: AgentId; exportedAt: number } {
    return {
      tasks: this.taskBoard.exportState(),
      knowledge: this.knowledgeBase.exportState(),
      fleetState: this.fleetState.exportState(),
      metrics: this.metrics.exportState(),
      config: this.config.exportState(),
      membership: this.membership.exportState(),
      replicaId: this.replicaId,
      exportedAt: Date.now(),
    };
  }

  /** Take over an exported state in place of what is here. To combine two, use `merge` */
  importAll(data: Partial<FleetExport>): void {
    if (data.tasks) this.taskBoard.importState(data.tasks);
    if (data.knowledge) this.knowledgeBase.importState(data.knowledge);
    if (data.fleetState) this.fleetState.importState(data.fleetState);
    if (data.metrics) this.metrics.importState(data.metrics);
    if (data.config) this.config.importState(data.config);
    if (data.membership) this.membership.importState(data.membership);
  }

  // ------------------------------------------------------------------
  // EVENTS
  // ------------------------------------------------------------------

  /** Subscribe to all events from all sub-components */
  onGlobal(listener: EventListener): () => void {
    this.globalListeners.add(listener);
    return () => this.globalListeners.delete(listener);
  }

  private forwardEvent(event: CollabEvent): void {
    for (const l of this.globalListeners) {
      try { l(event); } catch { /* swallow */ }
    }
  }

  getReplicaId(): AgentId {
    return this.replicaId;
  }
}
