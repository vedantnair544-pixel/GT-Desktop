const startButton = document.getElementById("startButton");
const startMenu = document.getElementById("startMenu");
const systemClock = document.getElementById("systemClock");

const settingsbutton = document.getElementById("settingsbutton");
const testButton = document.getElementById("testButton");
const filesButton = document.getElementById("filesButton");

const settingsWindow = document.getElementById("settingsWindow");
const testWindow = document.getElementById("testWindow");

const closeSettings = document.getElementById("closeSettings");
const closeTest = document.getElementById("closeTest");

const minimizeSettings = document.getElementById("minimizeSettings");
const minimizeTest = document.getElementById("minimizeTest");

const maximizeSettings = document.getElementById("maximizeSettings");
const maximizeTest = document.getElementById("maximizeTest");

const desktop = document.querySelector(".desktop");
const taskbar = document.querySelector(".taskbar");

const appWindows = document.querySelectorAll(".app-window");

const filesWindow = document.getElementById("filesWindow");
const closeFiles = document.getElementById("closeFiles");

const minimizeFiles = document.getElementById("minimizeFiles");
const maximizeFiles = document.getElementById("maximizeFiles");

const folderLocations = document.querySelectorAll(".folder-location");
const currentLocation = document.getElementById("currentLocation");

const newFolderButton = document.getElementById("newFolderButton");
const renameFolderButton = document.getElementById("renameFolderButton");
const deleteFolderButton = document.getElementById("deleteFolderButton");

let currentFiles = "Home";
let filesHistory = ["Home"];
let historyIndex = 0;

let selectedFolder = null;

const filesData = {
    Home: ["Documents", "Pictures", "Downloads", "Projects"],
    Desktop: ["My Project"],
    Documents: ["School", "Work"],
    Downloads: ["Setup Files"],
    Pictures: ["Wallpapers"],
    Projects: ["GT Desktop"],

    School: [],
    Work: [],
    "Setup Files": [],
    Wallpapers: [],
    "GT Desktop": []
};

const filesGrid = document.getElementById("filesGrid");
const filesSearch = document.getElementById("filesSearch");

const gridViewButton = document.getElementById("gridViewButton");
const listViewButton = document.getElementById("listViewButton");

function renderFiles(location, foldersToRender = null) {
    filesGrid.innerHTML = "";

    const folders = foldersToRender ?? filesData[location];
    selectedFolder = null;

    if (folders.length === 0) {
        const message = document.createElement("p");

        message.textContent = "No folders found.";

        filesGrid.appendChild(message);
        return;
    }

    folders.forEach(function(folderName) {
        const folder = document.createElement("div");
        folder.className = "file-item";
        folder.dataset.name = folderName;

        const iconContainer = document.createElement("div");
        iconContainer.className = "file-icon";

        const icon = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg"
        );

        icon.classList.add("folder-svg");

        const use = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "use"
        );

        use.setAttribute("href", "#folderIcon");

        icon.appendChild(use);
        iconContainer.appendChild(icon);

        const label = document.createElement("p");
        label.textContent = folderName;

        folder.appendChild(iconContainer);
        folder.append(label);

        if (foldersToRender !== null) {

            const parentFolder = Object.keys(filesData).find(function(parentName) {
                return filesData[parentName].includes(folderName);
            });

            const location = document.createElement("small");

            location.textContent = parentFolder || "Root folder";

            folder.appendChild(location);
        }

        folder.addEventListener("click", function() {
            document.querySelectorAll(".file-item").forEach(function(item) {
                item.classList.remove("selected");
            });

            folder.classList.add("selected");
            selectedFolder = folderName;
        });

        folder.addEventListener("dblclick", function() {

            const parentFolder = Object.keys(filesData).find(function(parentName) {
                return filesData[parentName].includes(folderName);
            });

            if (!parentFolder && folderName !== "Home") {
                alert("Parent folder not found.");
                return;
            }

            filesHistory = filesHistory.slice(0, historyIndex + 1);
            filesHistory.push(folderName);

            historyIndex = filesHistory.length - 1;

            if (folderName !== "Home") {
                filesHistory.push(parentFolder);
                filesHistory.push(folderName);
                historyIndex = filesHistory.length - 1;
            }

            currentFiles = folderName;

            filesSearch.value = "";

            currentLocation.textContent = currentFiles;

            renderFiles(currentFiles);
            updateHistoryButtons();
        });

        filesGrid.appendChild(folder);

    });

}

