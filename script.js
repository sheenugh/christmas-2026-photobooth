
const $ = id => document.getElementById(id);

const video = $("video");
const canvas = $("frame-preview");
const ctx = canvas.getContext("2d");

let stream = null;
let photos = [];
let facingMode = "user";
let busy = false;

// PHOTO LAYOUTS
const layouts = [
    {
        name: "Classic Film Strip",
        w: 1200, h: 2800,
        slots: [
            [0, 0, 1, .235],
            [0, .255, 1, .235],
            [0, .510, 1, .235],
            [0, .765, 1, .235]
        ]
    },
    {
        name: "Christmas Postcard",
        w: 1800, h: 1200,
        slots: [[0, 0, 1, 1]]
    },
    {
        name: "Polaroid Duo",
        w: 1400, h: 1900,
        slots: [
            [0, 0, .78, .47],
            [.22, .53, .78, .47]
        ]
    },
    {
        name: "Magazine Cover",
        w: 1400, h: 2000,
        slots: [[0, 0, 1, 1]]
    },
    {
        name: "Family Collage",
        w: 1800, h: 1800,
        slots: [
            [0, 0, .49, .49],
            [.51, 0, .49, .49],
            [0, .51, .49, .49],
            [.51, .51, .49, .49]
        ]
    },
    {
        name: "Scrapbook Memories",
        w: 1500, h: 1900,
        slots: [
            [0, 0, .72, .38],
            [.30, .40, .70, .29],
            [0, .71, .70, .29]
        ]
    },
    {
        name: "Cinematic Triptych",
        w: 1400, h: 2300,
        slots: [
            [0, 0, 1, .32],
            [0, .34, 1, .32],
            [0, .68, 1, .32]
        ]
    },
    {
        name: "Photo Story",
        w: 1800, h: 1600,
        slots: [
            [0, 0, 1, .58],
            [0, .60, .49, .40],
            [.51, .60, .49, .40]
        ]
    },
    {
        name: "Christmas Mosaic",
        w: 1600, h: 2000,
        slots: [
            [0, 0, .49, .32],
            [.51, 0, .49, .32],
            [0, .34, .49, .32],
            [.51, .34, .49, .32],
            [0, .68, .49, .32],
            [.51, .68, .49, .32]
        ]
    }
];

// CHRISTMAS FRAME THEMES
const themes = [
    { name: "Retro Christmas", bg: "#862D36", ink: "#EADBC2", motif: "❋" },
    { name: "Golden Christmas", bg: "#113D32", ink: "#D6B775", motif: "✧" },
    { name: "Coquette Christmas", bg: "#E9BBC4", ink: "#862D46", motif: "୨୧" },
    { name: "Paskong Pinoy", bg: "#BB3737", ink: "#F6D46C", motif: "★" },
    { name: "Gingerbread Village", bg: "#AA6B40", ink: "#FFF1DD", motif: "❄" },
    { name: "Winter Wonderland", bg: "#DCE9F0", ink: "#426783", motif: "❄" },
    { name: "Family Keepsakes", bg: "#E2CDB0", ink: "#64513B", motif: "♡" },
    { name: "A Very '90s Christmas", bg: "#C73B3B", ink: "#FFE05A", motif: "✦" },
    { name: "Christmas Midnight", bg: "#111D39", ink: "#D7BA79", motif: "✷" },
    { name: "Minimalist Christmas", bg: "#EEE8DD", ink: "#58644D", motif: "❋" }
];

// CAMERA FILTERS
const filters = [
    { name: "Original", css: "" },
    { name: "Warm Glow", css: "sepia(20%) saturate(120%)" },
    { name: "Vintage Film", css: "sepia(55%) contrast(90%)" },
    { name: "Black & White", css: "grayscale(100%)" },
    { name: "Soft Bloom", css: "brightness(110%) contrast(85%)" },
    { name: "Cool Winter", css: "saturate(80%) hue-rotate(12deg)" }
];

function fillSelect(id, items) {
    items.forEach((item, i) => {
        const option = document.createElement("option");
        option.value = i;
        option.textContent = item.slots
            ? `${item.name} (${item.slots.length} shots)`
            : item.name;

        $(id).appendChild(option);
    });
}

