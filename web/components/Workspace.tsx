/**
 * @see https://react.dev/reference/react/useEffect
 * @see https://react.dev/reference/react/useDeferredValue
 */
"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { AppProvider } from "@/components/AppContext";
import { ConnectionScreen } from "@/components/ConnectionScreen";
import { WorkspaceScreen } from "@/components/WorkspaceScreen";
import { navigate, useAddress } from "@/lib/address";
import type { WorkspaceView } from "@/lib/board";
import { lastTeam, rememberTeam } from "@/lib/device-preferences";
import type { Locale } from "@/lib/locales";
import { buildView } from "@/lib/local-view";
import type { WorkspaceTexts } from "@/lib/messages";
import { boardPath, NEW_TASK_PARAM, parseAddress } from "@/lib/paths";
import {
  followWorkspace,
  startWorkspace,
  type StartResult,
} from "@/lib/workspace";
import { useWorkspace } from "@/lib/use-workspace";

/** First screen that the server rendered. */
export interface FirstScreen {
  address: string;
  view: WorkspaceView;
}

/** Properties of the working part. */
interface WorkspaceProps {
  locale: Locale;
  texts: WorkspaceTexts;
  /** Data from the server, or null on the page that opens without a connection. */
  first: FirstScreen | null;
}

/** Tells whether two addresses open the same screen. */
function isSamePlace(a: string, b: string): boolean {
  return JSON.stringify(parseAddress(a)) === JSON.stringify(parseAddress(b));
}

/**
 * Working part that lives on the device.
 *
 * - shows the screen of the server until the data on the device is as new
 * - then shows every address from the data on the device
 * - finds the user again if the data on the device has been erased
 * - opens the last team at the address without a team
 */
export function Workspace({ locale, texts, first }: WorkspaceProps) {
  const local = useWorkspace();
  const address = useAddress(first?.address ?? null);
  const [started, setStarted] = useState<StartResult | null>(null);

  const start = async (view: WorkspaceView | null) => {
    setStarted(await startWorkspace(view));
  };
  const startAgain = useEffectEvent(start);

  useEffect(() => {
    void startAgain(first?.view ?? null);
    const retry = () => void startAgain(null);
    window.addEventListener("online", retry);
    const stop = followWorkspace();
    return () => {
      window.removeEventListener("online", retry);
      stop();
    };
  }, [first]);

  const isErased = started === "ready" && !local.account;
  useEffect(() => {
    if (isErased) {
      void startAgain(null);
    }
  }, [isErased]);

  const { account } = local;
  const place = address === null ? null : parseAddress(address);
  const isChanged =
    first !== null && address !== null && !isSamePlace(first.address, address);
  const isMine = !first || account?.id === first.view.account.id;
  const isLocal =
    !first ||
    started !== null ||
    (isMine && local.queue.length > 0) ||
    isChanged;

  let view: WorkspaceView | null = null;
  if (!isLocal) {
    view = first.view;
  } else if (place && account && local.isLoaded && (isMine || started)) {
    view = buildView(local, account, place);
  }

  const home =
    view && place && !place.teamId && !place.isNewTeam && !place.isInvite
      ? (view.teams.find(({ id }) => id === lastTeam()) ?? view.teams.at(0))
      : undefined;
  const homePath =
    home &&
    boardPath(home.id, { [NEW_TASK_PARAM]: place?.query[NEW_TASK_PARAM] });
  useEffect(() => {
    if (homePath) {
      navigate(homePath, true);
    }
  }, [homePath]);

  const teamId = view?.team?.id;
  const title = view?.team ? `${view.team.name} — Kolas` : "Kolas";
  useEffect(() => {
    if (teamId) {
      rememberTeam(teamId);
    }
  }, [teamId]);
  useEffect(() => {
    document.title = title;
  }, [title]);

  if (place?.isInvite) {
    return (
      <ConnectionScreen
        texts={texts}
        isSignedOut={false}
        onRetry={() => window.location.reload()}
      />
    );
  }
  if (!view || !place) {
    const isStuck = started === "offline" || started === "signedOut";
    return isStuck && !account ? (
      <ConnectionScreen
        texts={texts}
        isSignedOut={started === "signedOut"}
        onRetry={() => void start(null)}
      />
    ) : null;
  }
  const isWaiting = view.teams.length === 0 && !first && started === null;
  if (homePath || isWaiting) {
    return null;
  }
  return (
    <AppProvider value={{ locale, texts, account: view.account }}>
      <WorkspaceScreen view={view} place={place} />
    </AppProvider>
  );
}
