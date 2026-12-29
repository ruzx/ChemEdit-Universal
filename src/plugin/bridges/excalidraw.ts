// ExcalidrawBridge.ts — ported from ChemEdit 1.x, now backed by the built-in editor
import { Notice, TFile, ItemView, setIcon } from 'obsidian';
import { askOnline, openOnline } from '../net';
import type ChemEditPlugin from '../main';
import { extractDataFromSvg } from '../svgmeta';
import { textForFile } from '../chemfiles';
import { fileStamp } from "../dates";
import { excalidrawOf, excalidrawFileOf, iupacOf, type ExElement } from "./types";


export function initExcalidrawBridge(plugin: ChemEditPlugin) {
    plugin.registerEvent(plugin.app.workspace.on('layout-change', () => injectExcalidrawUI(plugin)));
    plugin.registerEvent(plugin.app.workspace.on('active-leaf-change', () => injectExcalidrawUI(plugin)));
    window.setTimeout(() => injectExcalidrawUI(plugin), 1000);
}

function injectExcalidrawUI(plugin: ChemEditPlugin) {
    const view = plugin.app.workspace.getActiveViewOfType(ItemView);
    if (!view || view.getViewType() !== "excalidraw") return;

    const container = view.containerEl;
    const excalidrawUI = container.querySelector('.excalidraw');
    if (!excalidrawUI) return;

    let toolsContainer = container.querySelector<HTMLElement>('.chemedit-excalidraw-tools');
    if (!toolsContainer) {
        const tools = createDiv({ cls: 'chemedit-excalidraw-tools ce-bridge-tools' });
        toolsContainer = tools;
        excalidrawUI.appendChild(tools);

        const createBtn = (iconName: string, title: string, isMain: boolean, onClick: () => void | Promise<void>) => {
            const btn = createEl('button', { cls: isMain ? 'ce-bridge-btn is-main' : 'ce-bridge-btn' });
            btn.title = title;
            setIcon(btn, iconName);
            btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); void onClick(); };
            tools.appendChild(btn);
        };

        // THE TOOLBAR
        createBtn("hexagon", "Draw Structure (Select text like 'Aspirin' first to auto-convert)", true, () => handleAction(plugin, view, 'draw'));
        createBtn("info", "Extract Properties & IUPAC Name", false, () => handleAction(plugin, view, 'props'));
        createBtn("copy", "Copy SMILES to Clipboard", false, () => handleAction(plugin, view, 'copy'));
        createBtn("globe", "Search molecule on PubChem", false, () => handleAction(plugin, view, 'web'));
    }

    if (!container.dataset.chemeditDblClick) {
        container.dataset.chemeditDblClick = "true";
        container.addEventListener('dblclick', (e) => {
            const ea = excalidrawOf(plugin.app);
            if (!ea) return;
            ea.setView(view);

            window.setTimeout(() => {
                const selected = ea.getViewSelectedElements();
                if (selected.length === 1 && selected[0].type === "image") {
                    void handleAction(plugin, view, 'draw', true, selected[0]);
                }
            }, 50);
        }, true);
    }
}

