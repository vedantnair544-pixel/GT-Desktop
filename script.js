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

const desktop = document.querySelector(".desktop");
const taskbar = document.querySelector(".taskbar");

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


// OPEN APPLICATIONS

function openApplication(windowElement, taskbarButton) {
    windowElement.classList.remove("minimized");
    windowElement.classList.add("open");

    highestZIndex++;
    windowElement.style.zIndex = highestZIndex;

    taskbarButton.classList.add("app-running");
    setActiveTaskbarButton(taskbarButton);
}

settingsbutton.addEventListener("click", function() {
    openApplication(settingsWindow, settingsbutton);
});

testButton.addEventListener("click", function() {
    openApplication(testWindow, testButton);
});


// CLOSE APPLICATIONS

function closeApplication(windowElement, taskbarButton) {
    windowElement.classList.remove("open", "minimized", "maximized");

    taskbarButton.classList.remove("app-running", "app-active");

    updateActiveWindow();
}

closeSettings.addEventListener("click", function() {
    closeApplication(settingsWindow, settingsbutton);
});

closeTest.addEventListener("click", function() {
    closeApplication(testWindow, testButton);
});


// MINIMIZE APPLICATIONS

function minimizeApplication(windowElement) {
    windowElement.classList.add("minimized");
    updateActiveWindow();
}

minimizeSettings.addEventListener("click", function() {
    minimizeApplication(settingsWindow);
});

minimizeTest.addEventListener("click", function() {
    minimizeApplication(testWindow);
});


// MAXIMIZE APPLICATIONS

maximizeSettings.onclick = () => {
    settingsWindow.classList.toggle("maximized");
};

maximizeTest.onclick = () => {
    testWindow.classList.toggle("maximized");
};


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

makeWindowDraggableAndResizable(settingsWindow, settingsbutton);
makeWindowDraggableAndResizable(testWindow, testButton);
