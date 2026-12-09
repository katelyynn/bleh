// The following code is an adaptation of 'Snowfall'
// Original source: https://github.com/Garapov/snowfall
// Licensed under MIT

export class Snowflake {
	initialX: number;
	initialRadius: number;
	initialSpeed: number;
	color: string;
	x: number;
	y: number;
	radius: number;
	speed: number;
	wind: number;
	isReset: boolean;

	constructor(x: number, y: number, radius: number, speed: number, wind: number, color = 'white') {
		this.initialX = x;
		this.initialRadius = radius;
		this.initialSpeed = speed;
		this.color = color;

		// current
		this.x = x;
		this.y = y;
		this.radius = radius;
		this.speed = speed;
		this.wind = wind;
		this.isReset = false;
	}

	update(canvasHeight: number, wind: number) {
		this.y += this.speed;
		this.x += wind;

		// simple bounds check
		this.isReset = this.y > canvasHeight + this.radius * 2;
	}

	draw(ctx: CanvasRenderingContext2D) {
		// skip drawing if offscreen
		if (this.y < -this.radius * 2) return;

		// optimized circle drawing
		ctx.beginPath();
		ctx.arc(this.x | 0, this.y | 0, this.radius, 0, 6.283); // 6.283 ≈ 2 * Math.PI, avoid calculation
		ctx.fillStyle = this.color;
		ctx.fill();
	}

	reset(x: number, y: number) {
		this.x = x;
		this.y = y;
		this.isReset = false;
	}
}
