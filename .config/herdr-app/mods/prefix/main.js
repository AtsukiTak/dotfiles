// herdr TUI の prefix モード（config.toml の prefix = "ctrl+space"）を再現する。
// keys.json の ctrl-space がこのポップアップを開き、次の 1 キーでコマンドを 1 つ実行して閉じる。
// Esc や割り当てのないキーは何もせずに閉じる。

import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { run, props, closeOverlay, theme } from "herdr";

const BINDINGS = [
  { keys: ["n"], label: "n", command: "space.next", about: "次のスペース" },
  { keys: ["p"], label: "p", command: "space.prev", about: "前のスペース" },
  { keys: ["ctrl-n"], label: "ctrl-n", command: "agent.next", about: "次のエージェント" },
  { keys: ["ctrl-p"], label: "ctrl-p", command: "agent.prev", about: "前のエージェント" },
  { keys: ["h"], label: "h", command: "pane.go", args: { direction: "left" }, about: "左のペイン" },
  { keys: ["j"], label: "j", command: "pane.go", args: { direction: "down" }, about: "下のペイン" },
  { keys: ["k"], label: "k", command: "pane.go", args: { direction: "up" }, about: "上のペイン" },
  { keys: ["l"], label: "l", command: "pane.go", args: { direction: "right" }, about: "右のペイン" },
  { keys: ["s"], label: "s", command: "pane.split", args: { direction: "down" }, about: "下に分割" },
  { keys: ["v"], label: "v", command: "pane.split", args: { direction: "right" }, about: "右に分割" },
];

// 修飾キー単体の押下ではポップアップを閉じない（ctrl-n の ctrl を押した瞬間など）。
const MODIFIER_KEYS = new Set(["control", "shift", "alt", "platform", "function", "capslock", "fn"]);

export default class Prefix extends View {
  init(_props, cx) {
    this.handle = cx.focus_handle();
    this.handle.focus();
    // 開いた直後にフォーカスが端末へ戻ることがあるため、もう一度取り直す（picker と同じ対処）。
    cx.timer.after(50, () => this.handle.focus());
  }

  close() {
    closeOverlay(props().overlay);
  }

  onKey(e, cx) {
    if (MODIFIER_KEYS.has(e.key)) return;
    cx.stop_propagation();
    const hit = BINDINGS.find((b) => b.keys.includes(e.keystroke));
    this.close();
    if (hit) run(hit.command, hit.args ?? {});
  }

  render(cx) {
    const t = theme();
    const row = (b) =>
      h_flex()
        .h(24)
        .gap(10)
        .items_center()
        .child(
          div()
            .w(76)
            .flex_none()
            .child(div().px(6).py(1).rounded(4).bg(t.raised).text_size(11).text_color(t.foreground).child(b.label)),
        )
        .child(div().flex_1().truncate().text_color(t.muted).child(b.about));

    return v_flex()
      .id("prefix")
      .track_focus(this.handle)
      .on_key_down((e, cx) => this.onKey(e, cx))
      .size_full()
      .min_h(0)
      .p(14)
      .gap(6)
      .bg(t.popover)
      .text_size(12)
      .child(
        h_flex()
          .items_center()
          .mb(4)
          .child(div().flex_1().text_size(13).font_semibold().text_color(t.foreground).child("ctrl-space"))
          .child(div().text_size(11).text_color(t.dim).child("Esc")),
      )
      .children(BINDINGS.map(row));
  }
}
