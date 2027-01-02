/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// The following code is an adaptation of 'Snowfall'
// Original source: https://github.com/Garapov/snowfall
// Licensed under MIT

import { SnowfallCanvasOptions } from '@/build/seasonal';
import { Snowflake } from './snowflake';

const DEFAULT_FPS = 30;
const FRAME_DURATION = 1000 / 60;
const MAX_DELTA = 3;
const MAX_DPR = 2;

export class SnowfallCanvas {
	private animationFrame: number;
	private isRunning: boolean;
	private snowflakes: Snowflake[];

	private lastTime = 0;
	private frameInterval: number;

	private width = 0;
	private height = 0;
	private dpr = 1;

	private resizeObserver?: ResizeObserver;

	public canvas: HTMLCanvasElement;
	public ctx: CanvasRenderingContext2D;

	private options: SnowfallCanvasOptions;

	constructor(
		canvas: HTMLCanvasElement,
		options: Partial<SnowfallCanvasOptions> = {},
	) {
		this.canvas = canvas;
		this.ctx = canvas.getContext('2d', { alpha: true });

		// Default options
		this.options = {
			count: options.count || 100,
			minRadius: options.minRadius || 2,
			maxRadius: options.maxRadius || 5,
			minSpeed: options.minSpeed || 1,
			maxSpeed: options.maxSpeed || 3,
			wind: options.wind || 0,
			color: options.color || 'white',
			opacity: options.opacity || 0.8,
			...options,
		};

		this.snowflakes = new Array(this.options.count);
		this.isRunning = false;
		this.animationFrame = null;
		this.lastTime = 0;
		this.frameInterval = 1000 / DEFAULT_FPS;

		this.animate = this.animate.bind(this);

		this.resize();
		this.init();

		// Debounced resize handler
		let resizeTimeout: NodeJS.Timeout;
		window.addEventListener('resize', () => {
			if (resizeTimeout) clearTimeout(resizeTimeout);
			resizeTimeout = setTimeout(() => {
				this.resize();

				const width = this.canvas.width;
				this.snowflakes.forEach((snowflake) => {
					snowflake.x = Math.random() * width;
				});
			}, 150);
		});

		document.addEventListener('visibilitychange', this.handleVisibility);
	}

	init() {
		const { width, height } = this.canvas;

		for (let i = 0; i < this.options.count; i++) {
			const x = Math.random() * width;
			const y = Math.random() * height; // add -height to start off screen per original code
			this.snowflakes[i] = this.createSnowflake(x, y);
		}
	}

	private handleVisibility = () => {
		if (!this.isRunning) return;

		if (document.hidden) {
			if (this.animationFrame != null) {
				cancelAnimationFrame(this.animationFrame);
				this.animationFrame = null;
			}

			return;
		}

		this.lastTime = 0;
		this.requestFrame();
	};

	createSnowflake(x = null, y = null) {
		const { minRadius, maxRadius, minSpeed, maxSpeed, wind, color } =
			this.options;

		const radius = Math.random() * (maxRadius - minRadius) + minRadius;
		// Calculate speed based on radius - bigger snowflakes fall faster
		const radiusRatio = (radius - minRadius) / (maxRadius - minRadius);
		const speed = minSpeed + (maxSpeed - minSpeed) * radiusRatio;

		x = x ?? Math.random() * this.canvas.width;
		y = y ?? Math.random() * -this.canvas.height;

		return new Snowflake(
			x,
			y,
			radius,
			speed,
			wind,
			color,
			minRadius,
			maxRadius,
		);
	}

	resize() {
		this.width = this.canvas.clientWidth;
		this.height = this.canvas.clientHeight;

		this.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

		this.canvas.width = Math.round(this.width * this.dpr);
		this.canvas.height = Math.round(this.height * this.dpr);

		this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
	}

	start() {
		if (this.isRunning) return;

		this.isRunning = true;
		this.lastTime = 0;

		this.requestFrame();
	}

