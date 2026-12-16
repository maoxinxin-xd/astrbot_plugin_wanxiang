import { DatabaseSync } from "node:sqlite";
import {
	ClientRequestConflictError,
	type ListFilter,
	type Store,
	type StoreUpdateOptions,
	type TaskRecord,
	type TaskStatus,
} from "@miragari/async-exec";

// Single Worker, synchronous SQLite. Keep large base64 payloads out of index scans.
export class TaskStore implements Store {
	db: DatabaseSync;
	constructor(file: string) {
		this.db = new DatabaseSync(file);
		this.db.exec(`CREATE TABLE IF NOT EXISTS tasks(
      id TEXT PRIMARY KEY,cap TEXT,scenario TEXT,request TEXT,status TEXT,created INTEGER,finished INTEGER,data TEXT,
      UNIQUE(cap,scenario,request));
      CREATE TABLE IF NOT EXISTS settings(id TEXT PRIMARY KEY,data TEXT)`);
	}
	save(id: string, value: unknown) {
		this.db.prepare("INSERT OR REPLACE INTO settings VALUES(?,?)").run(id, JSON.stringify(value));
	}
	read(id: string) {
		const row = this.db.prepare("SELECT data FROM settings WHERE id=?").get(id);
		return row ? JSON.parse(String(row.data)) : undefined;
	}
	insert(t: TaskRecord) {
		if (t.clientRequestId !== undefined && this.findByClientRequestId(t.capabilityId, t.clientRequestId, t.scenario))
			throw new ClientRequestConflictError(t.capabilityId, t.clientRequestId, t.scenario);
		this.db
			.prepare("INSERT INTO tasks VALUES(?,?,?,?,?,?,?,?)")
			.run(
				t.id,
				t.capabilityId,
				t.scenario ?? "",
				t.clientRequestId ?? null,
				t.status,
				t.createdAt,
				t.finishedAt ?? null,
				JSON.stringify(t),
			);
	}
	private one(where: string, ...params: string[]): TaskRecord | undefined {
		const row = this.db.prepare("SELECT data FROM tasks WHERE " + where).get(...params);
		return row && JSON.parse(String(row.data));
	}
	get(id: string) {
		return this.one("id=?", id);
	}
	findByClientRequestId(cap: string, key: string, scenario = "") {
		return this.one("cap=? AND scenario=? AND request=?", cap, scenario, key);
	}
	update(id: string, patch: Partial<Omit<TaskRecord, "id">>, opts?: StoreUpdateOptions) {
		const t = this.get(id);
		if (
			!t ||
			(opts?.onlyIfStatusIn?.length && !opts.onlyIfStatusIn.includes(t.status)) ||
			(opts?.onlyIfSubmitting !== undefined && t.submitting !== opts.onlyIfSubmitting) ||
			(opts?.onlyIfNextPollAtLte !== undefined && t.nextPollAt !== undefined && t.nextPollAt > opts.onlyIfNextPollAtLte)
		)
			return;
		const next = { ...t, ...patch };
		const data = JSON.stringify(next);
		this.db
			.prepare("UPDATE tasks SET data=?,status=?,finished=? WHERE id=?")
			.run(data, next.status, next.finishedAt ?? null, id);
		return JSON.parse(data) as TaskRecord;
	}
	listByStatuses(statuses: TaskStatus[]): TaskRecord[] {
		if (!statuses.length) return [];
		return this.db
			.prepare("SELECT data FROM tasks WHERE status IN (" + statuses.map(() => "?").join(",") + ") ORDER BY created,id")
			.all(...statuses)
			.map((r) => JSON.parse(String(r.data)));
	}
	list(f: ListFilter = {}) {
		const items: TaskRecord[] = [];
		const limit = Math.max(1, Math.min(f.limit ?? 50, 500));
		const [time, id] = f.cursor?.split("|") ?? [];
		if (f.cursor && (!id || !Number.isFinite(Number(time)))) throw Error("Invalid cursor");
		for (const row of this.db
			.prepare("SELECT data FROM tasks WHERE created < ? OR (created=? AND id<?) ORDER BY created DESC,id DESC")
			.iterate(Number(time ?? Number.MAX_SAFE_INTEGER), Number(time ?? Number.MAX_SAFE_INTEGER), id ?? "")) {
			const t: TaskRecord = JSON.parse(String(row.data));
			if (f.status && !(Array.isArray(f.status) ? f.status : [f.status]).includes(t.status)) continue;
			if (f.capabilityId && f.capabilityId !== t.capabilityId) continue;
			if (Object.entries(f.scope ?? {}).some(([k, v]) => t.scope?.[k] !== v)) continue;
			if (items.length === limit) {
				const last = items[limit - 1];
				return { items, nextCursor: last.createdAt + "|" + last.id };
			}
			items.push(t);
		}
		return { items };
	}
	deleteFinishedBefore(ts: number) {
		return Number(this.db.prepare("DELETE FROM tasks WHERE finished<? AND status!='unknown'").run(ts).changes);
	}
	close() {
		this.db.close();
	}
}