async function handleAction(plugin: ChemEditPlugin, view: ItemView, actionType: 'draw'|'props'|'copy'|'web', isDblClick = false, targetEl: ExElement | null = null) {
    const ea = excalidrawOf(plugin.app);
    if (!ea) { new Notice("Excalidraw API not found."); return; }
    ea.setView(view);

    const selected = ea.getViewSelectedElements();
    let initialData = "";
    let tfile: TFile | null = null;
    let elementToUpdate = targetEl;
    let isEdit = isDblClick;

    if (!isDblClick && selected.length === 1) {
        const sel = selected[0];
        if (sel.type === "text" && actionType === 'draw') {
            const textVal = (sel.text ?? "").trim();
            new Notice("Resolving Structure from Web...");
            let smi = textVal;
            if (!/^[A-Za-z0-9@+\-[\]()\\/=#%]+$/.test(textVal) || !/[CNOcno]/.test(textVal)) {
                try {
                    if (!plugin.settings.nameLookup) throw new Error('off');
                    const opsin = await askOnline(`https://opsin.ch.cam.ac.uk/opsin/${encodeURIComponent(textVal)}.smi`);
                    if (opsin.status === 200) smi = opsin.text.trim();
                } catch { /* offline, or online look-ups are switched off */ }
            }
            initialData = smi;
        } 
        else if (sel.type === "image") {
            elementToUpdate = sel;
            isEdit = true;
        }
    }

    if (isEdit && elementToUpdate) {
        const excalidrawFile = excalidrawFileOf(view, elementToUpdate.fileId ?? "");
        const linked: unknown = excalidrawFile?.file;
        if (linked instanceof TFile) {
            tfile = linked;
            if (['svg', 'mol', 'cdxml'].includes(tfile.extension.toLowerCase())) {
                initialData = await plugin.app.vault.read(tfile);
                if (tfile.extension.toLowerCase() === 'svg') {
                    const ex = extractDataFromSvg(initialData);
                    if (ex) initialData = ex.data;
                    else { if(actionType !== 'draw') new Notice("No chemical metadata found."); return; }
                }
            } else return; 
        } else return;
    }

    if (actionType !== 'draw' && !initialData) { new Notice("Please select a valid chemical structure first."); return; }

    let smilesData = initialData;
    if (actionType === 'copy' || actionType === 'web' || actionType === 'props') {
        new Notice("Processing structure...", 1000);
        try { smilesData = await plugin.api.ketcher.convertFormat(initialData, 'smiles'); } 
        catch { new Notice("Failed to convert structure."); return; }
    }

    if (actionType === 'copy') { void navigator.clipboard.writeText(smilesData); new Notice("SMILES Copied!"); return; }
    if (actionType === 'web') { openOnline(`https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(smilesData)}`); return; }

    if (actionType === 'props') {
        new Notice("Calculating Properties...");
        const props = plugin.properties(smilesData);
        let iupac = "";
        try {
            if (!plugin.settings.nameLookup) throw new Error('off');
            const res = await askOnline(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(smilesData)}/property/IUPACName/JSON`);
            if (res.status === 200) iupac = iupacOf(res.json);
        } catch { /* offline, or online look-ups are switched off */ }

        if (props && props.mw > 0 && elementToUpdate) {
            ea.clear();
            const text = `${iupac ? `**Name:** ${iupac}\n` : ''}**Formula:** ${props.formula}\n**MW:** ${props.mw.toFixed(2)}`;
            ea.addText(elementToUpdate.x + (elementToUpdate.width/2), elementToUpdate.y + elementToUpdate.height + 15, text, { textAlign: "center", fontSize: 16, strokeColor: "var(--text-muted)" });
            await ea.addElementsToView(false, false);
        } else { new Notice("Failed to calculate properties."); }
        return;
    }

    if (actionType === 'draw') {
        // a structure file is saved as what it is; an SVG written into it would destroy it
        if (tfile && tfile.extension.toLowerCase() !== 'svg') {
            const file = tfile;
            plugin.openEditor(initialData, async (r) => { await plugin.app.vault.modify(file, textForFile(r.doc, file.extension)); new Notice("Structure updated"); }, { title: `Edit ${file.name}` });
            return;
        }
        plugin.api.ketcher.openEditor(initialData, "svg", async (newData: string, isFile: boolean) => {
            if (isFile) { new Notice("Cannot 'Save as file' from Canvas mode."); return; }

            let newWidth = 300, newHeight = 300;
            const matchW = newData.match(/width="([^"]+)"/);
            const matchH = newData.match(/height="([^"]+)"/);
            const matchVB = newData.match(/viewBox="[^"]*\s[^"]*\s([^"]+)\s([^"]+)"/);
            
            if (matchW && matchH) { newWidth = parseFloat(matchW[1]); newHeight = parseFloat(matchH[1]); } 
            else if (matchVB) { newWidth = parseFloat(matchVB[1]); newHeight = parseFloat(matchVB[2]); }

            const excalidrawAPI = ea.getExcalidrawAPI();

            if (isEdit && tfile && elementToUpdate) {
                // WRITE TO DISK
                await plugin.app.vault.modify(tfile, newData);

                // MEMORY CACHE BUST (Forces Excalidraw to load the new SVG content)
                const mimeType = "image/svg+xml";
                const dataURL = `data:${mimeType};base64,${utf8ToBase64(newData)}`;
                
                excalidrawAPI.addFiles([{
                    id: elementToUpdate.fileId ?? "",
                    dataURL: dataURL,
                    mimeType: mimeType,
                    created: Date.now()
                }]);

                // DIRECT IN-PLACE RESIZE (Prevents UI ghost duplicates)
                const elements = ea.getViewElements();
                const target = elementToUpdate;
                const el = elements.find((e) => e.id === target.id);
                if (el) {
                    el.width = newWidth;
                    el.height = newHeight;
                    el.version++;
                    el.versionNonce = Math.floor(Math.random() * 100000000);
                }
                
                excalidrawAPI.updateScene({ elements });
                new Notice("Structure Updated");
                
            } else {
                // NEW STRUCTURE
                new Notice("Generating structure...");
                let savePath = plugin.settings.svgFolder || "Assets/";
                if (savePath && !savePath.endsWith("/")) savePath += "/";
                if (savePath && !plugin.app.vault.getAbstractFileByPath(savePath.slice(0,-1))) await plugin.app.vault.createFolder(savePath.slice(0,-1));
                
                const filename = `${savePath}Structure_${fileStamp()}.svg`;
                const fileToEmbed = await plugin.app.vault.create(filename, newData);
                
                ea.clear();
                if (selected.length === 1 && selected[0].type === "text") {
                    const sel = selected[0];
                    await ea.addImage(sel.x, sel.y, fileToEmbed);
                    ea.deleteViewElements([sel]);
                    await ea.addElementsToView(false, false); 
                } else {
                    await ea.addImage(0, 0, fileToEmbed);
                    await ea.addElementsToView(true, false);
                }

                window.setTimeout(() => {
                    const elements = ea.getViewElements();
                    const el = elements[elements.length - 1]; 
                    if (el && el.type === "image") {
                        el.width = newWidth; el.height = newHeight; el.version++;
                        excalidrawAPI.updateScene({ elements });
                    }
                }, 100);
            }
        });
    }
}
function utf8ToBase64(t: string): string { const b = new TextEncoder().encode(t); let s = ""; for (const x of b) s += String.fromCharCode(x); return btoa(s); }
