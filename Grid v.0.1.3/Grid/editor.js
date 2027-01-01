// HERE IS A TUTORIAL TO IMPLEMENT CODEMIRROR 5!!!
// https://thecodebarbarian.com/building-a-code-editor-with-codemirror.html
// HERE IS A TUTORIAL TO SANITIZE USER JS!!!
// https://github.com/cure53/DOMPurify/tree/main/demos



//#region CodeMirror
var editor = CodeMirror(document.querySelector('#editor'), {
    lineNumbers: true,
    tabSize: 2,
    mode: 'javascript',
    theme: "blackboard",
    autoCloseBrackets: true,
    extraKeys: {"Ctrl-Space": "autocomplete"},
    gutters: ['error'],
    value: "// Run code that involves drawing, sleeping or long looping here\nasync function main() {\n  while (true) {\n    await sleep(1);\n  }\n}"
});

editor.on('changes', () => {
    let jshintSettings = "/*jshint esversion: 8 */";
    let value = jshintSettings + editor.getValue();

    JSHINT(value);
    const errors = Array.isArray(JSHINT.errors) ? JSHINT.errors : [];
    editor.clearGutter('error');
    for (const error of errors) {
      editor.setGutterMarker(error.line - 1, 'error', makeMarker(error.reason));
    }
});

function makeMarker(msg) {
    const marker = document.createElement('div');
    marker.classList.add('error-marker');
    marker.innerHTML = '&nbsp;';
  
    const error = document.createElement('div');
    error.innerHTML = msg;
    error.classList.add('error-message');
    marker.appendChild(error);
  
    return marker;
}
//#endregion

//#region Debug
var debugElement = document.getElementById("debug");
var debugs = [];

function ClearDebug() {
    debugs = [];
    UpdateDebug();
}

function Debug(name, value = null) {
    debugs.push({"name": name, "value": value});
    UpdateDebug();
}

function UpdateDebug() {
    let output = "<strong>Console</strong> <br><br>";
    for (let i = debugs.length - 1; i >= Math.max(0, debugs.length - 100); i--) {

        // Debug depending on which kind of debug
        if (debugs[i].value == null) output += i + " | " + debugs[i].name;
        else if (debugs[i].name == "error") output += "<span style=color:red>" 
            + i + " | ERROR > " + debugs[i].value.toString() + "</span>";
        else if (debugs[i].name == "warning") output += "<span style=color:orange>" 
            + i + " | WARNING > " + debugs[i].value.toString() + "</span>";
        else { output += i + " | " + debugs[i].name + ": " + debugs[i].value.toString(); }
        
        output += "<br>";
    }
    debugElement.innerHTML = output;
}

debugElement.addEventListener('wheel', function (e) {
    debugElement.scrollTop += e.deltaY;
    e.preventDefault();
});
//#endregion



function OpenJsTutorial() {
    let link = "https://www.w3schools.com/js/default.asp";
    window.open(link, "_blank");
}

function OpenMenu() {
    SaveProjects();
    window.open("index.html", "_self");
}

function SaveProjects() {
    if (projects && project) {
        // Update the project's code value
        project.code = editor.getValue();

        // Save projects and check storage usage
        let start = new Date();

        let storageUsage;
        try {
            localStorage.setItem("projects", JSON.stringify(projects));
            storageUsage = Math.round(new Blob(Object.values(localStorage)).size / 1024);
            if (storageUsage >= 5000) Debug("warning", `localStorage is almost full (${storageUsage}/5120kB). You should download projects to your own device and delete them from the website.`);
        }
        catch {
            Debug("error", "LOCALSTORAGE IS FULL, CHANGES WERE NOT SAVED! You should download projects to your own device and delete them from the website.");
        }

        let end = new Date();
        console.log(`save time: ${end - start}ms | storage usage: ${storageUsage}kB`);
    }
}

function ShowRunningStatus(isRunning) {
    if (isRunning) {
        document.getElementById("runbutton").style.backgroundColor = "yellow";
        document.getElementById("stopbutton").style.backgroundColor = "yellow";
    }
    else {
        document.getElementById("runbutton").style.backgroundColor = "white";
        document.getElementById("stopbutton").style.backgroundColor = "white";
    }
}


var projects = null;
var project = null;

var canvas, ctx, worker

