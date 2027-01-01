var projects = [];
var projectDivs = [];

document.addEventListener("DOMContentLoaded", function() {
    LoadProjects();
    ShowProjects();
});

//#region Project Actions
var exampleProjects = [{
    "name": "Player Movement Example",
    "desc": "using keyboard (WASD)",
    "code": "// Add stuff to the grid\nsetSquare(0, 0, gridSize - 1, gridSize - 1, \"orange\");\nsetSquare(1, 1, gridSize - 2, gridSize - 2, null);\nsetSquare(6, 9, 13, 10, \"orange\");\n\n// Set player's start position\nvar x = 9;\nvar y = 5;\n\n\nasync function main() {\n  while (true) {\n    // Remember to include a sleep inside the gameloop! Without it the site can crash.\n    await sleep(50);\n    \n    // Erase player from the grid\n    setSquare(x, y, x + 1, y + 1, null);\n    \n    // Moving\n    if (keyDown(\"d\")) x++;\n    if (keyDown(\"a\")) x--;\n    if (keyDown(\"s\")) y++;\n    if (keyDown(\"w\")) y--;\n    \n    // Add the player to the grid and draw the frame\n    setSquare(x, y, x + 1, y + 1, \"lime\");\n    draw();\n  }\n}"
  },
  {
    "name": "Drawing Example",
    "desc": "using mouse to draw into the Grid",
    "code": "// Mouse input test - Left click to draw\nasync function main() {\n  while (true) {\n    await sleep(1);\n    \n    // Draw when mouse is clicked\n    if (mouseDown()) {\n      \n      // Get the mouse position\n      let pos = getMousePos();\n      \n      // Set pixel if the position is valid\n      if (pos) setPixel(pos.x, pos.y, \"lime\");\n      \n      // Draw the frame\n      draw();\n    }\n  }\n}"
  },
  {
    "name": "Snake Example",
    "desc": "a simple snake game",
    "code": "setGridSize(15);\n\nlet snake = [];\n\nlet pos = NewPos(2, 2);\nlet dir = NewPos(1, 0);\nlet len = 4;\nlet applePos = NewPos(9, 9);\n\n// Run code that involves drawing, sleeping or long looping here\nasync function main() {\n  while (true) {\n    // Remove snake from grid\n    for (let i = 0; i < snake.length; i++) {\n      setPixel(snake[i].x, snake[i].y, null);\n    }\n    if (snake.length >= len) snake.shift();\n    \n    \n    // Inputs\n    if (keyDownOrNotUsed(\"w\")) dir = NewPos(0, -1);\n    if (keyDownOrNotUsed(\"s\")) dir = NewPos(0, 1);\n    if (keyDownOrNotUsed(\"a\")) dir = NewPos(-1, 0);\n    if (keyDownOrNotUsed(\"d\")) dir = NewPos(1, 0);\n    pos = CombinePoses(pos, dir);\n    snake.push(pos);\n    \n    // Check for lose\n\t\tif (!isPosInsideGrid(pos.x, pos.y) || IsPosInsideSnake(pos)) {\n      print(`Game Over (Snake Length: ${len})`);\n      break;\n    }\n    \n    // Check if snake ate the apple\n    if (getPixel(pos.x, pos.y) == \"red\") {\n      len++;\n      \n      // Find the new apple pos (free space)\n      let looping = true;\n      while (looping) {\n        applePos = NewPos(RandInt(0, gridSize - 1), RandInt(0, gridSize - 1));\n        looping = false;\n        for (let i = 0; i < snake.length; i++) {\n          if (snake[i].x == applePos.x && snake[i].y == applePos.y) looping = true;\n        }\n      }\n    }\n    \n    \n    // Add the snake to the grid\n    for (let i = 0; i < snake.length; i++) {\n      setPixel(snake[i].x, snake[i].y, \"lime\");\n    }\n    \n    // Add the apple to the grid\n    setPixel(applePos.x, applePos.y, \"red\");\n    \n    draw();\n    await sleep(150);\n  }\n  \n  // Dead animation\n  while (true) {\n    for (let i = 0; i < snake.length; i++) {\n    \tsetPixel(snake[i].x, snake[i].y, \"lime\");\n  \t}\n    draw();\n    await sleep(300);\n    for (let i = 0; i < snake.length; i++) {\n    \tsetPixel(snake[i].x, snake[i].y, \"green\");\n  \t}\n    draw();\n    await sleep(300);\n  }\n  \n}\n\n\n\n\n\n\n\n// HELPING FUNCTIONS\n\nfunction NewPos(_x, _y) {\n  let _pos = {};\n  _pos.x = _x;\n  _pos.y = _y;\n  return _pos;\n}\n\nfunction CombinePoses(_pos1, _pos2) {\n  return NewPos(_pos1.x + _pos2.x, _pos1.y + _pos2.y);\n}\n\nfunction IsPosInsideSnake(_pos) {\n  let count = 0;\n  for (let i = 0; i < snake.length; i++) {\n    if (_pos.x == snake[i].x && _pos.y == snake[i].y) { \n      count++;\n    }\n  }\n  \n  if (count >= 2) return true;\n  else return false;\n}\n\nfunction RandInt(_min, _max) {\n  return Math.round(_min + Math.random() * (-_min + _max));\n}"
  },
  {
    "name": "Game of Life Example",
    "desc": "Conway's Game of Life",
    "code": "setGridSize(80);\n\n// Run code that involves drawing, sleeping or long looping here\nasync function main() {\n  draw();\n  await sleep(500);\n  \n  while (true) {\n    // DRAW MODE (if space down)\n    if (keyDown(\" \")) {\n      if (mouseDown()) {\n \t\t\t\tlet pos = getMousePos();\n        if (pos) setPixel(pos.x, pos.y, \"lime\");\n        draw();\n      }\n      await sleep(1);\n    }\n    \n    // GAME OF LIFE MODE (else)\n    else {\n      Update();\n      await sleep(100);\n    }\n  }\n}\n\nfunction Update() {\n  let old = [...Grid];\n  clearGrid();\n  \n  for (let y = 0; y < gridSize; y++) {\n    for (let x = 0; x < gridSize; x++) {\n      let neighbours = GetNeighbourCount(x, y, old);\n      \n      // Game of Life Logic\n      if (old[x][y] != null) {\n        if (neighbours == 2 || neighbours == 3) setPixel(x, y, \"lime\");\n      }\n      else {\n        if (neighbours == 3) setPixel(x, y, \"lime\");\n      }\n    }\n  }\n  \n  draw();\n}\n\nfunction GetNeighbourCount(_x, _y, _grid) {\n  let result = 0;\n  for (let y = _y - 1; y <= _y + 1; y++) {\n    for (let x = _x - 1; x <= _x + 1; x++) {\n      if (x >= 0 && x < gridSize && y >= 0 && y < gridSize) {\n        if (_grid[x][y] != null) result++;\n      }\n    }\n  }\n  \n  if (_grid[_x][_y] != null) result--;\n  \n  return result;\n}"
  }];

