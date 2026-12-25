// Brauzer o'yinini Windows dasturi qilib ochadi. Hamma o'yin uchun bitta: nomi va slug'i package.json dan olinadi.
const { app, BrowserWindow, protocol, ipcMain, net, session } = require("electron");
const path = require("path"), fs = require("fs"), { pathToFileURL } = require("url");
const { productName } = require("./package.json");
const PAPKA = path.join(__dirname, "oyin"), sinov = process.argv.includes("--sinov");

// Ikki videokartali noutbukda kuchlisi tanlansin
app.commandLine.appendSwitch("force_high_performance_gpu");
if (sinov) {
  app.commandLine.appendSwitch("disable-features", "CalculateNativeWinOcclusion");
  app.commandLine.appendSwitch("disable-backgrounding-occluded-windows");
}
// O'yin natijasi shu papkada qoladi: %APPDATA%\<o'yin nomi>
app.setPath("userData", process.env.CHILLAK_SINOV_PAPKA || path.join(app.getPath("appData"), productName));
protocol.registerSchemesAsPrivileged([{ scheme: "chillak", privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
ipcMain.on("chiq", () => app.quit());
if (!app.requestSingleInstanceLock()) app.quit();

app.whenReady().then(() => {
  protocol.handle("chillak", (r) => {
    const f = path.normalize(path.join(PAPKA, decodeURIComponent(new URL(r.url).pathname)));
    if (!f.startsWith(PAPKA + path.sep)) return new Response("", { status: 403 });
    return net.fetch(pathToFileURL(f).toString());
  });
  // O'yin internetga chiqmaydi va hech qanday ruxsat so'ramaydi
  session.defaultSession.webRequest.onBeforeRequest({ urls: ["http://*/*", "https://*/*", "ws://*/*", "wss://*/*"] }, (_, javob) => javob({ cancel: true }));
  session.defaultSession.setPermissionRequestHandler((_, __, javob) => javob(false));
  const w = new BrowserWindow({
    width: 1280, height: 720, minWidth: 640, minHeight: 400, useContentSize: true, show: !sinov, fullscreen: !sinov, backgroundColor: "#2b3a38", autoHideMenuBar: true, title: productName,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false, devTools: false, backgroundThrottling: !sinov },
  });
  w.removeMenu();
  app.on("second-instance", () => { if (w.isMinimized()) w.restore(); w.focus(); });
  w.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  w.webContents.on("will-navigate", (e, u) => { if (!u.startsWith("chillak://")) e.preventDefault(); });
  w.webContents.on("before-input-event", (e, i) => {
    if (i.type === "keyDown" && i.key === "F11") { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); }
  });
  w.loadURL("chillak://oyin/index.html");
  if (sinov) tekshir(w);
});
app.on("window-all-closed", () => app.quit());

// "Jonli orol.exe" --sinov: ekranda ko'rinmasdan ochadi, natijani va rasmni CHILLAK_SINOV_PAPKA ga yozadi
async function tekshir(w) {
  const xato = [], js = (s) => w.webContents.executeJavaScript(s), kut = (ms) => new Promise((r) => setTimeout(r, ms));
  w.webContents.on("console-message", (e) => { if (e.level === "error") xato.push(e.message); });
  w.setPosition(-3000, 50); w.showInactive();
  await kut(9000);
  const natija = await js(`(async()=>{const t=performance.now();for(let i=0;i<60;i++)await new Promise(r=>requestAnimationFrame(r));
    const oldin=localStorage.getItem('sinov');localStorage.setItem('sinov','1');
    return{kadr_ms:+((performance.now()-t)/60).toFixed(1),oldingi_saqlash:oldin,dastur:!!window.dastur,yozuv:document.body.innerText.slice(0,300)}})()`).catch((e) => ({ xato: String(e) }));
  const joy = app.getPath("userData");
  fs.writeFileSync(path.join(joy, "sinov.png"), (await w.webContents.capturePage()).toPNG());
  fs.writeFileSync(path.join(joy, "sinov.json"), JSON.stringify({ ...natija, konsol_xato: xato }, null, 1));
  app.quit();
}
