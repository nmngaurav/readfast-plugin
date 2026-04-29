chrome.action.onClicked.addListener((tab) => {
    if (tab.id) {
        chrome.tabs.sendMessage(tab.id, { action: "TOGGLE_READER" });
    }
});

// Create context menu
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "readfast-root",
        title: "ReadFast",
        contexts: ["selection"],
    });

    chrome.contextMenus.create({
        id: "readfast-read-selection",
        parentId: "readfast-root",
        title: "Read selected text",
        contexts: ["selection"],
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "readfast-read-selection" && tab?.id) {
        chrome.tabs.sendMessage(tab.id, {
            action: "READ_SELECTION",
            text: info.selectionText
        });
    }
});
