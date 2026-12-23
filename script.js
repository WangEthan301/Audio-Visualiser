const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const colorInput = document.getElementById("color");


let color = "black";

colorInput.addEventListener("input", (e) =>  {
    let temp = e.target.value;
    if(!CSS.supports('color',temp.trim()))  {
        colorInput.setCustomValidity("Invalid Color");
        colorInput.reportValidity();
        colorInput.style.backgroundColor = "lightcoral";
        return;
    }
    colorInput.style.backgroundColor = "lightgreen";
    colorInput.setCustomValidity("");
    colorInput.reportValidity();
    color = e.target.value;
    console.log(color);
    ctx.fillStyle = color;
});

file.onchange = () =>   {
    if(!file.files.length) return;

    audio.src = URL.createObjectURL(file.files[0]);
}


let audioCtx;
let analyzer;
let data;

audio.onplay = () =>    {
    if(!audioCtx)   {
        audioCtx = new AudioContext();

        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 512;
        analyzer.smoothingTimeConstant = 0.7;

        data = new Uint8Array(analyzer.frequencyBinCount);
        draw();
    }

    audioCtx.resume();
}

ctx.fillStyle = color;
function draw() {
    analyzer.getByteFrequencyData(data);
    ctx.clearRect(0,0,canvas.clientWidth,canvas.height);
    const barWidth = canvas.width/data.length*2;

    for(let i = 0; i < data.length;i++) {
        const height = data[i];

        ctx.fillRect(
            i*barWidth,
            canvas.height-height,
            barWidth,
            height
        )

        ctx.save();
        ctx.translate(800, 500);
        ctx.scale(-1, -1);
        ctx.fillRect(
            i*barWidth,
            canvas.height-height,
            barWidth,
            height
        )
        ctx.restore();
    }
    requestAnimationFrame(draw);
}