gridViewButton.addEventListener("click", function() {
    filesGrid.classList.remove("list-view");

    gridViewButton.classList.add("active-view");
    listViewButton.classList.remove("active-view");
});

listViewButton.addEventListener("click", function() {
    filesGrid.classList.add("list-view");

    listViewButton.classList.add("active-view");
    gridViewButton.classList.remove("active-view");
});    

gridViewButton.classList.add("active-view");

newFolderButton.addEventListener("click", function() {
    const folderName = prompt("Enter folder name:");

    if (!folderName) {
        return;
    }
    
    const cleanName = folderName.trim();

    if (cleanName === "") {
        return;
    }

    const folderExists = Object.keys(filesData).some(function(name) {
        return name.toLowerCase() === cleanName.toLocaleLowerCase();
    });

    if (folderExists) {
        alert("A folder with this name already exists.");
        return;
    }

    filesData[currentFiles].push(cleanName);
    filesData[cleanName] = [];

    const searchText = filesSearch.value.trim();

    if (searchText === "") {
        renderFiles(currentFiles);
        return;
    }

    const query = searchText.toLowerCase();

    const allFolders = [
        ...new Set([
            ...Object.keys(filesData),
            ...Object.values(filesData).flat()
        ])
    ];

    const matchingFolders = allFolders.filter(function(folderName) {
        return folderName.toLowerCase().includes(query);
    });

    renderFiles(currentFiles, matchingFolders);

});

renameFolderButton.addEventListener("click", function() {
    if (!selectedFolder) {
        alert("Please select a folder first.");
        return;
    }

    const newName = prompt("Enter the new folder name:", selectedFolder);

    if (!newName) {
        return;
    }

    const cleanName = newName.trim();

    if (cleanName === "") {
        return;
    }

    const folderExists = Object.keys(filesData).some(function(name) {
        return name.toLowerCase() === cleanName.toLowerCase();
    });

    if (folderExists) {
        alert("A folder with this name already exists.");
        return;
    }

    const oldName = selectedFolder;

    const parentFolder = Object.keys(filesData).find(function(parentName) {
        return filesData[parentName].includes(oldName);
    });

    const folderIndex = filesData[parentFolder].indexOf(oldName);
    
    filesData[parentFolder][folderIndex] = cleanName;
    filesData[cleanName] = filesData[oldName];

    delete filesData[oldName];

    const searchText = filesSearch.value.trim();

    if (searchText === "") {
        renderFiles(currentFiles);
        return;
    }

    const query = searchText.toLowerCase();

    const allFolders = [
        ...new Set([
            ...Object.keys(filesData),
            ...Object.values(filesData).flat()
        ])
    ];

    const matchingFolders = allFolders.filter(function(folderName) {
        return folderName.toLowerCase().includes(query);
    });

    renderFiles(currentFiles, matchingFolders);

});

function deleteFolderContents(folderName) {
    const children = filesData[folderName];

    if (children) {
        children.forEach(function(child) {
            deleteFolderContents(child);
        });

        delete filesData[folderName];
    }
}

