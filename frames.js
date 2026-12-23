/* CHRISTMAS 2026 — Four-layout illustrated collection.
   Requires script.js and assets/frames-01.png, frames-02.png,
   square-frames-01.png, square-frames-02.png.
   Load immediately after script.js. */
(() => {
    "use strict";
    const originalDrawFrame=drawFrame;
    const allowed = new Set(["0","4","7","8"]);
    const layoutSelect=$("layout");
    // Preserve the original option values so capture count and retakes
    // continue to use the existing script.js layouts.
    Array.from(layoutSelect.options).forEach(option=>{
        if(!allowed.has(option.value)) option.remove();
    });
    if(!allowed.has(layoutSelect.value)) layoutSelect.value="0";

    const base=new URL(".",document.currentScript.src);
    const load=(path)=>{
        const img=new Image();
        img.onload=()=>drawFrame();
        img.onerror=()=>console.warn("Christmas artwork unavailable:",path);
        img.src=new URL(path,base).href;
        return img;
    };
    const strips=[load("assets/frames-01.png"),load("assets/frames-02.png")];
    const squares=[load("assets/square-frames-01.png"),load("assets/square-frames-02.png")];
    const stripEdges=[
        [0,.2002,.3985,.600,.800,1],
        [0,.1997,.3991,.6003,.800,1]
    ];
    // Each square sheet contains 3 columns × 2 rows. First five tiles are used.
    const squareEdges=[
        {x:[0,1/3,2/3,1],y:[0,.5,1]},
        {x:[0,1/3,2/3,1],y:[0,.5,1]}
    ];

    const slots={
        0:[[.075,.150,.85,.158],[.075,.317,.85,.158],[.075,.484,.85,.158],[.075,.651,.85,.158]],
        4:[[0,0,.49,.49],[.51,0,.49,.49],[0,.51,.49,.49],[.51,.51,.49,.49]],
        7:[[0,0,1,.56],[0,.585,.49,.415],[.51,.585,.49,.415]],
        8:[[0,0,.49,.32],[.51,0,.49,.32],[0,.34,.49,.32],[.51,.34,.49,.32],[0,.68,.49,.32],[.51,.68,.49,.32]]
    };
    // Safe photo bounds are custom to each illustration; preserve major motifs.
    const safeAreas = [
        [.085,.185,.83,.565], [.085,.15,.83,.575], [.088,.19,.824,.53],
        [.10,.22,.80,.52], [.085,.25,.83,.475], [.085,.18,.83,.57],
        [.09,.17,.82,.555], [.085,.16,.83,.575], [.085,.18,.83,.56],
        [.085,.19,.83,.56]
    ];
    const squareInks=["#862d36","#234335","#9b2440","#98282a","#854621","#224b71","#493a2a","#8b1721","#e6c578","#43533d"];
    const squareTitleY=[.87,.87,.87,.86,.875,.884,.884,.885,.865,.885];
    const fonts=["italic bold","normal","italic bold","bold","bold","normal","italic","bold","normal","normal"];
    const inks=["#862d36","#e6c578","#9b2440","#a42528","#fff7e8","#224b71","#493a2a","#8b1721","#e6c578","#43533d"];
    const outline=["#f6e2b2","#102b22","#f2cad1","#f8d17e","#9c512a","#e6f1f8","#eddbbb","#ffe05a","#111D39","#f5eee3"];
    const titleBacks=["#f4deae","#113D32","#f2cad1","#f8d17e","#9c512a","#e6f1f8","#eddbbb","#ffe05a","#111D39","#f5eee3"];
    const rounding=[3,12,9,5,12,1,3,1,8,1];

    function path(x,y,w,h,r) {
        ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));
        else ctx.rect(x,y,w,h);
    }

    function cropFor(isStrip,sheet,tile,img) {
        if(isStrip) {
            return {x:stripEdges[sheet][tile]*img.naturalWidth+1,y:0,
                w:(stripEdges[sheet][tile+1]-stripEdges[sheet][tile])*img.naturalWidth-2,
                h:img.naturalHeight};
        }
        const row=Math.floor(tile/3),col=tile%3;
        const e=squareEdges[sheet];
        return {x:e.x[col]*img.naturalWidth+1,y:e.y[row]*img.naturalHeight+1,
            w:(e.x[col+1]-e.x[col])*img.naturalWidth-2,
            h:(e.y[row+1]-e.y[row])*img.naturalHeight-2};
    }

    const classicLettering = ["italic bold","normal","italic","bold","bold","normal","italic","bold","normal","normal"];
    function roundedRect(x, y, w, h, r) {
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
            ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
        } else {
            ctx.rect(x, y, w, h);
        }
    }

    // A nine-slice render preserves decorated edges for different layout proportions.
    function paintArtwork(image, left, right, W, H) {
        const sw = (right - left) * image.naturalWidth;
        const sx = left * image.naturalWidth;
        const sh = image.naturalHeight;
        const sourceX = [0, sw * .13, sw * .87, sw];
        const sourceY = [0, sh * .13, sh * .82, sh];
        const inputRatio = sw / sh;
        const side = Math.min(W * .13, H * .13 * inputRatio * 3);
        const destinationX = [0, side, W - side, W];
        const destinationY = [0, H * .13, H * .82, H];
        for (let y = 0; y < 3; y++) {
            for (let x = 0; x < 3; x++) {
                ctx.drawImage(
                    image,
                    sx + sourceX[x], sourceY[y],
                    sourceX[x + 1] - sourceX[x], sourceY[y + 1] - sourceY[y],
                    destinationX[x], destinationY[y],
                    destinationX[x + 1] - destinationX[x],
                    destinationY[y + 1] - destinationY[y]
                );
            }
        }
    }

    function drawOriginalClassic(image,index,sheet,tile) {
        const layout = { w:1200,h:2800,slots:[[0,0,1,.235],[0,.255,1,.235],[0,.510,1,.235],[0,.765,1,.235]] };
        const theme = selectedTheme();

        canvas.width = layout.w;
        canvas.height = layout.h;
        const W = canvas.width, H = canvas.height;
        const unit = Math.min(W, H);

        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, W, H);

        paintArtwork(image, stripEdges[sheet][tile], stripEdges[sheet][tile + 1], W, H);

        // Place each photo above the illustrated background, keeping decorations visible.
        layout.slots.forEach((slot, i) => {
            const x = W * .085 + slot[0] * W * .83;
            const y = H * .16 + slot[1] * H * .635;
            const w = slot[2] * W * .83;
            const h = slot[3] * H * .635;
            const radius = unit * [6,15,10,6,15,1,2,1,8,1][index] / 1000;
            const border = Math.max(4, unit * .006);

            ctx.fillStyle = theme.ink;
            roundedRect(x - border, y - border, w + 2*border, h + 2*border, radius + border);
            ctx.fill();

            ctx.save();
            roundedRect(x, y, w, h, radius);
            ctx.clip();

            if (photos[i]) {
                drawPhoto(photos[i], x, y, w, h);
            } else {
                ctx.fillStyle = "#e8e4dc";
                ctx.fillRect(x, y, w, h);
                ctx.fillStyle = "#8c918b";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.font = `${unit * .028}px Arial`;
                ctx.fillText(`PHOTO ${i + 1}`, x+w/2, y+h/2);
            }
            ctx.restore();
        });

        // Title is printed directly onto the illustrated footer.
        const titleColors = [
            "#862d36", "#e0bd74", "#9b2440", "#a42528", "#fff1dd",
            "#224b71", "#493a2a", "#9b2024", "#e0bd74", "#43533d"
        ];
        const titleY = [
            [.878, .927], [.862, .91], [.875, .920], [.870, .914],
            [.870, .921], [.865, .912], [.874, .92], [.899, .944],
            [.860, .902], [.877, .923]
        ][index];
        ctx.fillStyle = titleColors[index];
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const size = Math.min(unit * .078, H * .043);
        const font = index === 7 ? "Arial" : "Georgia";
        const maxWidth = W * (index === 7 ? .55 : .65);
        ctx.font = `${classicLettering[index]} ${size}px ${font}`;
        const titleLines = ["CHRISTMAS", "2026"];
        titleLines.forEach((line, i) => {
            ctx.save();
            // Fine outline protects legibility on richly textured designs.
            ctx.strokeStyle = [1, 4, 8].includes(index) ? "#22211a" : "#f7e6cb";
            ctx.lineWidth = Math.max(1, size * .037);
            ctx.lineJoin = "round";
            ctx.strokeText(line, W / 2, H * titleY[i], maxWidth);
            ctx.fillText(line, W / 2, H * titleY[i], maxWidth);
            ctx.restore();
        });
        updateControls();
    }

    drawFrame=function drawFourLayoutFrame() {
        const li=Number(layoutSelect.value);
        const ti=Number($("theme").value);
        const sheet=Math.floor(ti/5),tile=ti%5,isStrip=li===0;
        const img=(isStrip?strips:squares)[sheet];
        if(!img||!img.complete||!img.naturalWidth||!slots[li]) {
            originalDrawFrame();return;
        }
        if(isStrip) { drawOriginalClassic(img,ti,sheet,tile); return; }
        const c=cropFor(isStrip,sheet,tile,img);
        // Preserve the natural proportions of each entire artwork. No stretching,
        // no repeated cropped ornaments and no pieced-together background.
        canvas.width=isStrip?1200:1800;
        canvas.height=Math.round(canvas.width*c.h/c.w);
        const W=canvas.width,H=canvas.height,u=Math.min(W,H);
        ctx.drawImage(img,c.x,c.y,c.w,c.h,0,0,W,H);
        const theme=selectedTheme();
        slots[li].forEach((slot,i)=>{
            const a=isStrip?[0,0,1,1]:safeAreas[ti];
            const x=(a[0]+slot[0]*a[2])*W,y=(a[1]+slot[1]*a[3])*H;
            const w=slot[2]*a[2]*W,h=slot[3]*a[3]*H;
            const r=u*rounding[ti]/1000;
            const border=u*.006;
            ctx.fillStyle=theme.ink;
            path(x-border,y-border,w+2*border,h+2*border,r+border);
            ctx.fill();
            ctx.save();
            path(x,y,w,h,r);ctx.clip();
            if(photos[i]) drawPhoto(photos[i],x,y,w,h);
            else{
                ctx.fillStyle="#e8e4dc";ctx.fillRect(x,y,w,h);
                ctx.textAlign="center";ctx.textBaseline="middle";
                ctx.fillStyle="#858a83";ctx.font=`${u*.025}px Arial`;
                ctx.fillText(`PHOTO ${i+1}`,x+w/2,y+h/2);
            }
            ctx.restore();
        });

        // Print inside the artwork's intended title space.
        ctx.save();
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.lineJoin="round";
        if(isStrip) {
            const size=Math.min(u*.061,H*.045);
            // Minimalist strip has a small tree behind the title; give it
            // a quiet matching paper title label without covering the border.
            if(ti===9) {
                ctx.fillStyle=titleBacks[ti];
                path(W*.235,H*.85,W*.53,H*.10,u*.012);
                ctx.fill();
            }
            ctx.fillStyle=inks[ti];ctx.strokeStyle=outline[ti];
            ctx.lineWidth=Math.max(2,size*.035);
            ctx.font=`${fonts[ti]} ${size}px ${ti===7?"Arial":"Georgia"}`;
            ["CHRISTMAS","2026"].forEach((text,i)=>{
                const y=H*(i?.925:.875);
                ctx.strokeText(text,W/2,y,W*.59);
                ctx.fillText(text,W/2,y,W*.59);
            });
        } else {
            const title="CHRISTMAS 2026", maxW=W*.49;
            let size=u*.06;
            const font=ti===7?"Arial":"Georgia";
            ctx.font=`${fonts[ti]} ${size}px ${font}`;
            const measured=ctx.measureText(title).width;
            if(measured>maxW) size*=maxW/measured;
            ctx.font=`${fonts[ti]} ${size}px ${font}`;
            ctx.fillStyle=squareInks[ti];
            ctx.fillText(title,W/2,H*squareTitleY[ti],maxW);
        }
        ctx.restore();
        updateControls();
    };
    drawFrame();
})();
