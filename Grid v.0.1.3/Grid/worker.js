const insertAt = (str, sub, pos) => `${str.slice(0, pos)}${sub}${str.slice(pos)}`;

onmessage = function(event) {
    switch (event.data.action) {
        case "run":
            Run(event.data.code);
            break;
        case "inputkey":
            // Input states  ->  undefined = up | 0 = up, but keydown wasn't used | 1 = down | 2 = just pressed
            if (event.data.keydown) {
                inputKeys[event.data.key] = 2;
            }
            else inputKeys[event.data.key] = 0;

            break;
        case "inputmousepos":
            inputMouse.x = event.data.x;
            inputMouse.y = event.data.y;
            break;
        case "inputmouseclick":
            inputMouse.click = event.data.click;
            break;
        case "clearinputs":
            inputKeys = {};
            inputMouse = {};
            break;
    }
}

async function Run(code) {
    code = SetupCode(code); // Might need a -> code = SetupCode(code);
    let editedCode = `
    const sleep = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));
    ${code}
    main();
    `;

    gridSize = 20;
    SetupGrid();
    try {
        await eval(editedCode);
    }
    catch (e) {
        postMessage({action: "error", error: e});
    }
    finally {
        postMessage({action: "terminate"});
    }
}

function SetupCode(code) {
    //console.log(code);

    // Find all occurences of "function" inside code
    var regex = new RegExp('\\b' + "function" + '\\b', 'g');
    var positions = [];
    var match;
    while ((match = regex.exec(code)) !== null) {
        positions.push(match.index);
    }
    var ogLength = code.length;

    // Find the actual start of the function code
    for (let funcI = 0; funcI < positions.length; funcI++) {
        let looping = true;
        let i = positions[funcI] + (code.length - ogLength);
        let bracketStatus = -1;
        while (looping) {
            if (code[i] == '{') {
                if (bracketStatus == -1) {
                    code = insertAt(code, "\ntry {", i + 1);
                }
                bracketStatus += 1;
            }
            else if (code[i] == '}') {
                bracketStatus -= 1;

                if (bracketStatus == 0) {
                    code = insertAt(code, "\n}\ncatch (e) { postMessage({action: 'error', error: e}); }", i - 1);
                    looping = false;
                }
            }
            i += 1;
        }
    }

    //console.log(code);
    return code;
}



var Grid = [];
var gridSize = 20;
var inputKeys = {};
var inputMouse = {};

function SetupGrid() {
    Grid = [];
    for (let i = 0; i < gridSize; i++) {
        Grid[i] = [];
        for (let j = 0; j < gridSize; j++) {
            Grid[i][j] = null;
        }
    }
}

// FUNCTIONS

function print(value) {
    postMessage({action: "print", value: value})
}

function draw() {
    postMessage({action: "draw", grid: Grid});
}

function setPixel(x, y, info) {
    if (x >= 0 && x < gridSize && y >= 0 && y < gridSize) {
        Grid[x][y] = info;
    }
}

function setSquare(minX, minY, maxX, maxY, info) {
    for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
            setPixel(x, y, info);
        }
    }
}

function getPixel(x, y) {
    return Grid[x][y];
}

function clearGrid() {
    SetupGrid();
}

function setGridSize(size) {
    // Create a copy of the original grid
    let originalGrid = [];
    for (let x = 0; x < gridSize; x++) {
        originalGrid[x] = [];
        for (let y = 0; y < gridSize; y++) {
            originalGrid[x][y] = Grid[x][y];
        }
    }

    // Setup the new grid
    gridSize = size;
    SetupGrid();

    // Add the values from original grid to new grid
    for (let y = 0; y < Math.min(originalGrid.length, gridSize); y++) {
        for (let x = 0; x < Math.min(originalGrid.length, gridSize); x++) {
            Grid[x][y] = originalGrid[x][y];
        }
    }
}

function keyDown(key) {
    if (inputKeys[key] >= 1) return true; // Return true if key is down (1 or 2)
    if (inputKeys[key] == 0) delete inputKeys[key]; // If key is up but keydown wasn't used before -> clear key from inputs

    return false;
}

function keyDownOrNotUsed(key) {
    if (inputKeys[key] >= 0) {
        if (inputKeys[key] == 0) delete inputKeys[key]; // If key is up but keydown wasn't used before -> clear key from inputs
        return true;
    }
    return false;
}

function keyPress(key) {
    // Return true if key was just pressed
    if (inputKeys[key] == 2) {
        inputKeys[key] = 1;
        return true;
    }
    if (inputKeys[key] == 0) delete inputKeys[key]; // If key is up but keydown wasn't used before -> clear key from inputs

    return false;
}

function mouseDown() {
    if (inputMouse.click >= 0) {
        return true;
    }
    return false;
}

function mousePress() {
    if (inputMouse.click == 1) {
        inputMouse.click = 0;
        return true;
    }
    return false;
}

function getMousePos() {
    let result = null;
    if (inputMouse.x != undefined) {
        if (inputMouse.x > 0 && inputMouse.x < 1 && inputMouse.y > 0 && inputMouse.y < 1) {
            result = {};
            result.x = Math.floor(gridSize * inputMouse.x);
            result.y = Math.floor(gridSize * inputMouse.y);
        }
    }
    return result;
}

function isPosInsideGrid(x, y) {
    if (x >= 0 && x < gridSize && y >= 0 && y < gridSize) {
        return true;
    }
    else return false;
}