deleteFolderButton.addEventListener("click", function() {

    if (!selectedFolder) {
        alert("Please select a folder first.");
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete "${selectedFolder}" and its contents?`
    );

    if (!confirmed) return;

    const parentFolder = Object.keys(filesData).find(function(parentName) {
        return filesData[parentName].includes(selectedFolder);
    });

    if (!parentFolder) {
        alert("This folder cannot be deleted.");
        return;
    }

    const folderIndex = filesData[parentFolder].indexOf(selectedFolder);

    if (folderIndex === -1) return;

    filesData[parentFolder].splice(folderIndex, 1);

    deleteFolderContents(selectedFolder);

    selectedFolder = null;

    const searchText = filesSearch.value.trim();

    if (searchText === "") {
        renderFiles(currentFiles);
        return;
    }

    const query = searchText.toLowerCase();

    const allFolders = [
        ...new Set ([
            ...Object.keys(filesData),
            ...Object.values(filesData).flat()
        ])
    ];

    const matchingFolders = allFolders.filter(function(folderName) {
        return folderName.toLowerCase().includes(query);
    });

    renderFiles(currentFiles, matchingFolders);
    
});

filesSearch.addEventListener("input", function() {
    const query = filesSearch.value.trim().toLowerCase();

    if (query === "") {
        renderFiles(currentFiles);
        return;
    }

    const allFolders = [
        ...new Set([
            ...Object.keys(filesData),
            ...Object.values(filesData).flat()
        ])
    ];

    const matchingFolders = allFolders.filter(function(folderName) {
        return folderName.toLowerCase().includes(query);
    });

    renderFiles(currentFiles, matchingFolders);
});

folderLocations.forEach(function(button) {
    button.addEventListener("click", function() {

        const selectedFolder = button.dataset.location;

        if (selectedFolder === currentFiles) return;

        filesHistory = filesHistory.slice(0, historyIndex + 1);

        filesHistory.push(selectedFolder);
        historyIndex++;

        currentFiles = selectedFolder;

        currentLocation.textContent = currentFiles;

        renderFiles(currentFiles);
        updateHistoryButtons();
    });
});

const backButton = document.getElementById("backButton");
const forwardButton = document.getElementById("forwardButton");

function updateHistoryButtons() {
    backButton.disabled = historyIndex === 0;

    forwardButton.disabled = historyIndex === filesHistory.length - 1;
}

backButton.addEventListener("click", function() {
    if (historyIndex > 0) {
        historyIndex--;

        currentFiles = filesHistory[historyIndex];
        currentLocation.textContent = currentFiles;

        renderFiles(currentFiles);
        updateHistoryButtons();
    }
});

forwardButton.addEventListener("click", function() {
    if (historyIndex < filesHistory.length - 1) {
        historyIndex++;

        currentFiles = filesHistory[historyIndex];
        currentLocation.textContent = currentFiles;

        renderFiles(currentFiles);
        updateHistoryButtons();
    }
});

updateHistoryButtons();

renderFiles("Home");

let highestZIndex = 10;


// TASKBAR MANAGEMENT

function setActiveTaskbarButton(activeButton) {
    document.querySelectorAll(".app-icons button").forEach(function(button) {
        button.classList.remove("app-active");
    });

    if (activeButton) {
        activeButton.classList.add("app-active");
    }
}

function updateActiveWindow() {
    const visibleWindows = [
        {
            window: settingsWindow,
            button: settingsbutton
        },
        {
            window: testWindow,
            button: testButton
        },
        {
            window: filesWindow,
            button: filesButton
        }
    ].filter(function(app) {
        return app.window.classList.contains("open") &&
               !app.window.classList.contains("minimized");
    });

    visibleWindows.sort(function(a, b) {
        return Number(b.window.style.zIndex || 10) -
               Number(a.window.style.zIndex || 10);
    });

    setActiveTaskbarButton(
        visibleWindows.length ? visibleWindows[0].button : null
    );
}


// SYSTEM CLOCK

function updateClock() {
    const now = new Date();
    systemClock.textContent = now.toLocaleTimeString();
}

updateClock();
setInterval(updateClock, 1000);


// START MENU

startButton.addEventListener("click", function() {
    startMenu.classList.toggle("open");
});

function updateTaskbarVisibility() {
    const hasMaximizedWindow = document.querySelector(
        ".app-window.open.maximized:not(.minimized)"
    )  !== null;

    desktop.classList.toggle(
        "has-maximized-window",
        hasMaximizedWindow
    );
}

// OPEN APPLICATIONS

function openApplication(windowElement, taskbarButton) {
    windowElement.classList.remove("minimized");
    windowElement.classList.add("open");

    highestZIndex++;
    windowElement.style.zIndex = highestZIndex;

    taskbarButton.classList.add("app-running");
    setActiveTaskbarButton(taskbarButton);

    updateTaskbarVisibility();
}

settingsbutton.addEventListener("click", function() {
    openApplication(settingsWindow, settingsbutton);
});

testButton.addEventListener("click", function() {
    openApplication(testWindow, testButton);
});

filesButton.addEventListener("click", function() {
    openApplication(filesWindow, filesButton);
})


// CLOSE APPLICATIONS

function closeApplication(windowElement, taskbarButton) {
    windowElement.classList.remove("open", "minimized", "maximized");

    taskbarButton.classList.remove("app-running", "app-active");

    updateActiveWindow();
    updateTaskbarVisibility();
}

closeSettings.addEventListener("click", function() {
    closeApplication(settingsWindow, settingsbutton);
});

closeTest.addEventListener("click", function() {
    closeApplication(testWindow, testButton);
});

closeFiles.addEventListener("click", function() {
    closeApplication(filesWindow, filesButton);
});

// MINIMIZE APPLICATIONS

function minimizeApplication(windowElement) {
    windowElement.classList.add("minimized");
    updateActiveWindow();

    updateTaskbarVisibility();
}

minimizeSettings.addEventListener("click", function() {
    minimizeApplication(settingsWindow);
});

minimizeTest.addEventListener("click", function() {
    minimizeApplication(testWindow);
});

minimizeFiles.addEventListener("click", function() {
    minimizeApplication(filesWindow);
})


// MAXIMIZE APPLICATIONS

maximizeSettings.onclick = () => {
    maximizeApplication(settingsWindow);
};

maximizeTest.onclick = () => {
    maximizeApplication(testWindow);
};

maximizeFiles.onclick = () => {
    maximizeApplication(filesWindow);
};

function maximizeApplication(windowElement) {
    
    if (!windowElement.classList.contains("maximized")) {

        windowElement.dataset.previousWidth = windowElement.style.width;
        windowElement.dataset.previousHeight = windowElement.style.height;
        windowElement.dataset.previousTop = windowElement.style.top;
        windowElement.dataset.previousLeft = windowElement.style.left;
        windowElement.dataset.previousTransform = windowElement.style.transform;

        windowElement.classList.add("maximized");
    
    } else {

        windowElement.classList.remove("maximized");

        windowElement.style.width = windowElement.dataset.previousWidth;
        windowElement.style.height = windowElement.dataset.previousHeight;
        windowElement.style.top = windowElement.dataset.previousTop;
        windowElement.style.left = windowElement.dataset.previousLeft;
        windowElement.style.transform = windowElement.dataset.previousTransform
    }

      updateTaskbarVisibility();

}

// REUSABLE WINDOW MANAGEMENT

function makeWindowDraggableAndResizable(windowElement, taskbarButton) {

    let isDragging = false;
    let isResizing = false;

    let resizeDirection = "";

    let startX = 0;
    let startY = 0;

    let startWidth = 0;
    let startHeight = 0;

    let startLeft = 0;
    let startTop = 0;

    let offsetX = 0;
    let offsetY = 0;

    const titlebar = windowElement.querySelector(".window-titlebar");

    const resizeHandles = windowElement.querySelectorAll(
        "[class*='resize-']"
    );


    // BRING WINDOW TO FRONT

    windowElement.addEventListener("pointerdown", function() {
        highestZIndex++;

        windowElement.style.zIndex = highestZIndex;

        if (
            windowElement.classList.contains("open") &&
            !windowElement.classList.contains("minimized")
        ) {
            setActiveTaskbarButton(taskbarButton);
        }
    });


    // RESIZING POINTER DOWN

    resizeHandles.forEach(function(handle) {

        handle.addEventListener("pointerdown", function(e) {

            if (isDragging) return;

            isResizing = true;

            resizeDirection = [...handle.classList].find(function(className) {
                return className !== "resize-handle" &&
                       className.startsWith("resize-");
            });

            startX = e.clientX;
            startY = e.clientY;

            const rect = windowElement.getBoundingClientRect();
            const desktopRect = desktop.getBoundingClientRect();

            startWidth = rect.width;
            startHeight = rect.height;

            startLeft = rect.left - desktopRect.left;
            startTop = rect.top - desktopRect.top;

            windowElement.style.left = startLeft + "px";
            windowElement.style.top = startTop + "px";
            windowElement.style.transform = "none";

            windowElement.classList.add("is-interacting");

            handle.setPointerCapture(e.pointerId);
        });

    });


    // DRAGGING POINTER DOWN

    titlebar.addEventListener("pointerdown", function(event) {

        if (isResizing) return;

        if (event.target.closest(".window-controls")) return;

        const rect = windowElement.getBoundingClientRect();
        const desktopRect = desktop.getBoundingClientRect();

        isDragging = true;

        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        windowElement.style.left =
            (rect.left - desktopRect.left) + "px";

        windowElement.style.top =
            (rect.top - desktopRect.top) + "px";

        windowElement.style.transform = "none";

        windowElement.classList.add("is-interacting");

        titlebar.setPointerCapture(event.pointerId);
    });


    // POINTER MOVEMENT

    document.addEventListener("pointermove", function(event) {

        // DRAGGING

        if (isDragging) {

            const desktopRect = desktop.getBoundingClientRect();
            const windowRect = windowElement.getBoundingClientRect();
            const taskbarRect = taskbar.getBoundingClientRect();

            const newLeft =
                event.clientX - offsetX - desktopRect.left;

            const newTop =
                event.clientY - offsetY - desktopRect.top;

            const maxLeft =
                desktopRect.width - windowRect.width;

            const maxTop =
                taskbarRect.top -
                desktopRect.top -
                windowRect.height - 10;

            windowElement.style.left =
                Math.max(0, Math.min(maxLeft, newLeft)) + "px";

            windowElement.style.top =
                Math.max(0, Math.min(maxTop, newTop)) + "px";
        }


        // RESIZING

        if (isResizing) {

            const minWidth = 300;
            const minHeight = 200;

            const desktopRect = desktop.getBoundingClientRect();
            const taskbarRect = taskbar.getBoundingClientRect();

            const deltaX = event.clientX - startX;
            const deltaY = event.clientY - startY;

            let newLeft = startLeft;
            let newTop = startTop;

            let newWidth = startWidth;
            let newHeight = startHeight;


            // EAST

            if (resizeDirection.includes("e")) {
                newWidth = startWidth + deltaX;
            }


            // WEST

            if (resizeDirection.includes("w")) {

                const fixedRight = startLeft + startWidth;

                newLeft = Math.max(
                    0,
                    Math.min(
                        startLeft + deltaX,
                        fixedRight - minWidth
                    )
                );

                newWidth = fixedRight - newLeft;
            }


            // SOUTH

            if (resizeDirection.includes("s")) {
                newHeight = startHeight + deltaY;
            }


            // NORTH

            if (resizeDirection.includes("n")) {

                const fixedBottom = startTop + startHeight;

                newTop = Math.max(
                    0,
                    Math.min(
                        startTop + deltaY,
                        fixedBottom - minHeight
                    )
                );

                newHeight = fixedBottom - newTop;
            }


            // DIMENSION LIMITS

            newWidth = Math.max(minWidth, newWidth);
            newHeight = Math.max(minHeight, newHeight);

            newLeft = Math.max(0, newLeft);
            newTop = Math.max(0, newTop);

            newWidth = Math.min(
                newWidth,
                desktopRect.width - newLeft
            );

            newHeight = Math.min(
                newHeight,
                taskbarRect.top -
                desktopRect.top -
                newTop - 10
            );


            // APPLY NEW DIMENSIONS

            windowElement.style.left = newLeft + "px";
            windowElement.style.top = newTop + "px";

            windowElement.style.width = newWidth + "px";
            windowElement.style.height = newHeight + "px";
        }

    });


    // POINTER RELEASE

    function stopInteraction() {

        isDragging = false;
        isResizing = false;

        windowElement.classList.remove("is-interacting");
    }

    document.addEventListener("pointerup", stopInteraction);
    document.addEventListener("pointercancel", stopInteraction);

}


// INITIALIZE WINDOW MANAGEMENT

const taskbarButtons = {
    settingsWindow: settingsbutton,
    testWindow: testButton,
    filesWindow: filesButton
};

appWindows.forEach(function(windowElement) {

    const taskbarButton = taskbarButtons[windowElement.id];

    if (taskbarButton) {
        makeWindowDraggableAndResizable(
            windowElement,
            taskbarButton
        );
    }
}); 