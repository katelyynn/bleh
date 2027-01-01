/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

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

	opacity: number;

	constructor(
		x: number,
		y: number,
		radius: number,
		speed: number,
		wind: number,
		color = 'white',
		minRadius: number,
		maxRadius: number,
	) {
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

		const minOpacity = 0.1;
		const maxOpacity = 1;

		this.opacity = Math.max(
			minOpacity,
			Math.min(
				maxOpacity,
				minOpacity +
					((radius - minRadius) / (maxRadius - minRadius)) *
						(maxOpacity - minOpacity),
			),
		);
	}

	update(canvasHeight: number, wind: number, delta: number) {
		this.y += this.speed * delta;
		this.x += wind * delta;

		// simple bounds check
		this.isReset = this.y > canvasHeight + this.radius * 2;
	}

	draw(ctx: CanvasRenderingContext2D) {
		// skip drawing if offscreen
		if (this.y < -this.radius * 2) return;

		if (this.radius >= 1.5) {
			ctx.beginPath();
			ctx.arc(this.x | 0, this.y | 0, this.radius * 2, 0, 6.283); // 6.283 ≈ 2 * Math.PI, avoid calculation
			ctx.fillStyle = `rgba(250, 250, 255, ${this.opacity * 0.12})`;
			ctx.fill();
		}

		ctx.beginPath();
		ctx.arc(this.x | 0, this.y | 0, this.radius, 0, 6.283); // 6.283 ≈ 2 * Math.PI, avoid calculation
		ctx.fillStyle = `rgba(250, 250, 255, ${this.opacity})`;
		ctx.fill();
	}

	reset(x: number, y: number) {
		this.x = x;
		this.y = y;
		this.isReset = false;
	}
}