fillSelect("layout", layouts);
fillSelect("theme", themes);
fillSelect("filter", filters);

$("theme").value = 1;

function selectedLayout() {
    return layouts[Number($("layout").value)];
}

function selectedTheme() {
    return themes[Number($("theme").value)];
}

function getFilter() {
    return [
        filters[Number($("filter").value)].css,
        `brightness(${$("brightness").value}%)`,
        `contrast(${$("contrast").value}%)`,
        `saturate(${$("saturation").value}%)`
    ].filter(Boolean).join(" ");
}

function updateCameraFilter() {
    video.style.filter = getFilter();
    video.style.transform = $("mirror").checked
        ? "scaleX(-1)"
        : "none";
}

// FRAME RENDERING
function drawPhoto(photo, x, y, w, h) {
    const scale = Math.max(w / photo.width, h / photo.height);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (photo.width - sw) / 2;
    const sy = (photo.height - sh) / 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    ctx.filter = getFilter();

    ctx.translate(x, y);

    if ($("mirror").checked) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
    }

    ctx.drawImage(photo, sx, sy, sw, sh, 0, 0, w, h);
    ctx.restore();
}

function drawFrame() {
    const layout = selectedLayout();
    const theme = selectedTheme();

    canvas.width = layout.w;
    canvas.height = layout.h;

    const W = canvas.width;
    const H = canvas.height;
    const unit = Math.min(W, H);

    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    // Outer border
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = unit * 0.006;
    ctx.strokeRect(W * .025, H * .015, W * .95, H * .97);

    ctx.strokeStyle = theme.ink + "70";
    ctx.lineWidth = unit * .002;
    ctx.strokeRect(W * .035, H * .021, W * .93, H * .958);

    // Decorative header
    ctx.fillStyle = theme.ink;
    ctx.textAlign = "center";
    ctx.font = `${unit * .045}px Georgia`;

    ctx.fillText(
        `${theme.motif}     ${theme.motif}     ${theme.motif}`,
        W / 2, H * .06
    );

    // Photo slots
    layout.slots.forEach((slot, i) => {
        const x = W * .07 + slot[0] * W * .86;
        const y = H * .085 + slot[1] * H * .77;
        const w = slot[2] * W * .86;
        const h = slot[3] * H * .77;

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(x - 4, y - 4, w + 8, h + 8);

        if (photos[i]) {
            drawPhoto(photos[i], x, y, w, h);
        } else {
            ctx.fillStyle = "#E5E1D9";
            ctx.fillRect(x, y, w, h);

            ctx.fillStyle = "#8B938B";
            ctx.font = `${unit * .035}px Arial`;
            ctx.fillText(`PHOTO ${i + 1}`, x + w / 2, y + h / 2);
        }
    });

    // Footer text
    ctx.fillStyle = theme.ink;
    ctx.font = `bold ${unit * .048}px Georgia`;
    ctx.fillText("CHRISTMAS 2026", W / 2, H * .921);

    ctx.font = `${unit * .026}px Georgia`;
    ctx.fillText(
        `${theme.motif}  Merry & Bright  ${theme.motif}`,
        W / 2, H * .955
    );

    updateControls();
}

function updateControls() {
    const needed = selectedLayout().slots.length;
    const ready = Boolean(stream && video.videoWidth);

    $("counter").textContent = `${photos.length} / ${needed} photos`;

    $("capture").disabled = busy || !ready;
    $("start-camera").disabled = busy;
    $("switch-camera").disabled = busy;
    $("reset").disabled = busy;
    $("retake").disabled = busy || !ready || photos.length === 0;
    $("download").disabled = busy || photos.length !== needed;

    const oldValue = $("shot-select").value;
    $("shot-select").replaceChildren();

    photos.forEach((photo, index) => {
        const option = document.createElement("option");
        option.value = index;
        option.textContent = `Photo ${index + 1}`;
        $("shot-select").appendChild(option);
    });

    if (Number(oldValue) < photos.length) {
        $("shot-select").value = oldValue;
    }

    ["layout", "theme", "filter", "timer",
     "brightness", "contrast", "saturation", "mirror"]
        .forEach(id => $(id).disabled = busy);
}

