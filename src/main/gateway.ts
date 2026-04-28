/**
 * Gateway lifecycle management
 *
 * Starts/stops the OpenClaw Gateway process and monitors its health.
 */

import { spawn, ChildProcess } from "node:child_process";
import path from "node:path";
import net from "node:net";
import { app } from "electron";

export class GatewayManager {
  private port: number;
  private process: ChildProcess | null = null;
  private isStarting = false;

  constructor(port: number = 18789) {
    this.port = port;
  }

  async start(): Promise<{ ok: boolean; error?: string }> {
    if (this.process) {
      return { ok: true }; // Already running
    }

    if (this.isStarting) {
      return { ok: false, error: "Gateway is already starting" };
    }

    // Check if gateway is already running on the port
    const portInUse = await this.isPortInUse(this.port);
    if (portInUse) {
      return { ok: true }; // Gateway already running
    }

    this.isStarting = true;

    try {
      const { cmd, args } = this.findOpenclawBinary();
      if (!cmd) {
        return {
          ok: false,
          error: "Cannot find OpenClaw binary. Make sure OpenClaw is installed globally (npm i -g openclaw).",
        };
      }

      this.process = spawn(cmd, args, {
        stdio: ["ignore", "pipe", "pipe"],
        env: { ...process.env },
        detached: process.platform !== "win32",
      });

      this.process.stdout?.on("data", (data: Buffer) => {
        console.log(`[Gateway] ${data.toString().trim()}`);
      });

      this.process.stderr?.on("data", (data: Buffer) => {
        console.error(`[Gateway] ${data.toString().trim()}`);
      });

      this.process.on("exit", (code, signal) => {
        console.log(`[Gateway] exited with code ${code}, signal ${signal}`);
        this.process = null;
        this.isStarting = false;
      });

      this.process.on("error", (err) => {
        console.error(`[Gateway] error: ${err.message}`);
        this.process = null;
        this.isStarting = false;
      });

      // Wait for gateway to be ready
      await this.waitForPort(this.port, 15000);

      this.isStarting = false;
      return { ok: true };
    } catch (error) {
      this.isStarting = false;
      this.process = null;
      return {
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  async stop(): Promise<{ ok: boolean; error?: string }> {
    if (!this.process) {
      return { ok: true }; // Nothing to stop
    }

    return new Promise((resolve) => {
      this.process!.on("exit", () => {
        this.process = null;
        resolve({ ok: true });
      });

      if (process.platform === "win32") {
        this.process!.kill();
      } else {
        this.process!.kill("SIGTERM");
      }

      // Force kill after 5 seconds
      setTimeout(() => {
        if (this.process) {
          this.process!.kill("SIGKILL");
          this.process = null;
        }
        resolve({ ok: true });
      }, 5000);
    });
  }

  async status(): Promise<{ running: boolean; pid?: number; port: number }> {
    if (this.process && this.process.pid) {
      return {
        running: true,
        pid: this.process.pid,
        port: this.port,
      };
    }

    const portInUse = await this.isPortInUse(this.port);
    return {
      running: portInUse,
      port: this.port,
    };
  }

  /**
   * Find the openclaw CLI executable.
   * Returns { cmd, args } suitable for spawn().
   */
  private findOpenclawBinary(): { cmd: string; args: string[] } {
    // Strategy 1: Check if `openclaw` is on PATH
    // On Windows this is `openclaw.cmd` or `openclaw.ps1`
    // We use `npx` as a reliable fallback
    const candidates: Array<{ cmd: string; args: string[] }> = [];

    if (process.platform === "win32") {
      // Windows: try openclaw.cmd from PATH
      candidates.push({ cmd: "openclaw", args: ["gateway"] });
      // Fallback: npx
      candidates.push({ cmd: "npx", args: ["openclaw", "gateway"] });
      // Try global npm prefix
      const npmGlobalPrefix = process.env.npm_config_prefix;
      if (npmGlobalPrefix) {
        candidates.push({
          cmd: "node",
          args: [
            path.join(npmGlobalPrefix, "node_modules", "openclaw", "openclaw.mjs"),
            "gateway",
          ],
        });
      }
    } else {
      candidates.push({ cmd: "openclaw", args: ["gateway"] });
      candidates.push({ cmd: "npx", args: ["openclaw", "gateway"] });
    }

    // Return the first candidate (PATH resolution handles the rest)
    return candidates[0];
  }

  private isPortInUse(port: number): Promise<boolean> {
    return new Promise((resolve) => {
      const socket = new net.Socket();
      socket.setTimeout(2000);
      socket.once("connect", () => {
        socket.destroy();
        resolve(true);
      });
      socket.once("timeout", () => {
        socket.destroy();
        resolve(false);
      });
      socket.once("error", () => {
        resolve(false);
      });
      socket.connect(port, "127.0.0.1");
    });
  }

  private waitForPort(port: number, timeout: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const start = Date.now();
      const check = () => {
        if (Date.now() - start > timeout) {
          reject(new Error(`Gateway did not start within ${timeout}ms`));
          return;
        }
        this.isPortInUse(port).then((inUse) => {
          if (inUse) {
            resolve();
          } else {
            setTimeout(check, 500);
          }
        });
      };
      check();
    });
  }
}
