import { ConfirmModal } from "./ui/ConfirmModal";
// DEPLOY: shortSha only used by the paused rollback modal.
// import { shortSha } from "../lib/format";
import type { ProjectDetails } from "../hooks/useProjectDetails";

// The three lifecycle confirmation modals driven by the useProjectDetails
// controller: nap/fresh-start, rollback and snapshot restore.
export function ProjectConfirmModals({ d, projectName }: { d: ProjectDetails; projectName: string }) {
  return (
    <>
      {d.pending && (
        <ConfirmModal
          title={d.pending === "stop" ? `Stop “${projectName}”?` : `Restart “${projectName}”?`}
          body={
            d.pending === "stop"
              ? "This stops all containers in this project until started again."
              : "This restarts all containers in this project. Brief downtime may occur."
          }
          confirmLabel={d.pending === "stop" ? "Stop" : "Restart"}
          busy={d.busy}
          onClose={() => d.setPending(null)}
          onConfirm={() => void d.runLifecycle(d.pending ?? "stop")}
        />
      )}
      {/* DEPLOY: rollback re-runs a past launch — paused for now.
      {d.pendingRollback && (
        <ConfirmModal
          title={`Roll back to ${shortSha(d.pendingRollback.commitSha)}?`}
          body="This re-runs docker compose up for that launch's commit and records a new rollback deployment. Current containers will be replaced."
          confirmLabel="Roll back"
          busy={d.busy}
          onClose={() => d.setPendingRollback(null)}
          onConfirm={() => {
            const dep = d.pendingRollback;
            if (dep) void d.rollbackTo(dep);
          }}
        />
      )}
      */}
      {d.pendingRestore && (
        <ConfirmModal
          title="Restore this snapshot?"
          body="Live files in the deployment directory will be overwritten with the snapshot contents. Current state is not saved unless you snapshot first."
          confirmLabel="Restore snapshot"
          requireText="RESTORE"
          busy={d.busy}
          onClose={() => d.setPendingRestore(null)}
          onConfirm={() => {
            const b = d.pendingRestore;
            if (b) void d.restoreBackup(b);
          }}
        />
      )}
    </>
  );
}
