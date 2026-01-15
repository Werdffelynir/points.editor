class ShapeEditor {
    constructor(canvas, centered = false) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gridSize = 36;
        this.points = [];
        this.centered = centered;
        this._callbacks = {}

        this._bindEvents();
        this.draw();
    }

    _bindEvents() {
        this.canvas.addEventListener('click', (e) => this._handleClick(e));
        window.addEventListener('resize', () => this.draw());


        this.canvas.addEventListener('mousemove', (e) => {
            if (this._callbacks.mousemove) {
                let pos = this._getMousePos(e);
                let posReal = this._getMouseRealPos(e);
                this._callbacks.mousemove(posReal, pos)
            }
        });
    }

    onMousemove(callback) {
        this._callbacks.mousemove = callback;
    }

    _getMouseRealPos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        return {x, y};
    }

    _getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        const mouseX = (e.clientX - rect.left) * scaleX;
        const mouseY = (e.clientY - rect.top) * scaleY;

        const cellSize = this.canvas.width / this.gridSize;

        let x = Math.floor(mouseX / cellSize);
        let y = Math.floor(mouseY / cellSize);

        if (this.centered) {
            const offset = this.gridSize / 2;
            x -= offset;
            y -= offset;
        }

        return {x, y};
    }

    _handleClick(e) {
        const pos = this._getMousePos(e);
        if (e.ctrlKey) {
            this.points = this.points.filter(p => !(p.x === pos.x && p.y === pos.y));
        } else {
            this.points.push(pos);
        }
        this.draw();
    }

    drawGrid() {
        const {ctx, gridSize, centered} = this;
        const cellSize = this.canvas.width / gridSize;
        const halfCellSize = cellSize / 2;

        ctx.strokeStyle = '#626262';
        ctx.lineWidth = 0.4;

        for (let i = 0; i <= gridSize; i++) {
            let x = i * cellSize;
            let y = i * cellSize;

            // Вертикальні лінії
            ctx.beginPath();
            ctx.moveTo(centered ? x : x, 0);
            ctx.lineTo(centered ? x : x, this.canvas.height);
            ctx.stroke();

            // Горизонтальні лінії
            ctx.beginPath();
            ctx.moveTo(0, centered ? y : y);
            ctx.lineTo(this.canvas.width, centered ? y : y);
            ctx.stroke();
        }

        ctx.strokeStyle = 'green';
        ctx.lineWidth = 2;

        ctx.beginPath();
        const x0 = (centered ? this.canvas.width / 2 : 0) + halfCellSize;
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0, this.canvas.height);
        ctx.stroke();

        ctx.beginPath();
        const y0 = (centered ? this.canvas.height / 2 : 0) + halfCellSize;
        ctx.moveTo(0, y0);
        ctx.lineTo(this.canvas.width, y0);
        ctx.stroke();
    }

    drawPointsAndLines() {
        const {ctx, points, gridSize, centered} = this;
        const cellSize = this.canvas.width / gridSize;
        const offset = centered ? gridSize / 2 : 0;

        ctx.strokeStyle = '#adadbd';
        ctx.fillStyle = '#6b9f65';
        ctx.lineWidth = 1.2;

        for (let i = 0; i < points.length; i++) {
            const p = points[i];
            const x = (p.x + offset) * cellSize + cellSize / 2;
            const y = (p.y + offset) * cellSize + cellSize / 2;

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();

            if (i > 0) {
                const prev = points[i - 1];
                const px = (prev.x + offset) * cellSize + cellSize / 2;
                const py = (prev.y + offset) * cellSize + cellSize / 2;

                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(x, y);
                ctx.stroke();
            }
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawGrid();
        this.drawPointsAndLines();
    }

    logPoints() {
        console.log(JSON.stringify(this.points));
    }

    clearPoints() {
        this.points = [];
        this.draw();
    }

    reSize(size) {
        this.clearPoints();
        this.gridSize = parseInt(size)
        this.draw();
    }

    reCentered(centered) {
        this.centered = centered;
        this.draw();
    }

    scaleShape(points, percent) {
        if (!Array.isArray(points) || typeof percent !== 'number') return [];

        const scale = percent / 100;

        return points.map(p => ({
            x: p.x * scale,
            y: p.y * scale
        }));
    }
}