function SaveProjects() {
    localStorage.setItem("projects", JSON.stringify(projects));
}

function LoadProjects() {
    let loaded = JSON.parse(localStorage.getItem("projects"));
    if (loaded != null) projects = loaded;
    if (projects.length == 0) {
        for (let i = 0; i < exampleProjects.length; i++) {
            projects.push(exampleProjects[i]);
        }
        SaveProjects();
    }
}

function OpenProject(name) {
    window.open(`editor.html?name=${name}`, "_self");
}

function ShowProjects() {
    // Remove all old divs
    for (let i = projectDivs.length - 1; i >= 0; i--) {
        projectDivs[i].remove();
    }


    for (let i = 0; i < projects.length; i++) {
        let projectDiv = document.createElement("div");
        projectDiv.setAttribute("class", "hflex project");
        projectDiv.innerHTML = `
            <div class="vflex project_controls">
                <button onclick="DownloadCode('${projects[i].name}')"><img src="resources/download.png"></button>
                <button onclick="CopyCode('${projects[i].name}')"><img src="resources/copy.png"></button>
                <button onclick="DeleteProject('${projects[i].name}')"><img src="resources/x.png"></button>
            </div>
            <div class="vflex project_info" onclick="OpenProject('${projects[i].name}')">
                <h2>${projects[i].name}</h2>
                <p>${projects[i].desc}</p>
            </div>
        `;
        document.getElementById("project_list").appendChild(projectDiv);
        projectDivs.push(projectDiv);
    }
}

