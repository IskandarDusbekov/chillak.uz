const { contextBridge, ipcRenderer } = require("electron");
// O'yin shu bor-yo'qligiga qarab "O'yindan chiqish" tugmasini ko'rsatadi
contextBridge.exposeInMainWorld("dastur", { chiq: () => ipcRenderer.send("chiq") });