	stop() {
		this.isRunning = false;
		this.lastTime = 0;

		if (this.animationFrame != null) {
			cancelAnimationFrame(this.animationFrame);
			this.animationFrame = null;
		}
	}

	animate(timestamp = 0) {
		this.animationFrame = null;

		if (!this.isRunning || document.hidden) return;

		if (this.lastTime == 0) {
			this.lastTime = timestamp;
			this.requestFrame();
			return;
		}

		const elapsed = timestamp - this.lastTime;

		if (elapsed < this.frameInterval) {
			this.requestFrame();
			return;
		}

		const delta = Math.min(elapsed / FRAME_DURATION, MAX_DELTA);

		this.lastTime = timestamp;

		const { width, height } = this;
		const { wind } = this.options;

		this.ctx.clearRect(0, 0, width, height);

		// Update and draw in a single loop
		for (let i = 0; i < this.snowflakes.length; i++) {
			const snowflake = this.snowflakes[i];
			snowflake.update(height, wind, delta);

			if (snowflake.isReset) {
				const x = Math.random() * width;
				// When resetting, recalculate speed based on radius
				const radiusRatio =
					(snowflake.radius - this.options.minRadius) /
					(this.options.maxRadius - this.options.minRadius);
				snowflake.speed =
					this.options.minSpeed +
					(this.options.maxSpeed - this.options.minSpeed) *
						radiusRatio;
				snowflake.wind = wind;
				snowflake.reset(x, -10);
			}

			snowflake.draw(this.ctx);
		}

		this.requestFrame();
	}

	private requestFrame() {
		if (!this.isRunning || document.hidden || this.animationFrame != null) {
			return;
		}

		this.animationFrame = requestAnimationFrame(this.animate);
	}

	updateOptions(newOptions: Partial<SnowfallCanvasOptions>) {
		const oldOptions = { ...this.options };
		this.options = { ...this.options, ...newOptions };

		// Update snowflakes count if needed
		if (newOptions.count !== undefined) {
			const diff = newOptions.count - this.snowflakes.length;

			if (diff > 0) {
				// Add more snowflakes
				const currentLength = this.snowflakes.length;
				for (let i = 0; i < diff; i++) {
					this.snowflakes[currentLength + i] = this.createSnowflake();
				}
			} else if (diff < 0) {
				// Remove excess snowflakes
				this.snowflakes.length = newOptions.count;
			}
		}

		// Cache frequently accessed values
		const { minRadius, maxRadius, minSpeed, maxSpeed, wind } = this.options;

		// Update sizes and speeds if radius changes
		if (
			newOptions.minRadius !== undefined ||
			newOptions.maxRadius !== undefined
		) {
			const oldRadiusRange = oldOptions.maxRadius - oldOptions.minRadius;
			const newRadiusRange = maxRadius - minRadius;

			this.snowflakes.forEach((snowflake) => {
				// Keep the same relative size ratio when updating radius
				const oldRadiusRatio =
					(snowflake.radius - oldOptions.minRadius) / oldRadiusRange;

				// Calculate new radius maintaining the same relative position in the range
				snowflake.radius = minRadius + oldRadiusRatio * newRadiusRange;

				// Update speed based on new radius
				const radiusRatio =
					(snowflake.radius - minRadius) / newRadiusRange;
				snowflake.speed =
					minSpeed + (maxSpeed - minSpeed) * radiusRatio;
			});
		}

		// Update wind for all snowflakes if wind changes
		if (newOptions.wind !== undefined) {
			this.snowflakes.forEach((snowflake) => {
				snowflake.wind = wind;
			});
		}

		// Update color for all snowflakes if color changes
		if (newOptions.color !== undefined) {
			this.snowflakes.forEach((snowflake) => {
				snowflake.color = this.options.color;
			});
		}
	}
}

export default SnowfallCanvas;
