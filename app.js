```javascript
// -----------------------------
// SIMPLE 3D COMMANDER DASHBOARD
// -----------------------------

const viewer =
document.getElementById(
    "viewer"
);

let scene;
let camera;
let renderer;
let controls;

const soldiers = {};

let currentFloor = "all";

// -----------------------------
// START
// -----------------------------

init();
animate();

// -----------------------------
// INIT
// -----------------------------

function init(){

    // SCENE

    scene =
        new THREE.Scene();

    scene.background =
        new THREE.Color(
            0x081026
        );

    scene.fog =
        new THREE.Fog(
            0x081026,
            20,
            150
        );

    // CAMERA

    camera =
        new THREE.PerspectiveCamera(
            60,
            window.innerWidth /
            window.innerHeight,
            0.1,
            1000
        );

    camera.position.set(
        80,
        70,
        90
    );

    camera.lookAt(
        0,
        20,
        0
    );

    // RENDERER

    renderer =
        new THREE.WebGLRenderer({
            antialias:true
        });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    viewer.appendChild(
        renderer.domElement
    );

    // ORBIT CONTROLS

    controls =
        new THREE.OrbitControls(
            camera,
            renderer.domElement
        );

    controls.enableDamping =
        true;

    controls.dampingFactor =
        0.05;

    controls.screenSpacePanning =
        false;

    controls.minDistance =
        30;

    controls.maxDistance =
        200;

    // LIGHTS

    const ambient =
        new THREE.AmbientLight(
            0xffffff,
            0.9
        );

    scene.add(ambient);

    const dir =
        new THREE.DirectionalLight(
            0xffffff,
            1.2
        );

    dir.position.set(
        100,
        200,
        100
    );

    scene.add(dir);

    // BUILDING

    createBuilding();

    // SOLDIERS

    createSoldier(
        "S001",
        0x00ff88,
        -10,
        0,
        -10
    );

    createSoldier(
        "S002",
        0x00ff88,
        10,
        25,
        10
    );

    createSoldier(
        "S003",
        0x00ff88,
        0,
        50,
        0
    );

    // INTRUDER

    createSoldier(
        "I001",
        0xff3333,
        15,
        50,
        15
    );

    // RESIZE

    window.addEventListener(
        "resize",
        onResize
    );
}

// -----------------------------
// BUILDING
// -----------------------------

function createBuilding(){

    const floors = 6;

    const floorSize = 60;

    const floorHeight = 25;

    for(let i=0;i<floors;i++){

        const y =
            i * floorHeight;

        // MAIN FLOOR BLOCK

        const floor =
            new THREE.Mesh(

                new THREE.BoxGeometry(
                    floorSize,
                    4,
                    floorSize
                ),

                new THREE.MeshPhongMaterial({

                    color:0x1b2638,

                    transparent:true,

                    opacity:0.55
                })
            );

        floor.position.set(
            0,
            y,
            0
        );

        scene.add(floor);

        // FLOOR OUTLINE

        const edges =
            new THREE.EdgesGeometry(

                new THREE.BoxGeometry(
                    floorSize,
                    4,
                    floorSize
                )
            );

        const outline =
            new THREE.LineSegments(

                edges,

                new THREE.LineBasicMaterial({
                    color:0xffffff
                })
            );

        outline.position.copy(
            floor.position
        );

        scene.add(outline);

        // GRID LINES

        const divisions = 8;

        const step =
            floorSize / divisions;

        for(
            let j = -floorSize/2;
            j <= floorSize/2;
            j += step
        ){

            // VERTICAL

            const vGeometry =
                new THREE.BufferGeometry()
                .setFromPoints([

                    new THREE.Vector3(
                        j,
                        y + 2.1,
                        -floorSize/2
                    ),

                    new THREE.Vector3(
                        j,
                        y + 2.1,
                        floorSize/2
                    )
                ]);

            const vLine =
                new THREE.Line(

                    vGeometry,

                    new THREE.LineBasicMaterial({

                        color:0xffffff,

                        transparent:true,

                        opacity:0.12
                    })
                );

            scene.add(vLine);

            // HORIZONTAL

            const hGeometry =
                new THREE.BufferGeometry()
                .setFromPoints([

                    new THREE.Vector3(
                        -floorSize/2,
                        y + 2.1,
                        j
                    ),

                    new THREE.Vector3(
                        floorSize/2,
                        y + 2.1,
                        j
                    )
                ]);

            const hLine =
                new THREE.Line(

                    hGeometry,

                    new THREE.LineBasicMaterial({

                        color:0xffffff,

                        transparent:true,

                        opacity:0.12
                    })
                );

            scene.add(hLine);
        }

        // FLOOR LABEL

        const canvas =
            document.createElement(
                "canvas"
            );

        canvas.width = 256;
        canvas.height = 128;

        const ctx =
            canvas.getContext("2d");

        ctx.fillStyle = "white";

        ctx.font = "bold 42px Arial";

        ctx.fillText(
            "FLOOR " + i,
            20,
            70
        );

        const texture =
            new THREE.CanvasTexture(
                canvas
            );

        const sprite =
            new THREE.Sprite(

                new THREE.SpriteMaterial({
                    map:texture
                })
            );

        sprite.position.set(
            -45,
            y + 8,
            0
        );

        sprite.scale.set(
            22,
            11,
            1
        );

        scene.add(sprite);
    }
}

// -----------------------------
// CREATE SOLDIER
// -----------------------------

function createSoldier(
    id,
    color,
    x,
    y,
    z
){

    const soldier =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                2.5,
                16,
                16
            ),

            new THREE.MeshPhongMaterial({
                color:color
            })
        );

    soldier.position.set(
        x,
        y + 2,
        z
    );

    soldier.userData.floor =
        Math.floor(y / 25);

    scene.add(soldier);

    soldiers[id] =
        soldier;
}

// -----------------------------
// ANIMATION
// -----------------------------

function animate(){

    requestAnimationFrame(
        animate
    );

    const t =
        Date.now() * 0.001;

    // SOLDIER 1

    soldiers["S001"]
    .position.x =

        Math.sin(t) * 15;

    soldiers["S001"]
    .position.z =

        Math.cos(t) * 15;

    // SOLDIER 2

    soldiers["S002"]
    .position.x =

        Math.cos(t) * 12;

    soldiers["S002"]
    .position.z =

        Math.sin(t) * 12;

    // SOLDIER 3

    soldiers["S003"]
    .position.x =

        Math.sin(t * 0.7) * 10;

    soldiers["S003"]
    .position.z =

        Math.cos(t * 0.7) * 10;

    // INTRUDER

    soldiers["I001"]
    .position.x =

        Math.sin(t) * 20;

    soldiers["I001"]
    .position.z =

        Math.cos(t) * 20;

    // LIVE INTRUDER INFO

    document.getElementById(
        "intruderInfo"
    ).innerHTML = `

        🚨 Intruder Detected
        <br><br>

        ID: I001
        <br>

        Floor: 2
        <br>

        X:
        ${soldiers["I001"]
        .position.x.toFixed(2)}

        <br>

        Z:
        ${soldiers["I001"]
        .position.z.toFixed(2)}
    `;

    // CONTROLS

    controls.update();

    // RENDER

    renderer.render(
        scene,
        camera
    );
}

// -----------------------------
// RESIZE
// -----------------------------

function onResize(){

    camera.aspect =

        window.innerWidth /

        window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
}
```
