const startButton = document.getElementById("startButton");
const startMenu = document.getElementById("startMenu");
const systemClock = document.getElementById("systemClock");
const settingsbutton = document.getElementById("settingsbutton");
const testButton = document.getElementById("testButton");
const settingsWindow = document.getElementById("settingsWindow");
const testWindow = document.getElementById("testWindow");
const closeSettings = document.getElementById("closeSettings");
const closeTest = document.getElementById("closeTest");
const minimizeSettings = document.getElementById("minimizeSettings");
const minimizeTest = document.getElementById("minimizeTest");
const maximizeSettings = document.getElementById("maximizeSettings");
const maximizeTest = document.getElementById("maximizeTest");
const settingsTitlebar = document.querySelector("#settingsWindow .window-titlebar");
const desktop = document.querySelector(".desktop");
const taskbar = document.querySelector(".taskbar");
const resizeHandles = document.querySelectorAll("#settingsWindow [class*='resize-']");
console.log(resizeHandles.length);

let isDragging = false;
let isResizing = false;

let highestZIndex = 10;

function setActiveTaskbarButton(activeButton) {
    document.querySelectorAll(".app-icons button").forEach(function(button) {
        button.classList.remove("app-active");
    });

    activeButton.classList.add("app-active");
}

let startX = 0;
let startY = 0;

let startWidth = 0;
let startHeight = 0;
let startLeft = 0;
let startTop = 0;

let offsetX = 0;
let offsetY = 0;

let resizeDirection = "";

function updateClock() {
    const now = new Date();
    const time = now.toLocaleTimeString();
    systemClock.textContent = time;
}

updateClock();
setInterval(updateClock, 1000);

startButton.addEventListener("click", function() {
    console.log("start button clicked!");
    startMenu.classList.toggle("open");
});

settingsbutton.addEventListener("click", function() {
    settingsWindow.classList.remove("minimized");
    settingsWindow.classList.add("open");
    
    highestZIndex++;
    settingsWindow.style.zIndex = highestZIndex;
    settingsbutton.classList.add("app-running");
    setActiveTaskbarButton(settingsbutton);
});

testButton.addEventListener("click", function() {
    testWindow.classList.remove("minimized");
    testWindow.classList.add("open");

    highestZIndex++;
    testWindow.style.zIndex = highestZIndex;
    testButton.classList.add("app-running");
    setActiveTaskbarButton(testButton);
});

settingsWindow.addEventListener("pointerdown", function() {
    highestZIndex++;
    settingsWindow.style.zIndex = highestZIndex;
});

testWindow.addEventListener("pointerdown", function() {
    highestZIndex++;
    testWindow.style.zIndex = highestZIndex;
});

closeSettings.addEventListener("click", function() {
    settingsWindow.classList.remove("open");
});

closeTest.addEventListener("click", function() {
    testWindow.classList.remove("open");
});

minimizeSettings.addEventListener("click", function() {
    settingsWindow.classList.add("minimized");
});

minimizeTest.addEventListener("click", function() {
    testWindow.classList.add("minimized");
});

maximizeSettings.addEventListener("click", function() {
    settingsWindow.classList.toggle("maximized");
});

maximizeTest.addEventListener("click", function() {
    testWindow.classList.toggle("maximized");
});

resizeHandles.forEach(function(handle) {

    handle.addEventListener("pointerdown", function(e) {
    
        if (isDragging) return;

        isResizing = true;

        resizeDirection = [...handle.classList].find(className =>
            className !== "resize-handle" && className.startsWith("resize-")
        );

        startX = e.clientX;
        startY = e.clientY;

        const rect = settingsWindow.getBoundingClientRect();
        const desktopRect = desktop.getBoundingClientRect();

        startWidth = rect.width;
        startHeight = rect.height;

        startLeft = rect.left - desktopRect.left;
        startTop = rect.top - desktopRect.top;

        settingsWindow.style.left = startLeft + "px";
        settingsWindow.style.top = startTop + "px";
        settingsWindow.style.transform = "none";

        handle.setPointerCapture(e.pointerId);
    });

});

settingsTitlebar.addEventListener("pointerdown", function(event) {
    console.log("TITLEBAR POINTER DOWN");

    if (isResizing) return;
    
    if (event.target.closest(".window-controls")) return;

    const rect = settingsWindow.getBoundingClientRect();
    const desktopRect = desktop.getBoundingClientRect();

    isDragging = true;
    
    offsetX = event.clientX - rect.left;
    offsetY = event.clientY - rect.top;

    settingsWindow.style.left = (rect.left - desktopRect.left) + "px";
    settingsWindow.style.top = (rect.top -  desktopRect.top) + "px";
    settingsWindow.style.transform = "none";

    settingsTitlebar.setPointerCapture(event.pointerId);

});

document.addEventListener("pointermove", function(event) {
    console.log("POINTER MOVING");
    
    if (isDragging) {
    
        const desktopRect = desktop.getBoundingClientRect();
        const windowRect = settingsWindow.getBoundingClientRect();
        const taskbarRect = taskbar.getBoundingClientRect();

        const newLeft = event.clientX - offsetX - desktopRect.left;
        const newTop = event.clientY - offsetY - desktopRect.top;

        const maxLeft = desktopRect.width - windowRect.width;
        const maxTop = taskbarRect.top - desktopRect.top - windowRect.height -10;

        settingsWindow.style.left =
            Math.max(0, Math.min(maxLeft, newLeft)) + "px";

        settingsWindow.style.top =
            Math.max(0, Math.min(maxTop, newTop)) + "px";
    }
    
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

        if (resizeDirection.includes("e")) {
            newWidth = startWidth + deltaX;
        }

        if (resizeDirection.includes("w")) {
            const fixedRight = startLeft + startWidth;

            newLeft = Math.max(
                0,
                Math.min(startLeft + deltaX, fixedRight - minWidth)
            );

            newWidth = fixedRight - newLeft;
        }

        if (resizeDirection.includes("s")) {
            newHeight = startHeight + deltaY;
        }

        if (resizeDirection.includes("n")) {

            const fixedBottom = startTop + startHeight;

            newTop = Math.max(
                0,
                Math.min(startTop + deltaY, fixedBottom - minHeight)
            );

            newHeight = fixedBottom - newTop;
        }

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
            taskbarRect.top - desktopRect.top - newTop - 10
        );

        settingsWindow.style.left = newLeft + "px";
        settingsWindow.style.top = newTop + "px";
        settingsWindow.style.width = newWidth + "px";
        settingsWindow.style.height = newHeight + "px";
    
    }

});

document.addEventListener("pointerup", function() {
    isDragging = false;
    isResizing = false;
});