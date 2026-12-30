// herdr TUI の prefix モード（config.toml の prefix = "ctrl+space"）を再現する。
// keys.json の ctrl-space がこのポップアップを開き、次の 1 キーでコマンドを 1 つ実行して閉じる。
// Esc や割り当てのないキーは何もせずに閉じる。

import { View, div } from "gpui-kit";
import { run, props, closeOverlay, theme } from "herdr";

const BINDINGS = {
  tab: ["tab.next"],
  "shift-tab": ["tab.prev"],
  n: ["space.next"],
  p: ["space.prev"],
  "ctrl-n": ["agent.next"],
  "ctrl-p": ["agent.prev"],
  h: ["pane.go", { direction: "left" }],
  j: ["pane.go", { direction: "down" }],
  k: ["pane.go", { direction: "up" }],
  l: ["pane.go", { direction: "right" }],
  "shift-h": ["pane.swap", { direction: "left" }],
  "shift-j": ["pane.swap", { direction: "down" }],
  "shift-k": ["pane.swap", { direction: "up" }],
  "shift-l": ["pane.swap", { direction: "right" }],
  s: ["pane.split", { direction: "down" }],
  v: ["pane.split", { direction: "right" }],
};

// 修飾キー単体の押下ではポップアップを閉じない（ctrl-n の ctrl を押した瞬間など）。
const MODIFIER_KEYS = new Set(["control", "shift", "alt", "platform", "function", "capslock", "fn"]);

export default class Prefix extends View {
  init(_props, cx) {
    this.handle = cx.focus_handle();
    this.handle.focus();
    // 開いた直後にフォーカスが端末へ戻ることがあるため、もう一度取り直す（picker と同じ対処）。
    cx.timer.after(50, () => this.handle.focus());
  }

  onKey(e, cx) {
    if (MODIFIER_KEYS.has(e.key)) return;
    cx.stop_propagation();
    closeOverlay(props().overlay);
    const hit = Object.hasOwn(BINDINGS, e.keystroke) ? BINDINGS[e.keystroke] : null;
    if (hit) run(hit[0], hit[1] ?? {});
  }

  render(cx) {
    const t = theme();
    return div()
      .id("prefix")
      .track_focus(this.handle)
      .on_key_down((e, cx) => this.onKey(e, cx))
      .size_full()
      .flex()
      .items_center()
      .justify_center()
      .bg(t.popover)
      .text_size(12)
      .text_color(t.muted)
      .child("ctrl-space");
  }
}