function setStatus(message) {
    $("status").textContent = message;
}

// CAMERA INITIALIZATION
async function startCamera() {
    busy = true;
    updateControls();

    try {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("Open this website using localhost or HTTPS.");
        }

        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }

        stream = null;
        video.srcObject = null;

        $("camera-placeholder").hidden = false;

        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: facingMode },
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            },
            audio: false
        });

        video.srcObject = stream;
        await video.play();

        $("camera-placeholder").hidden = true;
        setStatus("Camera ready! Strike a pose.");
        updateCameraFilter();

    } catch (error) {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }

        stream = null;
        video.srcObject = null;

        $("camera-placeholder").hidden = false;
        setStatus("Camera error: " + error.message);
    } finally {
        busy = false;
        updateControls();
    }
}

$("start-camera").addEventListener("click", startCamera);

$("switch-camera").addEventListener("click", () => {
    facingMode = facingMode === "user" ? "environment" : "user";
    $("mirror").checked = facingMode === "user";
    startCamera();
});

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// COUNTDOWN AND PHOTO CAPTURE
async function captureOne() {
    const countdown = $("countdown");
    const seconds = Number($("timer").value);

    countdown.hidden = false;

    try {
        for (let i = seconds; i > 0; i--) {
            countdown.textContent = i;
            await sleep(1000);
        }

        if (!video.videoWidth || video.readyState < 2) {
            throw new Error("Camera is not ready.");
        }

        const photo = document.createElement("canvas");

        photo.width = video.videoWidth;
        photo.height = video.videoHeight;

        photo.getContext("2d")
            .drawImage(video, 0, 0, photo.width, photo.height);

        countdown.textContent = "✦";
        await sleep(150);

        return photo;
    } finally {
        countdown.hidden = true;
    }
}

$("capture").addEventListener("click", async () => {
    if (busy || !stream) return;

    busy = true;
    photos = [];
    drawFrame();

    const total = selectedLayout().slots.length;

    try {
        for (let i = 0; i < total; i++) {
            setStatus(`Get ready for photo ${i + 1} of ${total}!`);
            photos.push(await captureOne());
            drawFrame();

            if (i < total - 1) {
                await sleep(1000);
            }
        }

        setStatus("Session complete! Preview or retake your photos.");

    } catch (error) {
        setStatus(error.message);
    } finally {
        busy = false;
        drawFrame();
    }
});

// INDIVIDUAL RETAKE
$("retake").addEventListener("click", async () => {
    const index = Number($("shot-select").value);

    if (busy || !photos[index]) return;

    busy = true;
    updateControls();

    try {
        setStatus(`Retaking photo ${index + 1}...`);
        photos[index] = await captureOne();
        setStatus("Photo successfully retaken.");
    } catch (error) {
        setStatus(error.message);
    } finally {
        busy = false;
        drawFrame();
    }
});

// CUSTOMIZATION
$("layout").addEventListener("change", () => {
    if (photos.length !== selectedLayout().slots.length) {
        photos = [];
        setStatus("Layout updated. Start a new photo session.");
    }

    drawFrame();
});

["theme", "filter", "brightness", "contrast",
 "saturation", "mirror"].forEach(id => {
    $(id).addEventListener("input", () => {
        updateCameraFilter();
        drawFrame();
    });
});

// PHOTO DOWNLOAD
$("download").addEventListener("click", () => {
    canvas.toBlob(blob => {
        if (!blob) {
            setStatus("Unable to generate the photo.");
            return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `Christmas-2026-${Date.now()}.jpg`;
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, "image/jpeg", 0.95);
});

// NEW SESSION
$("reset").addEventListener("click", () => {
    photos = [];
    setStatus("Ready for a new session!");
    drawFrame();
});

// FULLSCREEN
$("fullscreen").addEventListener("click", async () => {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch {
        setStatus("Fullscreen unavailable on this browser.");
    }
});

updateCameraFilter();
drawFrame();
