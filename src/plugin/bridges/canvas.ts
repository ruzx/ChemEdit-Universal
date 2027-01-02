// CanvasBridge.ts — ported from ChemEdit 1.x, now backed by the built-in editor
import { Notice, TFile, ItemView, setIcon } from 'obsidian';
import { askOnline, openOnline } from '../net';
import type ChemEditPlugin from '../main';
import { extractDataFromSvg } from '../svgmeta';
import { editCopy, textForFile } from '../chemfiles';
import { canvasMenu3D, show3DOnCanvas } from '../canvas3d';
import { fileModels } from '../../chem/coords3d';
import { fileStamp } from "../dates";
import { placeOnCanvas } from "../canvasplace";
import { canvasOf, iupacOf, type CanvasNode } from "./types";


export function initCanvasBridge(plugin: ChemEditPlugin) {
    plugin.registerEvent(plugin.app.workspace.on('layout-change', () => injectCanvasUI(plugin)));
    plugin.registerEvent(plugin.app.workspace.on('active-leaf-change', () => injectCanvasUI(plugin)));
    canvasMenu3D(plugin);
    window.setTimeout(() => injectCanvasUI(plugin), 1000);
}

function injectCanvasUI(plugin: ChemEditPlugin) {
    const view = plugin.app.workspace.getActiveViewOfType(ItemView);
    if (!view || view.getViewType() !== "canvas") return;

    const container = view.containerEl;
    const canvasUI = container.querySelector('.canvas-wrapper') || container;
    if (!canvasUI) return;

    let toolsContainer = container.querySelector<HTMLElement>('.chemedit-canvas-tools');
    if (!toolsContainer) {
        const tools = createDiv({ cls: 'chemedit-canvas-tools ce-bridge-tools' });
        toolsContainer = tools;
        canvasUI.appendChild(tools);

        const createBtn = (iconName: string, title: string, isMain: boolean, onClick: () => void | Promise<void>) => {
            const btn = createEl('button', { cls: isMain ? 'ce-bridge-btn is-main' : 'ce-bridge-btn' });
            btn.title = title;
            setIcon(btn, iconName);
            btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); void onClick(); };
            tools.appendChild(btn);
        };

        createBtn("hexagon", "Draw Structure (Select text like 'Aspirin' first to auto-convert)", true, () => handleCanvasAction(plugin, view, 'draw'));
        createBtn("box", "Show in 3D: a card beside the selected structure, or draw a new one", false, () => {
            const canvas = canvasOf(view);
            if (canvas) return show3DOnCanvas(plugin, canvas, Array.from(canvas.selection));
        });
        createBtn("info", "Extract Properties & IUPAC Name", false, () => handleCanvasAction(plugin, view, 'props'));
        createBtn("copy", "Copy SMILES to Clipboard", false, () => handleCanvasAction(plugin, view, 'copy'));
        createBtn("globe", "Search molecule on PubChem", false, () => handleCanvasAction(plugin, view, 'web'));
    }

    if (!container.dataset.chemeditDblClick) {
        container.dataset.chemeditDblClick = "true";
        container.addEventListener('dblclick', (e) => {
            const canvas = canvasOf(view);
            if (!canvas) return;
            
            window.setTimeout(() => {
                const selectedNodes = Array.from(canvas.selection);
                if (selectedNodes.length === 1) {
                    const node = selectedNodes[0];
                    if (node.file) void handleCanvasAction(plugin, view, 'draw', true, node);
                }
            }, 50);
        }, true);
    }
}

// ---------------------------------------------------------
// POST-PROCESSOR: ChemDraw ACS 1996 / Total Synthesis Styler
// ---------------------------------------------------------
function applyChemDrawStyle(svg: string): string {
    let polished = svg.replace(/font-family="[^"]*"/g, 'font-family="Arial, Helvetica, sans-serif"');
    polished = polished.replace(/(stroke|fill)="#333333"/gi, '$1="#000000"');
    return polished;
}

