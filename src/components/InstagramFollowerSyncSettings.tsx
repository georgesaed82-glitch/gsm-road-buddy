import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  checkFollowerFeedNow,
  connectFollowerFeed,
  getFollowerSyncStatus,
  removeFollowerFeed,
  type FollowerSyncStatus,
} from "@/lib/instagram-followers.functions";

const STATUS_KEY = ["instagram-follower-sync-status"];
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "never");
const number = new Intl.NumberFormat("en-GB");

/** One-time owner setup for the automatic Instagram follower count (Behold JSON feed). */
export function InstagramFollowerSyncSettings() {
  const qc = useQueryClient();
  const statusFn = useServerFn(getFollowerSyncStatus);
  const connectFn = useServerFn(connectFollowerFeed);
  const checkFn = useServerFn(checkFollowerFeedNow);
  const removeFn = useServerFn(removeFollowerFeed);
  const { data: status } = useQuery({ queryKey: STATUS_KEY, queryFn: () => statusFn() });
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState<"connect" | "check" | "remove" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async (kind: "connect" | "check" | "remove", action: () => Promise<{ ok: true; status: FollowerSyncStatus } | { ok: false; error: string }>, done: string) => {
    setBusy(kind);
    setProblem(null);
    try {
      const result = await action();
      if (!result.ok) {
        setProblem(result.error);
        return;
      }
      qc.setQueryData(STATUS_KEY, result.status);
      await qc.invalidateQueries({ queryKey: ["instagram-followers-synced"] });
      if (kind === "connect") setUrl("");
      if (result.status.error) setProblem(result.status.error);
      else toast.success(done);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="mt-2 rounded-xl border border-border bg-muted/40 p-4" aria-labelledby="follower-sync-heading" data-testid="follower-sync">
      <h3 id="follower-sync-heading" className="font-display text-lg">Automatic Instagram follower count</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Shows the current follower count for @gsm_driving_school_ on Home and Videos, checked about every {status?.refreshHours ?? 6} hours. An explicitly entered manual number above is shown until the first successful check. Otherwise no number is shown.
      </p>

      {status && !status.profileMatches && (
        <p className="mt-3 text-sm font-medium text-destructive">The Instagram URL above is not @gsm_driving_school_, so the automatic count is not shown.</p>
      )}

      {status?.configured ? (
        <div className="mt-4 space-y-3">
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2" data-testid="follower-sync-status">
            <div><dt className="text-muted-foreground">Status</dt><dd className="font-semibold">{status.error ? "Last check failed — showing the last good count" : "Working"}</dd></div>
            <div><dt className="text-muted-foreground">Count shown</dt><dd className="font-semibold">{status.count === null ? "No successful check yet" : `${number.format(status.count)} followers`}</dd></div>
            <div><dt className="text-muted-foreground">Last successful check</dt><dd className="font-semibold">{when(status.syncedAt)}</dd></div>
            <div><dt className="text-muted-foreground">Next check</dt><dd className="font-semibold">{status.nextCheckAt ? `On the first visit after ${when(status.nextCheckAt)}` : "On the next visit"}</dd></div>
            <div><dt className="text-muted-foreground">Feed</dt><dd className="font-semibold">{status.feedHint}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={busy !== null} onClick={() => run("check", () => checkFn(), "Follower count checked")}>
              {busy === "check" ? "Checking…" : "Check now"}
            </Button>
            <Button type="button" variant="outline" disabled={busy !== null} onClick={() => run("remove", () => removeFn(), "Automatic count removed")}>
              {busy === "remove" ? "Removing…" : "Remove automatic count"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Create a free account at behold.so and connect the @gsm_driving_school_ Instagram account.</li>
            <li>Add a feed, choose <strong>JSON</strong> as the type, and leave its domain whitelist blank.</li>
            <li>Copy the feed URL (it starts with https://feeds.behold.so/) and paste it here.</li>
          </ol>
          <div>
            <Label htmlFor="follower-feed-url">Behold feed URL</Label>
            <Input id="follower-feed-url" className="mt-1" type="url" inputMode="url" autoComplete="off" placeholder="https://feeds.behold.so/…" value={url} onChange={(e) => setUrl(e.target.value)} />
          </div>
          <Button type="button" disabled={busy !== null || url.trim() === ""} onClick={() => run("connect", () => connectFn({ data: { url } }), "Automatic follower count is on")}>
            {busy === "connect" ? "Checking feed…" : "Verify & save"}
          </Button>
        </div>
      )}

      <p className="mt-3 text-sm font-medium text-destructive" role="alert" aria-live="polite">{problem}</p>
    </section>
  );
}
