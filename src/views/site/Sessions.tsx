import { lazy, Suspense, useState } from "react";
import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";

import type { SessionRef } from "../../data/products";
import { En } from "./parts";

const SessionPlayer = lazy(() => import("./SessionPlayer"));

/** Room for the terminal while its chunk and log load, so the page doesn't jump. */
const Placeholder = ({ rows }: { rows: number }) => (
  <Box aria-hidden sx={{ minHeight: rows * 19 + 90, borderRadius: "12px", border: "1px solid", borderColor: "divider", bgcolor: "background.paper" }} />
);

/** **One recorded session**, lazily: conversationjs and the log load with the page that plays it. */
export const Session = ({ session, rows = 18 }: { session: SessionRef; rows?: number }) => (
  <Suspense fallback={<Placeholder rows={rows} />}>
    <SessionPlayer key={session.path} path={session.path} title={session.title} rows={rows} />
  </Suspense>
);

/**
 * **Several recorded sessions as tabs** — a product's runs in order (plan,
 * implement, review): one plays at a time, the tab's label naming its step.
 * One session alone has no tabs.
 */
export const SessionTabs = ({ sessions, label, id }: { sessions: readonly SessionRef[]; label: string; id: string }) => {
  const [index, setIndex] = useState(0);
  if (sessions.length === 1) return <Session session={sessions[0]} />;
  const current = sessions[Math.min(index, sessions.length - 1)];
  return (
    <Box data-testid={`${id}-session-tabs`}>
      <Tabs value={index} onChange={(_event, next: number) => setIndex(next)} aria-label={label} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2, minHeight: 40 }}>
        {sessions.map((session, at) => (
          <Tab
            key={session.path}
            id={`${id}-tab-${at}`}
            aria-controls={`${id}-panel`}
            label={<En>{session.label}</En>}
            sx={{ minHeight: 40, textTransform: "none", fontWeight: 600 }}
          />
        ))}
      </Tabs>
      <Box role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${index}`}>
        <Session session={current} />
      </Box>
    </Box>
  );
};
