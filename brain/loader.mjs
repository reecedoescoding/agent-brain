// Runs on every page (tiny). Mounts the 3D brain only when the page has #brain-root, and
// disposes it before Quartz swaps the page (it navigates without full reloads).
let current = null // { root, mod }
let loading = null

function webglOk() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl")
    gl?.getExtension("WEBGL_lose_context")?.loseContext() // don't hold one of the browser's few contexts
    return !!gl
  } catch {
    return false
  }
}

async function check() {
  const root = document.getElementById("brain-root")
  if (!root || (current && current.root === root) || loading === root) return
  if (current) stop()
  if (!webglOk()) {
    root.classList.add("brain-off")
    return
  }
  loading = root
  try {
    const mod = await import(/* @vite-ignore */ new URL("./main.js", import.meta.url).href)
    if (document.getElementById("brain-root") !== root) return // navigated away meanwhile
    await mod.mount(root)
    current = { root, mod }
  } catch (e) {
    console.error("brain: could not start", e)
    root.classList.add("brain-off")
  } finally {
    loading = null
  }
}

function stop() {
  if (!current) return
  try {
    current.mod.unmount()
  } catch (e) {
    console.error("brain: could not stop", e)
  }
  current = null
}

document.addEventListener("prenav", stop)
document.addEventListener("nav", check)
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", check)
else check()