function NewProject() {
    // Create a new unique name for the project ("Project " + 1 number higher than the last project)
    let uniqueName = CreateUniqueProjectName("New Project");
    if (!uniqueName) return;

    // Make sure that the project name does not exist. Continue adding
    // numbers until a unique name is created
    /*for (let i = 0; i < 1000; i++) {
        name = `Project ${i}`;
        let taken = false;
        for (let i2 = 0; i2 < projects.length; i2++) {
            if (name == projects[i2].name) {
                taken = true;
                break;
            }
        }

        if (!taken) break;
        if (i >= 999) alert("Could not create a unique project name after 1000 attempts...");
    }*/

    // Create the project and update the list of projects
    projects.push({name: uniqueName, desc: "click to open the project", code: "// Run code that involves drawing, sleeping or long looping here\nasync function main() {\n  while (true) {\n    await sleep(1);\n  }\n}"});
    ShowProjects();
    SaveProjects();
}

function ImportProject() {
    // Check if clipboard has the project and ask the user if the project should be imported from there
    navigator.clipboard.readText().then(text => {
        console.log(StringIsProject(text));
        if (StringIsProject(text) && confirm("Do you want to import the project from clipboard?")) {
            PasteProject(JSON.parse(text));
        }
        else ImportFromDevice();
    })
}

function ImportFromDevice() {
    // Open the file select dialog by creating an input element
    let element = document.createElement("input");
    element.setAttribute("type", "file");
    element.setAttribute("accept", ".txt");

    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    
    // Start this code when the file is selected
    element.onchange = function() {
        // Get the name
        let name = element.value.split('\\').pop().split('/').pop();
        console.log(name);

        if (element.files.length > 0) {
            let selectedFile = element.files[0];
            let reader = new FileReader();
            
            // Runs when file is selected
            reader.onload = function(e) {
                // Check if the selected file was a project and continue if it was
                let fileContent = e.target.result;
                if (!StringIsProject(fileContent)) {
                    alert("the file was not a grid engine project");
                    return;
                }
                let project = JSON.parse(fileContent);

                // Create the unique name for the project and add it to the project list
                let uniqueName = CreateUniqueProjectName(project.name);
                if (uniqueName) {
                    project.name = uniqueName;
                    projects.push(project);
                    ShowProjects();
                    SaveProjects();
                }
            }

            reader.readAsText(selectedFile);
        }

        // Remove the input element
        document.body.removeChild(element);
        element.remove();
    }
}

function PasteProject(project) {
    let uniqueName = CreateUniqueProjectName(project.name);
    if (!uniqueName) return;

    project.name = uniqueName;
    projects.push(project);
    ShowProjects();
    SaveProjects();
}

function DeleteProject(name) { 
    // Find the id of the project and remove it
    let id = FindProject(name, true);
    if (id != null) projects.splice(id, 1);

    ShowProjects();
    SaveProjects();
}

function DownloadProject(name) {
    let project = FindProject(name);
    if (!project) return;

    // Create a link element and set it to download the project. Then click automaticly the link and remove the element
    let text = JSON.stringify(project);
    let element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    element.setAttribute('download', `${name}.txt`);
  
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

function CopyProject(name) {
    // Find the project
    let project = FindProject(name);
    if (!project) return;

    // Copy to clipboard as JSON
    let text = JSON.stringify(project);
    navigator.clipboard.writeText(text);
}

// These funcs are for itch, because importing doesn't work in itch
function DownloadCode(name) {
    let project = FindProject(name);
    if (!project) return;

    // Create a link element and set it to download the project. Then click automaticly the link and remove the element
    let text = project.code;
    let element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    element.setAttribute('download', `${name}.txt`);
  
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

function CopyCode(name) {
    // Find the project
    let project = FindProject(name);
    if (!project) return;

    // Copy to clipboard as JSON
    let text = project.code;
    navigator.clipboard.writeText(text);
}
//#endregion Project Actions


//#region Project Functions
function FindProject(name, returnID = false) {
    for (let i = 0; i < projects.length; i++) {
        if (name == projects[i].name) {
            if (returnID) return i;
            else return projects[i];
        }
    }
    return null;
}

function CreateUniqueProjectName(original) {
    let uniqueName = original;
    for (let attempt = 0; attempt < 1000; attempt++) {
        let taken = false;
        for (let i = 0; i < projects.length; i++) {
            if (uniqueName == projects[i].name) {
                taken = true;
                break;
            }
        }

        if (!taken) return uniqueName;
        uniqueName = `${original} (${attempt})`;
        if (attempt >= 999) {
            alert("Couldn't import with a unique name after 1000 attempts...");
            return;
        }
    }

    return null;
}

function StringIsProject(str) {
    try {
        let check = JSON.parse(str);
            
        if (check.name != undefined && check.desc != undefined && check.code != undefined) {
            return true;
        }
    }
    catch { }

    return false;
}
//#endregion Project Functions