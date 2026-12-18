import React from "react";
import { createRoot } from "react-dom/client";
import { requestWorkspace } from "./source/reme_studio/client/src/workspace.ts";
import { HostContext } from "./source/reme_studio/workbench/src/host.ts";
import { NavigationProvider } from "./source/reme_studio/workbench/src/navigation.tsx";
import { TimelineLayout } from "./source/reme_studio/workbench/src/timeline.tsx";
import { mobileStack } from "./source/reme_studio/workbench/src/mobile/history.ts";
import { MobileLayout } from "./source/reme_studio/workbench/src/mobile/context.ts";
import MobileTimeline from "./source/reme_studio/workbench/src/mobile/timeline.tsx";
import DesktopTimeline from "./source/reme_studio/workbench/src/desktop/timeline.tsx";
import MobileKnowledge from "./source/reme_studio/workbench/src/mobile/knowledge.tsx";
import DesktopKnowledge from "./source/reme_studio/workbench/src/desktop/knowledge.tsx";
import "./source/reme_studio/workbench/src/style.css";
import "./source/reme_studio/workbench/src/materials.css";
import "./source/reme_studio/workbench/src/workspace.css";
import "./source/reme_studio/workbench/src/desktop/workbench.css";
import mobileStyles from "./source/reme_studio/workbench/src/mobile.css?inline";
import fixtures from "./responses.json";

const args = new URLSearchParams(window.name);
const mobile = args.get("platform") !== "desktop";
const language = "en";
document.documentElement.dataset.platform = mobile
  ? args.get("platform") || "android"
  : "web";
document.documentElement.dataset.theme = "light";
document.documentElement.dataset.view = "chat";
if (mobile) {
  const style = document.createElement("style");
  style.textContent = mobileStyles;
  document.head.append(style);
}
window.fixtureCount = Number(args.get("count") || "101");
window.calls = [];
const state = {
  activePage: "knowledge",
  connection: "connected",
  settings: { language },
  clientInfo: {
    jobs: ["list_tags", "list_tag_files", "list_workspace", "load_file"],
    daily_dir: "daily",
    digest_dir: "digest",
  },
};
const client = {
  async request(job, body) {
    const group = fixtures[window.fixtureCount];
    let response;
    if (job === "list_tags") response = group.tags;
    if (
      job === "list_tag_files" &&
      body.page_size === 100 &&
      body.tags.join() === "work"
    )
      response = group.pages[body.page - 1];
    if (job === "list_workspace") response = fixtures.list[body.path];
    if (job === "load_file") response = fixtures.load[body.path];
    if (!response) throw Error(JSON.stringify({ job, body }));
    window.calls.push({
      job,
      body,
      matched: response.answer.total_files,
      items: response.answer.items?.length,
      pages: response.answer.total_pages,
    });
    return structuredClone(response);
  },
};
const host = {
  workspace: (request) =>
    requestWorkspace(client, request, new AbortController().signal),
  action: async () => {},
};
createRoot(document.getElementById("root")).render(
  <HostContext.Provider value={host}>
    <NavigationProvider
      page="knowledge"
      onSelect={async () => {}}
      policy={mobile ? mobileStack : undefined}
    >
      <TimelineLayout.Provider
        value={mobile ? MobileTimeline : DesktopTimeline}
      >
        {mobile ? (
          <MobileLayout.Provider
            value={{ language, open: false, setOpen: () => {} }}
          >
            <div className="mobile-workbench">
              <div className="mobile-shell">
                <div className="mobile-screens">
                  <div
                    className="mobile-screen"
                    data-workspace-page="knowledge"
                    data-state="active"
                  >
                    <MobileKnowledge state={state} />
                  </div>
                </div>
              </div>
            </div>
          </MobileLayout.Provider>
        ) : (
          <div className="workspace-shell" style={{ "--rail-width": "0px" }}>
            <div className="workspace-content">
              <div
                className="workspace-page"
                data-state="active"
                data-workspace-page="knowledge"
              >
                <DesktopKnowledge state={state} />
              </div>
            </div>
          </div>
        )}
      </TimelineLayout.Provider>
    </NavigationProvider>
  </HostContext.Provider>,
);