window.onload = function() {
    canvas = document.getElementById("canvas");
    ctx = canvas.getContext("2d");
    UpdateDebug();

    // LOAD PROJECT
    // -- get the name of the project
    const searchParams = new URLSearchParams(window.location.search);
    if (!searchParams.has("name")) {
        Debug("error", "URL doesn't have the project name...");
        return;
    }
    let name = searchParams.get("name");

    // -- load the project by name
    projects = JSON.parse(localStorage.getItem("projects"));
    for (let i = 0; i < projects.length; i++) {
        if (projects[i].name == name) {
            project = projects[i];
            break;
        }
    }
    if (project == null) {
        Debug("error", "Project not found in localStorage...");
        return;
    }

    // -- update elements by project's values
    editor.setValue(project.code);
    document.getElementById("project_name").value = project.name;
    document.getElementById("project_desc").value = project.desc;

    // Setup autosave
    setInterval(SaveProjects, 10000);
}

window.onbeforeunload = function(e) {
    if (editor.getValue() != project.code) {
        SaveProjects();
        e.preventDefault();
        e.returnValue = '';
    }
}

document.getElementById("project_name").onchange = function(e) {
    // Check if new name is available in projects
    for (let i = 0; i < projects.length; i++) {
        if (e.target.value == projects[i].name && i != projects.indexOf(project)) {
            document.getElementById("project_name").value = project.name;
            alert("Project name is taken");
            return;
        }
    }

    // New name was available so update the name
    project.name = e.target.value;
    SaveProjects();
}
document.getElementById("project_desc").onchange = function(e) {
    project.desc = e.target.value;
    SaveProjects();
}





//#region Running Javascript
function SetupWorker() {
    worker = new Worker("worker.js")
    worker.onmessage = function(event) {
        switch (event.data.action) {
            case "terminate":
                TerminateWorker();
                break;
            case "draw":
                Draw(event.data.grid);
                break;
            case "error":
                Debug("error", event.data.error);
                break;
            case "print":
                Debug(event.data.value);
                break;
        }
    }
}

function TerminateWorker() {
    if (worker) {
        worker.terminate();
        worker = null;
    }
    ShowRunningStatus(false);
}

function Run() {
    // Setup worker
    if (worker) TerminateWorker();
    SetupWorker();

    // Clear Debug and Canvas
    ClearDebug();
    canvas.width = canvas.width;

    // Clear inputs
    inputKeys = {};
    inputMouse = {};

    // Start worker
    worker.postMessage({action: "inputkeys", value: inputKeys}); // is this needed?
    worker.postMessage({action: "run", code: editor.getValue()});

    // Show that code has started running
    ShowRunningStatus(true);
}

function Draw(grid) {
    canvas.width = grid.length;
    canvas.height = grid.length;
    //let cellSize = canvas.width / grid.length;

    // Draw the grid
    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid.length; x++) {
            // Choose color based on pixel's info
            if (grid[x][y] == null) ctx.fillStyle = '#000000';
            else { ctx.fillStyle = grid[x][y]; }

            // Draw the cell
            ctx.fillRect(x, y, 1, 1);
        }
    }
}


// INPUT EVENTS (being sent to worker)

var inputKeys = {};
document.addEventListener("keydown", (event) => {
    // Make sure that code is running and any control isn't focused
    if (!worker || document.activeElement !== document.body) return;

    // Send key only when it's just pressed
    if (inputKeys[event.key] == undefined) {
        inputKeys[event.key] = true;
        worker.postMessage({action: "inputkey", key: event.key, keydown: true});
    }
}, false);

document.addEventListener("keyup", (event) => {
    // Make sure that code is running and any control isn't focused
    if (!worker || document.activeElement !== document.body) return;

    delete inputKeys[event.key];
    worker.postMessage({action: "inputkey", key: event.key, keydown: false});
}, false);


var inputMouse = {}
document.addEventListener("mousedown", (event) => {
    // Make sure that code is running and any control isn't focused
    if (!worker || document.activeElement !== document.body) return;

    if (inputMouse["click"] == undefined) {
        inputMouse["click"] = "1";
        worker.postMessage({action: "inputmouseclick", click: inputMouse.click});
    }
}, false);

document.addEventListener("mouseup", (event) => {
    // Make sure that code is running and any control isn't focused
    if (!worker || document.activeElement !== document.body) return;

    delete inputMouse["click"];
    worker.postMessage({action: "inputmouseclick", click: inputMouse.click});
}, false);

document.addEventListener("mousemove", (event) => {
    // Make sure that code is running and any control isn't focused
    if (!worker || document.activeElement !== document.body) return;

    inputMouse.x = Math.min(canvas.offsetWidth, Math.max(0, event.clientX - canvas.offsetLeft)) / canvas.offsetWidth;
    inputMouse.y = Math.min(canvas.offsetWidth, Math.max(0, event.clientY - canvas.offsetTop)) / canvas.offsetWidth;
    worker.postMessage({action: "inputmousepos", x: inputMouse.x, y: inputMouse.y});
}, false);

document.body.addEventListener("focus", (event) => {
    if (!worker) return;

    worker.postMessage({action: "clearinputs"});
}, true);
//#endregion Running Javascript