async function handleCanvasAction(plugin: ChemEditPlugin, view: ItemView, actionType: 'draw'|'props'|'copy'|'web', isDblClick = false, targetNode: CanvasNode | null = null) {
    const canvas = canvasOf(view);
    if (!canvas) { new Notice("Canvas API not found."); return; }

    const selectedNodes = Array.from(canvas.selection);
    let initialData = "";
    let tfile: TFile | null = null;
    let nodeToUpdate = targetNode;
    let isEdit = isDblClick;

    if (!isDblClick && selectedNodes.length === 1) {
        const node = selectedNodes[0];
        if (node.text !== undefined && actionType === 'draw') {
            const textVal = node.text.trim();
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
            nodeToUpdate = node;
        } 
        else if (node.file) {
            nodeToUpdate = node;
            isEdit = true;
        }
    }

    const linked: unknown = nodeToUpdate?.file;
    if (isEdit && linked instanceof TFile) {
        tfile = linked;
        if (['svg', 'mol', 'cdxml'].includes(tfile.extension.toLowerCase())) {
            initialData = await plugin.app.vault.read(tfile);
            // a flat drawing must not replace the 3D coordinates of a file
            if (actionType === 'draw' && tfile.extension.toLowerCase() === 'mol' && fileModels(initialData, 'mol')) { await editCopy(plugin.app, tfile); return; }
            if (tfile.extension.toLowerCase() === 'svg') {
                const ex = extractDataFromSvg(initialData);
                if (ex) initialData = ex.data;
                else { if(actionType !== 'draw') new Notice("No chemical metadata found."); return; }
            }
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

        if (props && props.mw > 0 && nodeToUpdate) {
            const text = `${iupac ? `**Name:** ${iupac}\n` : ''}**Formula:** ${props.formula}\n**MW:** ${props.mw.toFixed(2)}`;
            canvas.createTextNode({
                pos: { x: nodeToUpdate.x, y: nodeToUpdate.y + nodeToUpdate.height + 20 },
                size: { width: Math.max(nodeToUpdate.width, 200), height: 100 },
                text: text, save: true
            });
            canvas.requestSave();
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

            // 1. APPLY CHEMDRAW STYLING
            newData = applyChemDrawStyle(newData);

            // 2. EXTRACT DIMENSIONS (Fixing px strings)
            let newWidth = 300, newHeight = 300;
            const matchW = newData.match(/width="([^"]+)"/);
            const matchH = newData.match(/height="([^"]+)"/);
            const matchVB = newData.match(/viewBox="[^"]*\s[^"]*\s([^"]+)\s([^"]+)"/);
            
            if (matchW && matchH) { 
                newWidth = parseFloat(matchW[1].replace('px', '')); 
                newHeight = parseFloat(matchH[1].replace('px', '')); 
            } else if (matchVB) { 
                newWidth = parseFloat(matchVB[1]); 
                newHeight = parseFloat(matchVB[2]); 
            }

            if (isEdit && tfile && nodeToUpdate) {
                // EDIT EXISTING IN PLACE (PRESERVES CONNECTIONS!)
                await plugin.app.vault.modify(tfile, newData);

                // Update Size
                if (typeof nodeToUpdate.moveAndResize === 'function') {
                    nodeToUpdate.moveAndResize({ x: nodeToUpdate.x, y: nodeToUpdate.y, width: newWidth, height: newHeight });
                } else {
                    nodeToUpdate.width = newWidth; nodeToUpdate.height = newHeight;
                }

                // FORCE OBSIDIAN CANVAS CACHE BUST
                window.setTimeout(() => {
                    if (nodeToUpdate.nodeEl) {
                        const imgEls = nodeToUpdate.nodeEl.querySelectorAll('img');
                        imgEls.forEach((img) => {
                            const currentSrc = img.getAttribute('src');
                            if (currentSrc) {
                                img.setAttribute('src', currentSrc.split('?')[0] + '?_t=' + Date.now());
                            }
                        });
                    }
                    if (typeof nodeToUpdate.render === 'function') nodeToUpdate.render();
                    canvas.requestSave();
                }, 150);

                new Notice("Structure Updated");

            } else {
                // NEW STRUCTURE
                new Notice("Generating structure...");
                let savePath = plugin.settings.svgFolder || "Assets/";
                if (savePath && !savePath.endsWith("/")) savePath += "/";
                if (savePath && !plugin.app.vault.getAbstractFileByPath(savePath.slice(0,-1))) await plugin.app.vault.createFolder(savePath.slice(0,-1));
                
                const filename = `${savePath}Structure_${fileStamp()}.svg`;
                const fileToEmbed = await plugin.app.vault.create(filename, newData);
                
                // Wait for Obsidian to register the file
                await new Promise(r => window.setTimeout(r, 200));
                
                if (nodeToUpdate && nodeToUpdate.text !== undefined) {
                    const posX = nodeToUpdate.x; const posY = nodeToUpdate.y;
                    canvas.removeNode(nodeToUpdate);
                    canvas.createFileNode({ file: fileToEmbed, pos: { x: posX, y: posY }, size: { width: newWidth, height: newHeight }, save: true });
                } else {
                    canvas.createFileNode({
                        file: fileToEmbed,
                        pos: placeOnCanvas(canvas, newWidth, newHeight),
                        size: { width: newWidth, height: newHeight }, 
                        save: true
                    });
                }
                canvas.requestSave();
            }
        });
    }
}