// Records a Playwright page to a constant-frame-rate MP4 through Chrome's own
// screencast (JPEG frames with timestamps), at a much higher quality than
// Playwright's built-in video recorder.
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

export async function startRecording(page, framesDir, { width, height }) {
  rmSync(framesDir, { recursive: true, force: true });
  mkdirSync(framesDir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  let n = 0;
  cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
    const file = `f${String(n++).padStart(6, "0")}.jpg`;
    writeFileSync(join(framesDir, file), Buffer.from(data, "base64"));
    frames.push({ file, t: metadata.timestamp });
    try {
      await cdp.send("Page.screencastFrameAck", { sessionId });
    } catch {}
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 95, maxWidth: width, maxHeight: height, everyNthFrame: 1 });
  const marks = [];
  const t0 = Date.now() / 1000;
  return {
    /** Notes a named moment (seconds since the recording started). */
    mark(name) {
      marks.push({ name, t: Date.now() / 1000 - t0 });
    },
    async stop(outMp4, fps = 30) {
      await cdp.send("Page.stopScreencast");
      await new Promise((r) => setTimeout(r, 300));
      if (frames.length < 2) throw new Error("no frames recorded");
      // Concat list with each frame's real duration, so motion keeps real time.
      const start = frames[0].t;
      let list = "";
      for (let i = 0; i < frames.length; i++) {
        const next = frames[i + 1]?.t ?? frames[i].t + 1 / fps;
        list += `file '${frames[i].file}'\nduration ${(next - frames[i].t).toFixed(4)}\n`;
      }
      list += `file '${frames[frames.length - 1].file}'\n`;
      writeFileSync(join(framesDir, "list.txt"), list);
      const res = spawnSync(
        ffmpegPath,
        ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", join(framesDir, "list.txt"),
          "-vf", `fps=${fps},scale=${width}:${height}:flags=lanczos,format=yuv420p`,
          "-c:v", "libx264", "-preset", "medium", "-crf", "14", outMp4],
        { stdio: "inherit" },
      );
      if (res.status !== 0) throw new Error("ffmpeg failed");
      const seconds = frames[frames.length - 1].t - start;
      // Shift marks to the video's time base (first frame = 0).
      const offset = start - t0;
      const shifted = marks.map((m) => ({ ...m, t: +(m.t - offset).toFixed(2) }));
      writeFileSync(outMp4.replace(/\.mp4$/, ".marks.json"), JSON.stringify({ seconds, frames: frames.length, marks: shifted }, null, 1));
      rmSync(framesDir, { recursive: true, force: true });
      return { seconds, frames: frames.length, fps: frames.length / seconds };
    },
  };
}
